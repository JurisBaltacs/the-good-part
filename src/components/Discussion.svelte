<script lang="ts">
	import { useLibrary } from '#lib/library.svelte.ts';
	import type { Comment, Reaction } from '#lib/types.ts';
	import CommentForm from './CommentForm.svelte';

	let { clip }: { clip: string } = $props();
	const library = useLibrary();

	const reactions: { key: Reaction; label: string }[] = [
		{ key: 'agree', label: 'Agree' },
		{ key: 'disagree', label: 'Disagree' },
		{ key: 'new', label: 'New to me' }
	];

	let replyingTo = $state<string>();
	const comments = $derived(library.comments(clip));
	const threads = $derived(comments.filter((comment) => !comment.parent));

	function when(time: number): string {
		return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(time);
	}
</script>

{#snippet entry(comment: Comment, thread: string)}
	<article class="comment">
		<p class="by">
			{comment.name || 'Anonymous'}{#if comment.sample}<span>, sample comment</span>{:else if comment.createdAt}<span>, {when(comment.createdAt)}</span>{/if}
		</p>
		<p class="text">{comment.text}</p>
		<div class="actions">
			{#each reactions as { key, label } (key)}
				{const mine = $derived(library.reacted(comment.id, key))}
				{const total = $derived(comment.reactions[key] + (mine ? 1 : 0))}
				<button aria-pressed={mine} onclick={() => library.react(comment.id, key)}>
					{label}{#if total > 0}&nbsp;<b>{total}</b>{/if}
				</button>
			{/each}
			<button class="reply" aria-expanded={replyingTo === comment.id} onclick={() => (replyingTo = replyingTo === comment.id ? undefined : comment.id)}>Reply</button>
		</div>
		{#if replyingTo === comment.id}
			<CommentForm {clip} parent={thread} ondone={() => (replyingTo = undefined)} />
		{/if}
	</article>
{/snippet}

<section aria-labelledby="discussion">
	<h2 id="discussion">Discussion</h2>
	{#if threads.length === 0}
		<p class="empty">Nobody has said anything about this one yet. What did you make of it?</p>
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
	<div class="new"><CommentForm {clip} /></div>
</section>

<style>
	.empty {
		margin-top: 12px;
		font-style: italic;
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

	.by {
		font-style: italic;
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

	.actions .reply {
		font-style: italic;
	}

	.new {
		margin-top: 18px;
		padding-top: 24px;
		border-top: 1px solid var(--line);
	}
</style>
