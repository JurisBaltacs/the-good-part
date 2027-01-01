<script lang="ts">
	import { actions } from 'astro:actions';
	import { problemText } from '#i18n/ui.ts';
	import { editionPath } from '#i18n/editions.ts';
	import { clock } from '#lib/format.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import type { Clip } from '#lib/types.ts';
	import TopicInput from './TopicInput.svelte';

	let {
		clip,
		translation,
		description,
		ondescription,
		ontopics
	}: { clip: Clip; translation?: string; description: string; ondescription: (description: string) => void; ontopics: (topics: string[]) => void } = $props();
	const { t, href, lang } = useLibrary();
	const id = $props.id();
	// The Latvian preview of a clip without Latvian text shows the English one, so that is what gets edited.
	const written = $derived(lang === 'lv' && translation ? 'lv' : 'en');
	let status = $state('');
	let noted = $state('');
	let publishing = $state(false);
	let saving: Promise<boolean> = Promise.resolve(true);

	function describe(field: HTMLTextAreaElement) {
		const text = field.value.trim();
		if (!text) {
			field.value = description;
			return;
		}
		const before = description;
		noted = '';
		ondescription(text);
		saving = actions.setDraftDescription({ draft: clip.slug, lang: written, description: text }).then(({ error }) => {
			noted = error ? problemText(error.code, lang) : t('preview.saved');
			if (error) {
				// The typed text stays in the field, so it isn't lost.
				ondescription(before);
				field.value = text;
			}
			return !error;
		});
	}

	async function publish() {
		publishing = true;
		noted = '';
		if (await saving) {
			const { data, error } = await actions.publishDraft({ draft: clip.slug });
			if (data) {
				location.assign(href(`/clips/${data.clip}`));
				return;
			}
			noted = problemText(error.code, lang);
		}
		publishing = false;
	}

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
	<div class="wide">
		<label class="label" for="{id}-description">{t('preview.description')}</label>
		<textarea class="field" id="{id}-description" rows="4" maxlength="2000" value={description} onchange={(event) => describe(event.currentTarget)}></textarea>
	</div>
	{#if lang === 'en'}
		<div class="wide">
			<TopicInput topics={clip.topics} onchange={choose} />
			<p role="status">{status}</p>
		</div>
	{/if}
	<div class="wide publish">
		<button class="button filled" type="button" disabled={publishing} onclick={publish}>{t(publishing ? 'preview.publishing' : 'preview.publish')}</button>
		<p role="status">{noted}</p>
	</div>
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

	.wide {
		flex: 1 0 100%;
		min-width: 0;
	}

	/* Grows with the text where the browser can, so a phone shows all of it. */
	textarea {
		min-height: 9em;
		field-sizing: content;
	}

	.wide p {
		min-height: 1.4em;
		margin-top: 4px;
		font-size: 17px;
	}

	.publish {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 18px;
	}

	.publish p {
		margin: 0;
	}
</style>
