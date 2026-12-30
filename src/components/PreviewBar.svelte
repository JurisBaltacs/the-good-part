<script lang="ts">
	import { actions } from 'astro:actions';
	import { problemText } from '#i18n/ui.ts';
	import { editionPath } from '#i18n/editions.ts';
	import { clock } from '#lib/format.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import type { Clip } from '#lib/types.ts';
	import TopicInput from './TopicInput.svelte';

	let { clip, translation, ontopics }: { clip: Clip; translation?: string; ontopics: (topics: string[]) => void } = $props();
	const { t, lang } = useLibrary();
	let status = $state('');

	async function choose(topics: string[]) {
		if (topics.length === 0) {
			status = 'A clip needs at least one topic.';
			return;
		}
		const before = clip.topics;
		status = '';
		ontopics(topics);
		const { error } = await actions.setDraftTopics({ draft: clip.slug, topics });
		status = error ? problemText(error.code, lang) : 'Saved.';
		if (error) ontopics(before);
	}
</script>

<section aria-label={t('preview.title')}>
	<p class="fig">{t('preview.title')}<span>{t('preview.about', { from: clock(clip.start), to: clock(clip.end) })}</span></p>
	{#if translation}<a href={editionPath(lang === 'lv' ? 'all' : 'lat', translation)}>{t('preview.otherLanguage')}</a>{/if}
	{#if lang === 'en'}
		<div class="topics">
			<TopicInput topics={clip.topics} onchange={choose} />
			<p role="status">{status}</p>
		</div>
	{/if}
</section>

<style>
	section {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px 40px;
		margin: 22px 0 26px;
		padding: 16px 22px;
		border: 1px solid var(--line);
		border-left: 4px solid var(--red);
		border-radius: 3px;
		background: var(--card);
	}

	.topics {
		flex: 1 0 100%;
		min-width: 0;
	}

	.topics p {
		min-height: 1.4em;
		margin-top: 4px;
		font-size: 17px;
	}
</style>
