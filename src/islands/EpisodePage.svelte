<script lang="ts">
	import ClipList from '#components/ClipList.svelte';
	import ClipScale from '#components/ClipScale.svelte';
	import EpisodeTimeline from '#components/EpisodeTimeline.svelte';
	import Still from '#components/Still.svelte';
	import TopicList from '#components/TopicList.svelte';
	import { longDate } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import { logoOf } from '#lib/stills.ts';
	import type { Catalogue } from '#lib/types.ts';

	let { catalogue, slug, descriptions }: { catalogue: Catalogue; slug: string; descriptions: Record<string, string> } = $props();
	const library = openLibrary(() => catalogue);
	const { t, count, href, lang } = library;
	const episode = $derived(library.episode(slug)!);
	const podcast = $derived(episode.podcast);
	const clips = $derived(library.clipsFrom(episode.slug));
	const topics = $derived([...new Set(clips.flatMap((clip) => clip.topics))]);
	const clipCount = $derived(count(clips.length, 'clip'));
</script>

<div class="sheet">
	<div class="plate">
		<div>
			<header>
				<div class="heading">
					<h1 class="washed display">{episode.short}</h1>
					<p class="sub">{episode.title}</p>
				</div>
				<div class="logo"><Still picture={logoOf(podcast)} eager /></div>
				<ul class="facts">
					<li>{podcast.title}, {longDate(episode.date, lang)}</li>
					<li>{library.edition === 'all' ? t('episode.clipsIn', { clips: clipCount, language: t(`language.${podcast.language}`) }) : clipCount}</li>
					{#if topics.length > 0}<li>{t('episode.topics')} <TopicList {topics} /></li>{/if}
				</ul>
			</header>
			<div class="scale"><ClipScale {episode} {clips} labelled /></div>
			<ClipList {clips} {descriptions} />
		</div>
		<aside>
			<EpisodeTimeline {episode} {clips} />
		</aside>
	</div>
</div>

<style>
	.plate {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		margin-top: 8px;
	}

	header {
		display: grid;
		grid-template: auto 1fr / minmax(0, 1fr) 124px;
		column-gap: 26px;
		padding-bottom: 22px;
		border-bottom: 1px solid var(--line);
	}

	h1 {
		font-size: clamp(38px, 4.2vw, 54px);
	}

	.sub {
		margin-top: 6px;
		font-size: 22px;
	}

	.logo {
		grid-area: 1 / 2 / span 2;
		align-self: center;
	}

	.logo > :global(.still) {
		aspect-ratio: 1;
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		row-gap: 2px;
		margin: 10px -16px 0 -17px;
		font-size: 19px;
		line-height: 1.36;
		clip-path: inset(-6px -6px -6px 17px);
	}

	.facts li {
		padding-inline: 16px;
		border-left: 1px solid var(--line);
	}

	.scale {
		display: none;
	}

	aside {
		margin-left: 26px;
		padding-left: 24px;
		border-left: 1px solid var(--line);
	}

	@media (max-width: 980px) {
		.plate {
			grid-template-columns: 1fr;
		}

		aside {
			display: none;
		}

		.scale {
			display: block;
			padding: 20px 0 1px;
			border-bottom: 1px solid var(--line);
		}
	}

	@media (max-width: 620px) {
		header {
			grid-template: auto / minmax(0, 1fr) clamp(64px, 21.5vw, 84px);
			column-gap: 14px;
		}

		.heading {
			display: contents;
		}

		h1 {
			align-self: center;
			font-size: clamp(26px, 9.4vw, 46px);
		}

		.logo {
			grid-area: 1 / 2;
		}

		.sub,
		.facts {
			grid-column: span 2;
		}

		.sub {
			margin-top: 14px;
		}
	}
</style>
