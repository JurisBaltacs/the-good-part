<script lang="ts">
	import { useLibrary } from '#lib/library.svelte.ts';

	let { clip, parent, ondone }: { clip: string; parent?: string; ondone?: () => void } = $props();
	const library = useLibrary();
	const id = $props.id();

	let text = $state('');
	let name = $state('');
	let posted = $state(false);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!text.trim()) return;
		library.addComment(clip, text, name, parent);
		text = '';
		posted = true;
		ondone?.();
	}

	function focusReply(node: HTMLTextAreaElement) {
		if (parent) node.focus();
	}
</script>

<form onsubmit={submit}>
	<label class="label" for="{id}-text">{parent ? 'Your reply' : 'Add your thoughts'}</label>
	<textarea class="field" id="{id}-text" rows={parent ? 2 : 3} bind:value={text} oninput={() => (posted = false)} {@attach focusReply} required></textarea>
	<div class="row">
		<div class="name">
			<label class="label" for="{id}-name">Name, if you want one</label>
			<input class="field" id="{id}-name" bind:value={name} maxlength="40" autocomplete="nickname" placeholder="Anonymous" />
		</div>
		<button class="button" type="submit">{parent ? 'Post reply' : 'Post comment'}</button>
	</div>
	<p class="posted" aria-live="polite">{posted ? 'Your comment is up.' : ''}</p>
</form>

<style>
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
		font-style: italic;
	}
</style>
