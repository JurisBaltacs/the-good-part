<script lang="ts">
	import { actions } from 'astro:actions';
	import { untrack } from 'svelte';
	import { problemText } from '#i18n/ui.ts';
	import { locales } from '#lib/format.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import { redrawPagesAhead } from '#lib/pages.ts';
	import type { Comment, Reaction } from '#lib/types.ts';
	import CommentForm from './CommentForm.svelte';

	let { clip, comments: loaded, owner }: { clip: string; comments: Comment[]; owner: boolean } = $props();

	const { t, lang } = useLibrary();
	const labels: { key: Reaction; label: string }[] = [
		{ key: 'agree', label: t('discussion.agree') },
		{ key: 'disagree', label: t('discussion.disagree') },
		{ key: 'new', label: t('discussion.new') }
	];

	let replyingTo = $state<string>();
	let comments = $state(untrack(() => loaded));
	let problem = $state<{ comment: string; message: string }>();
	const threads = $derived(comments.filter((comment) => !comment.parent));

	function when(time: number): string {
		return new Intl.DateTimeFormat(locales[lang], { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(time);
	}

	function toggle(comment: Comment, reaction: Reaction) {
		const on = !comment.mine.includes(reaction);
		comment.mine = on ? [...comment.mine, reaction] : comment.mine.filter((mine) => mine !== reaction);
		comment.reactions[reaction] += on ? 1 : -1;
		return on;
	}

	async function react(comment: Comment, reaction: Reaction) {
		problem = undefined;
		const { error } = await actions.react({ comment: comment.id, reaction, on: toggle(comment, reaction) });
		if (!error) return;
		toggle(comment, reaction);
		problem = { comment: comment.id, message: problemText(error.code, lang) };
	}

	async function remove(comment: Comment) {
		if (!confirm(t(comment.parent ? 'discussion.confirmReply' : 'discussion.confirmComment'))) return;
		problem = undefined;
		const { error } = await actions.deleteComment({ comment: comment.id });
		if (error) {
			problem = { comment: comment.id, message: problemText(error.code, lang) };
			return;
		}
		comments = comments.filter(({ id, parent }) => id !== comment.id && parent !== comment.id);
		redrawPagesAhead();
	}
</script>

{#snippet entry(comment: Comment, thread: string)}
	<article class="comment">
		<p class="by">
			{comment.name || t('discussion.anonymous')}<span>, {when(comment.createdAt)}</span>
		</p>
		<p class="text">{comment.text}</p>
		<div class="actions">
			{#each labels as { key, label } (key)}
				{const mine = $derived(comment.mine.includes(key))}
				{const total = $derived(comment.reactions[key])}
				<button aria-pressed={mine} onclick={() => react(comment, key)}>
					{label}{#if total > 0}&nbsp;<b>{total}</b>{/if}
				</button>
			{/each}
			<button class="reply" aria-expanded={replyingTo === comment.id} onclick={() => (replyingTo = replyingTo === comment.id ? undefined : comment.id)}>{t('discussion.reply')}</button>
			{#if owner}<button onclick={() => remove(comment)}>{t('discussion.delete')}</button>{/if}
		</div>
		{#if problem?.comment === comment.id}<p class="by" role="alert">{problem.message}</p>{/if}
		{#if replyingTo === comment.id}
			<CommentForm {clip} parent={thread} onpost={(posted) => { comments.push(posted); replyingTo = undefined; }} />
		{/if}
	</article>
{/snippet}

<section aria-labelledby="discussion">
	<h2 id="discussion">{t('discussion.title')}</h2>
	{#if threads.length === 0}
		<p class="empty">{t('discussion.empty')}</p>
	{/if}
	<ol>
		{#each threads as thread (thread.id)}
			<li>
				{@render entry(thread, thread.id)}
				{#each comments.filter((comment) => comment.parent === thread.id) as reply (reply.id)}
					<div class="nested">{@render entry(reply, thread.id)}</div>
				{/each}
			</li>
		{/each}
	</ol>
	<div class="new"><CommentForm {clip} onpost={(posted) => comments.push(posted)} /></div>
</section>

<style>
	.empty {
		margin-top: 12px;
		font-size: 21px;
	}

	li + li {
		border-top: 1px solid var(--line);
	}

	.comment {
		padding: 18px 0;
	}

	.nested {
		margin-left: 10px;
		padding-left: 24px;
		border-left: 1px solid var(--line);
	}

	.by span {
		color: var(--soft);
	}

	.text {
		max-width: 60ch;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0 18px;
		margin-top: 4px;
	}

	.actions button {
		padding: 6px 0;
		border: 0;
		background: none;
		font-size: 17px;
		color: var(--soft);
	}

	.actions button:hover {
		color: var(--ink);
	}

	.actions b {
		font-weight: 400;
	}

	.actions [aria-pressed='true'] {
		color: var(--ink);
		box-shadow: inset 0 -8px 0 -5px var(--red);
	}

	.new {
		margin-top: 18px;
		padding-top: 24px;
		border-top: 1px solid var(--line);
	}
</style>
