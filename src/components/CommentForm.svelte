<script lang="ts">
	import { actions } from 'astro:actions';
	import { problemText } from '#i18n/ui.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import { redrawPagesAhead } from '#lib/pages.ts';
	import type { Comment } from '#lib/types.ts';

	let { clip, parent, onpost }: { clip: string; parent?: string; onpost: (comment: Comment) => void } = $props();
	const id = $props.id();
	const { t, lang } = useLibrary();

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
			status = `${problemText(error?.code, lang)} ${t('comment.textKept')}`;
			return;
		}
		text = '';
		status = t('comment.posted');
		onpost(data);
		redrawPagesAhead();
	}

	function focusReply(node: HTMLTextAreaElement) {
		if (parent) node.focus();
	}
</script>

<form onsubmit={submit}>
	<label class="label" for="{id}-text">{t(parent ? 'comment.yourReply' : 'comment.yourThoughts')}</label>
	<textarea class="field" id="{id}-text" rows={parent ? 2 : 3} bind:value={text} oninput={() => (status = '')} maxlength="5000" {@attach focusReply} required></textarea>
	<div class="row">
		<div class="name">
			<label class="label" for="{id}-name">{t('comment.name')}</label>
			<input class="field" id="{id}-name" bind:value={name} maxlength="40" autocomplete="nickname" placeholder={t('discussion.anonymous')} />
		</div>
		<button class="button filled" type="submit" disabled={sending}>{t(parent ? 'comment.postReply' : 'comment.post')}</button>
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
