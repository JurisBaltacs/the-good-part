<script lang="ts">
	import ClipGrid from '#components/ClipGrid.svelte';
	import EpisodeRuler from '#components/EpisodeRuler.svelte';
	import Rule from '#components/Rule.svelte';
	import Still from '#components/Still.svelte';
	import TopicList from '#components/TopicList.svelte';
	import { clock, count, longDate } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import { pictureOf } from '#lib/stills.ts';
	import type { Catalogue } from '#lib/types.ts';

	let { catalogue, slug }: { catalogue: Catalogue; slug: string } = $props();
	const library = openLibrary(() => catalogue);
	const episode = $derived(library.episode(slug)!);
	const podcast = $derived(episode.podcast);
	const clips = $derived(library.clipsFrom(episode.slug));
	const topics = $derived([...new Set(clips.flatMap((clip) => clip.topics))]);
</script>

<div class="sheet">
	<div class="plate">
		<div class="main">
			<h1 class="washed display">{episode.short}</h1>
			<p class="sub">{episode.title}</p>
			<Rule />
			<div class="stage">
				<div class="notes">
					<p>{podcast.title}, {longDate(episode.date)}.</p>
					<p>{count(clips.length, 'clip')} from {clock(episode.duration)} of conversation, in&nbsp;{podcast.language}.</p>
					{#if topics.length > 0}<p>On <TopicList {topics} />.</p>{/if}
					<p><a href="https://www.youtube.com/watch?v={episode.youtube}" target="_blank" rel="noopener">Hear the whole episode</a></p>
				</div>
				{#if clips.length > 0}<Still picture={pictureOf(clips[0])} eager />{/if}
			</div>
		</div>
		<aside>
			<p class="fig">Clips from this episode<span>Marked in red</span></p>
			<EpisodeRuler {episode} {clips} />
		</aside>
	</div>
	<section>
		<h2>{clips.length === 1 ? 'The clip' : 'The clips, in order'}</h2>
		<ClipGrid {clips} />
	</section>
</div>

<style>
	.plate {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		margin-top: 20px;
	}

	.sub {
		max-width: 26em;
	}

	aside {
		margin-left: 26px;
		padding-left: 24px;
		border-left: 1px solid var(--line);
	}

	aside .fig {
		margin: 10px 0 14px;
	}

	.stage {
		display: grid;
		grid-template-columns: 212px minmax(0, 1fr);
		align-items: start;
		gap: 20px;
		padding-top: 30px;
	}

	.notes {
		font-style: italic;
		font-size: 20px;
		line-height: 1.36;
	}

	.notes p + p {
		margin-top: 16px;
		padding-top: 16px;
		background: linear-gradient(var(--line), var(--line)) 0 0 / 60px 1px no-repeat;
	}

	section {
		margin-top: 54px;
	}

	h2 {
		margin-bottom: 16px;
	}

	@media (max-width: 980px) {
		.plate {
			grid-template-columns: 1fr;
		}

		aside {
			margin: 30px 0 0;
			padding: 26px 0 0;
			border: solid var(--line);
			border-width: 1px 0 0;
		}
	}

	@media (max-width: 620px) {
		.stage {
			grid-template-columns: 1fr;
		}

		.stage > :global(.still) {
			--corner: 0;
			order: -1;
			margin-inline: calc(var(--gutter) * -1 + 1px);
		}
	}
</style>
