import { ActionError, defineAction, type ActionAPIContext } from 'astro:actions';
import { z } from 'astro/zod';
import { env } from 'cloudflare:workers';
import { topics } from '#lib/schemas.ts';
import { addComment, react } from '#lib/server/comments.ts';
import { publishDraft, setDraftDescription, setDraftTopics } from '#lib/server/drafts.ts';
import { forgetCachedPages, rememberVisitor } from '#lib/server/visitors.ts';
import { reactions } from '#lib/types.ts';

async function slowDown(limiter: RateLimit, { clientAddress }: ActionAPIContext) {
	const { success } = await limiter.limit({ key: clientAddress });
	if (!success) throw new ActionError({ code: 'TOO_MANY_REQUESTS', message: 'That was a lot at once. Wait a minute, then try again.' });
}

export const server = {
	comment: defineAction({
		input: z.object({ clip: z.string().min(1).max(100), parent: z.uuid().optional(), name: z.string().trim().max(40), text: z.string().trim().min(1).max(5000) }),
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

	// A draft's id is only in its preview link, so whoever has the link may change and publish it.
	setDraftDescription: defineAction({
		input: z.object({ draft: z.uuid(), lang: z.enum(['en', 'lv']), description: z.string().trim().min(1).max(2000) }),
		async handler({ draft, lang, description }, context) {
			await slowDown(env.REACTION_LIMIT, context);
			if (!(await setDraftDescription(draft, lang, description))) throw new ActionError({ code: 'GONE', message: 'This draft is gone.' });
		}
	}),

	publishDraft: defineAction({
		input: z.object({ draft: z.uuid() }),
		async handler({ draft }, context) {
			await slowDown(env.REACTION_LIMIT, context);
			const clip = await publishDraft(draft);
			if (!clip) throw new ActionError({ code: 'GONE', message: 'This draft is gone.' });
			forgetCachedPages(context.cookies, context.url);
			return { clip };
		}
	}),

	setDraftTopics: defineAction({
		input: z.object({ draft: z.uuid(), topics }),
		async handler({ draft, topics }, context) {
			await slowDown(env.REACTION_LIMIT, context);
			if (!(await setDraftTopics(draft, topics))) throw new ActionError({ code: 'GONE', message: 'This draft is gone.' });
		}
	})
};
