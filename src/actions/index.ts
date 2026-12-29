import { ActionError, defineAction, type ActionAPIContext } from 'astro:actions';
import { z } from 'astro/zod';
import { env } from 'cloudflare:workers';
import { slugify } from '#lib/format.ts';
import { deleteClip, isLatvian, nameTopicInLatvian, publishClip, setTopics } from '#lib/server/clips.ts';
import { addComment, deleteComment, react } from '#lib/server/comments.ts';
import { forgetCachedPages, rememberVisitor, signIn, signOut } from '#lib/server/visitors.ts';
import { reactions } from '#lib/types.ts';

const slug = z.string().min(1).max(100);
const topics = z.array(z.string().trim().max(60).refine(slugify, 'Give the topic a name.')).min(1).max(12);

const clipText = {
	title: z.string().trim().min(1).max(40),
	subtitle: z.string().trim().max(80),
	description: z.string().trim().min(1).max(2000),
	points: z.array(z.string().trim().min(1).max(600)).min(3).max(5)
};

const draft = z
	.object({
		...clipText,
		latvian: z.object(clipText).optional(),
		episode: slug,
		start: z.number().int().min(0),
		end: z.number().int(),
		topics,
		still: slug.optional()
	})
	.refine(({ start, end }) => end - start >= 180 && end - start <= 600, 'Make the clip 3 to 10 minutes long.');

function ownerOnly({ locals }: ActionAPIContext) {
	if (!locals.owner) throw new ActionError({ code: 'UNAUTHORIZED', message: 'Sign in again first.' });
}

async function slowDown(limiter: RateLimit, { clientAddress }: ActionAPIContext) {
	const { success } = await limiter.limit({ key: clientAddress });
	if (!success) throw new ActionError({ code: 'TOO_MANY_REQUESTS', message: 'That was a lot at once. Wait a minute, then try again.' });
}

export const server = {
	comment: defineAction({
		input: z.object({ clip: slug, parent: z.uuid().optional(), name: z.string().trim().max(40), text: z.string().trim().min(1).max(5000) }),
		async handler({ clip, parent, name, text }, context) {
			await slowDown(env.COMMENT_LIMIT, context);
			const comment = await addComment(clip, name, text, parent);
			if (!comment) throw new ActionError({ code: 'NOT_FOUND', message: 'What you’re answering has been deleted.' });
			forgetCachedPages(context.cookies, context.url);
			return comment;
		}
	}),

	react: defineAction({
		input: z.object({ comment: z.uuid(), reaction: z.enum(reactions), on: z.boolean() }),
		async handler({ comment, reaction, on }, context) {
			await slowDown(env.REACTION_LIMIT, context);
			await react(comment, reaction, on, rememberVisitor(context.cookies, context.url));
			forgetCachedPages(context.cookies, context.url);
		}
	}),

	signIn: defineAction({
		input: z.object({ password: z.string().min(1).max(200) }),
		async handler({ password }, context) {
			await slowDown(env.SIGN_IN_LIMIT, context);
			if (!(await signIn(context.cookies, context.url, password))) throw new ActionError({ code: 'UNAUTHORIZED', message: 'That’s not the password.' });
		}
	}),

	signOut: defineAction({
		handler: async (_, { cookies }) => signOut(cookies)
	}),

	publish: defineAction({
		input: draft,
		async handler(clip, context) {
			ownerOnly(context);
			if (!clip.latvian && (await isLatvian(clip.episode))) throw new ActionError({ code: 'BAD_REQUEST', message: 'A Latvian clip also needs its text in Latvian.' });
			const slug = await publishClip(clip);
			forgetCachedPages(context.cookies, context.url);
			return slug;
		}
	}),

	setTopics: defineAction({
		input: z.object({ clip: slug, topics }),
		async handler({ clip, topics }, context) {
			ownerOnly(context);
			await setTopics(clip, topics);
			forgetCachedPages(context.cookies, context.url);
		}
	}),

	nameTopic: defineAction({
		input: z.object({ topic: slug, name: z.string().trim().min(1).max(60) }),
		async handler({ topic, name }, context) {
			ownerOnly(context);
			await nameTopicInLatvian(topic, name);
			forgetCachedPages(context.cookies, context.url);
		}
	}),

	deleteClip: defineAction({
		input: z.object({ clip: slug }),
		async handler({ clip }, context) {
			ownerOnly(context);
			await deleteClip(clip);
			forgetCachedPages(context.cookies, context.url);
		}
	}),

	deleteComment: defineAction({
		input: z.object({ comment: z.uuid() }),
		async handler({ comment }, context) {
			ownerOnly(context);
			await deleteComment(comment);
			forgetCachedPages(context.cookies, context.url);
		}
	})
};
