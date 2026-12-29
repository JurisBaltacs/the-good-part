<script lang="ts">
	import { actions } from 'astro:actions';
	import { redrawPagesAhead } from '#lib/pages.ts';
	import type { Comment } from '#lib/types.ts';

	let { clip, parent, onpost }: { clip: string; parent?: string; onpost: (comment: Comment) => void } = $props();
	const id = $props.id();

	let text = $state('');
	let name = $state('');
	let sending = $state(false);
	let status = $state('');

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!text.trim() || sending) return;
		sending = true;
		status = '';
		const { data, error } = await actions.comment({ clip, parent, name, text }).catch(() => ({ data: undefined, error: undefined }));
		sending = false;
		if (!data) {
			status = `${error?.message ?? 'The site could not be reached.'} Your text is still here.`;
			return;
		}
		text = '';
		status = 'Your comment is up.';
		onpost(data);
		redrawPagesAhead();
	}

	function focusReply(node: HTMLTextAreaElement) {
		if (parent) node.focus();
	}
</script>

<form onsubmit={submit}>
	<label class="label" for="{id}-text">{parent ? 'Your reply' : 'Add your thoughts'}</label>
	<textarea class="field" id="{id}-text" rows={parent ? 2 : 3} bind:value={text} oninput={() => (status = '')} maxlength="5000" {@attach focusReply} required></textarea>
	<div class="row">
		<div class="name">
			<label class="label" for="{id}-name">Name, if you want one</label>
			<input class="field" id="{id}-name" bind:value={name} maxlength="40" autocomplete="nickname" placeholder="Anonymous" />
		</div>
		<button class="button filled" type="submit" disabled={sending}>{parent ? 'Post reply' : 'Post comment'}</button>
	</div>
	<p class="posted" aria-live="polite">{status}</p>
</form>

<style>
	.label {
		font-style: italic;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: end;
		gap: 14px 20px;
		margin-top: 12px;
	}

	.name {
		flex: 0 1 260px;
	}

	.posted {
		min-height: 1.5em;
		margin-top: 6px;
	}
</style>
