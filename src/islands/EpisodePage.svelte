<script lang="ts">
	import EpisodeRuler from '#components/EpisodeRuler.svelte';
	import Still from '#components/Still.svelte';
	import TopicList from '#components/TopicList.svelte';
	import { length, longDate } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import { logoOf, pictureOf } from '#lib/stills.ts';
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
			<ul class="clips">
				{#each clips as clip, i (clip.slug)}
					<li data-clip={clip.slug}>
						<div class="picture"><Still picture={pictureOf(clip, lang)} decorative part="picture" eager={i < 2} /></div>
						<div class="name">
							<h2 data-part="title"><a class="washed" href={href(`/clips/${clip.slug}`)}>{clip.title}</a></h2>
							<p class="who" data-part="subtitle">{clip.subtitle}</p>
						</div>
						<div class="about">
							<p>{descriptions[clip.slug]}</p>
							<p class="meta">{length(clip.end - clip.start)}{#if clip.comments > 0}, {count(clip.comments, 'comment')}{/if}</p>
						</div>
					</li>
				{/each}
			</ul>
		</div>
		<aside>
			<p class="fig">{t('episode.clips')}<span>{t('episode.marked')}</span></p>
			<EpisodeRuler {episode} {clips} />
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

	.clips li {
		position: relative;
		display: grid;
		grid-template: auto 1fr / 250px minmax(0, 1fr);
		column-gap: 24px;
		padding: 18px 0;
	}

	.clips li + li {
		border-top: 1px solid var(--line);
	}

	.clips li:hover h2 a {
		text-decoration: underline;
		text-decoration-color: var(--ink);
		text-decoration-thickness: 1px;
	}

	.clips li:has(a:focus-visible) {
		outline: 2px solid var(--ink);
	}

	.picture {
		grid-row: span 2;
	}

	h2 {
		font-size: 30px;
		line-height: 0.95;
	}

	h2 a {
		text-decoration: none;
		background-size: 300px 130px;
	}

	h2 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	h2 a:focus-visible {
		outline: none;
	}

	.who {
		margin-top: 4px;
		font-size: 20px;
		line-height: 1.25;
	}

	.about {
		margin-top: 8px;
		font-size: 18px;
		line-height: 1.36;
		text-wrap: pretty;
	}

	.meta {
		margin-top: 6px;
		font-size: 17px;
		color: var(--soft);
	}

	aside {
		margin-left: 26px;
		padding-left: 24px;
		border-left: 1px solid var(--line);
	}

	.fig {
		height: 48px;
		margin: 4px 0 8px;
	}

	@media (max-width: 980px) {
		.plate {
			grid-template-columns: 1fr;
		}

		aside {
			margin: 12px 0 0;
			padding: 26px 0 0;
			border: solid var(--line);
			border-width: 1px 0 0;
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

		.clips li {
			grid-template-columns: clamp(90px, 32vw, 200px) minmax(0, 1fr);
			column-gap: 14px;
		}

		.picture {
			grid-row: 1;
			padding-top: 4px;
		}

		h2 {
			font-size: clamp(18px, 6.2vw, 30px);
		}

		.who {
			font-size: 19px;
		}

		.about {
			grid-column: span 2;
			margin-top: 12px;
		}
	}
</style>
