<script lang="ts">
	import { length, slugify } from '#lib/format.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import { followInPage } from '#lib/scroll.ts';
	import { logoOf, pictureOf } from '#lib/stills.ts';
	import type { Clip, Comment, Notes } from '#lib/types.ts';
	import ClipPlayer from './ClipPlayer.svelte';
	import Discussion from './Discussion.svelte';
	import EpisodeTimeline from './EpisodeTimeline.svelte';
	import Rule from './Rule.svelte';
	import SpotifyPlayer from './SpotifyPlayer.svelte';
	import Still from './Still.svelte';
	import TopicList from './TopicList.svelte';

	interface Props {
		clip: Clip;
		notes: Notes;
		comments: Comment[];
		logo: boolean;
		removed: boolean;
	}

	let { clip, notes, comments, logo, removed }: Props = $props();
	const library = useLibrary();
	const { t, href, lang } = library;

	const episode = $derived(clip.episode);
	const siblings = $derived(library.clipsFrom(episode.slug));
	const others = $derived(siblings.filter((sibling) => sibling.slug !== clip.slug));
	const picture = $derived(logo ? logoOf(episode.podcast) : pictureOf(clip, lang));

	// Spotify's audio player is short, so the timeline beside it is cut to the height of the column it stands next to.
	const audio = $derived(!episode.youtube && Boolean(episode.spotify) && !episode.spotifyVideo);
	let mainHeight = $state(0);

	let unavailable = $state(false);
	const gone = $derived(unavailable || clip.removed || removed);

	const related = $derived.by(() => {
		const listed = new Set(siblings.map((sibling) => sibling.slug));
		const groups = [];
		for (const name of clip.topics) {
			const topic = library.topic(slugify(name));
			const clips = topic?.clips.filter((candidate) => !listed.has(candidate.slug)).slice(0, 3) ?? [];
			if (!topic || clips.length === 0) continue;
			for (const { slug } of clips) listed.add(slug);
			groups.push({ topic, clips });
		}
		return groups.slice(0, 2);
	});
</script>

{#snippet facts()}
	<ul class="facts">
		<li>{length(clip.end - clip.start)}</li>
		{#if clip.topics.length > 0}<li>{t('clip.topics')} <TopicList topics={clip.topics} /></li>{/if}
		{#if !clip.draft}
			<li class="join">
				<a href="#discussion" onclick={followInPage}>
					<svg viewBox="0 0 34 32" aria-hidden="true">
						<path class="bubble" d="M17 2.2C26 2.1 32 7 31.9 13.6C31.8 20.2 26 24.6 17.6 24.7C15.9 24.7 14.4 24.6 13 24.2C11 26.6 8.2 28.6 5 29.6C6.4 27.4 7 25 6.9 22.2C3.9 20.2 2.1 17.2 2.1 13.6C2.1 7 8 2.3 17 2.2Z" />
						<path class="down" d="M11.4 11Q14.6 13.6 17 17Q19.4 13.6 22.6 11" />
					</svg>
					<span>{t('clip.join')}</span>
				</a>
			</li>
		{/if}
	</ul>
{/snippet}

<div class="sheet">
	<div class="plate">
		<div class="main" bind:clientHeight={mainHeight}>
			<h1 class="washed display" data-part="title">{clip.title}</h1>
			<p class="sub" data-part="subtitle">{clip.subtitle}</p>
			<Rule />
			<div class="stage">
				{#if gone}
					<div class="gone" data-part="picture">
						<p class="fig">{t('clip.gone')}<span>{t('clip.goneWhy')}</span></p>
					</div>
					{@render facts()}
				{:else if !episode.youtube && episode.spotify}
					<SpotifyPlayer episode={episode.spotify} video={episode.spotifyVideo} start={clip.start} title="{clip.title}, {episode.title}">
						{@render facts()}
					</SpotifyPlayer>
				{:else}
					<ClipPlayer video={episode.youtube} start={clip.start} end={clip.end} title="{clip.title}, {episode.title}" onunavailable={() => (unavailable = true)}>
						{#snippet cover()}<Still {picture} eager />{/snippet}
						{@render facts()}
					</ClipPlayer>
				{/if}
			</div>
		</div>
		<aside>
			<EpisodeTimeline {episode} clips={siblings} current={clip.slug} room={audio ? mainHeight : undefined} />
		</aside>
	</div>

	<div class="summary">
		<p>{notes.description}</p>
		<svg viewBox="0 0 120 14" fill="none" stroke="currentColor" stroke-width=".9" aria-hidden="true">
			<path d="M0 7H40M80 7H120M40 7C46 0 53 1 53 6S46 12 45 7S54 1 60 7S74 13 75 7S67 1 67 6S74 14 80 7M40 7C46 14 53 13 53 8M80 7C74 0 67 1 67 6" />
			<circle cx="60" cy="7" r="2" />
		</svg>
	</div>

	<section class="points" aria-labelledby="points">
		<h2 id="points">{t('clip.about')}</h2>
		<p>{notes.points.join(' ')}</p>
	</section>

	<div class="below">
		{#if clip.draft}
			<p>{t('preview.discussion')}</p>
		{:else}
			<Discussion clip={clip.slug} {comments} />
		{/if}
		<div>
			{#if others.length > 0 || related.length > 0}
				<section class="more" aria-labelledby="more">
					<h2 id="more">{t('clip.more')}</h2>
					{#if others.length > 0}
						<h3>{t('clip.sameEpisode')}</h3>
						<ul>
							{#each others as other (other.slug)}
								<li><a href={href(`/clips/${other.slug}`)}>{other.title}</a><span>{other.subtitle}</span></li>
							{/each}
						</ul>
					{/if}
					{#each related as { topic, clips } (topic.slug)}
						<h3>{t('clip.moreOn')} <a href={href(`/topics/${topic.slug}`)}>{topic.name.toLowerCase()}</a></h3>
						<ul>
							{#each clips as other (other.slug)}
								<li><a href={href(`/clips/${other.slug}`)}>{other.title}</a><span>{other.episode.podcast.title}</span></li>
							{/each}
						</ul>
					{/each}
				</section>
			{/if}
		</div>
	</div>
</div>

<style>
	.plate {
		display: grid;
		grid-template-columns: min(100% - 300px, max(480px, (100svh - 272px) * 16 / 9)) minmax(0, 1fr);
		margin-top: 8px;
	}

	.main {
		align-self: start;
	}

	.sub {
		margin-top: 6px;
		font-size: clamp(21px, 1.9vw, 25px);
	}

	.main > :global(svg) {
		margin-top: 12px;
	}

	aside {
		margin-left: 26px;
		padding-left: 24px;
		border-left: 1px solid var(--line);
	}

	.stage {
		margin-top: 20px;
	}

	.stage > :global(.status) {
		margin-bottom: -24px;
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		row-gap: 6px;
		margin: 16px -20px 0 -21px;
		font-size: 20px;
		line-height: 1.36;
		clip-path: inset(-6px -6px -6px 21px);
	}

	.facts li {
		padding-inline: 20px;
		border-left: 1px solid var(--line);
	}

	.facts .join {
		margin-left: auto;
		border: 0;
	}

	.join a {
		position: relative;
		display: flex;
		align-items: center;
		gap: 11px;
		text-decoration: none;
	}

	.join a::after {
		content: '';
		position: absolute;
		inset: -8px;
	}

	.join a:hover span {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	.join svg {
		flex: none;
		width: 34px;
		height: 32px;
		margin-block: -3px -2px;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.bubble {
		fill: var(--red);
		stroke: #2b231b;
	}

	.down {
		fill: none;
		stroke: var(--on-red);
		stroke-width: 2.7;
	}

	.gone {
		display: grid;
		place-items: center;
		aspect-ratio: 16 / 9;
		padding: 20px;
		border: 1px dashed var(--line);
		text-align: center;
	}

	.gone .fig {
		max-width: 26em;
		font-size: 25px;
	}

	.gone .fig span {
		margin-top: 10px;
		font-size: 19px;
		line-height: 1.4;
	}

	.summary {
		margin: 34px auto 0;
		padding: 34px 0 0;
		max-width: 900px;
		border-top: 1px solid var(--line);
		text-align: center;
	}

	.summary p {
		max-width: 31em;
		margin: 0 auto;
		font-size: clamp(22px, 2.3vw, 27px);
		line-height: 1.34;
		text-wrap: pretty;
	}

	.summary svg {
		display: block;
		width: 130px;
		margin: 24px auto 0;
	}

	.points {
		max-width: 900px;
		margin: 44px auto 0;
	}

	.points p {
		margin-top: 20px;
		text-wrap: pretty;
	}

	.below {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 310px;
		gap: 0 56px;
		margin-top: 60px;
		padding-top: 34px;
		border-top: 1px solid var(--line);
	}

	.more {
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 3px;
		background: var(--card);
	}

	.more h2 {
		padding: 16px 20px 14px;
		font-size: 27px;
	}

	.more h3 {
		padding: 9px 20px;
		border: solid var(--line);
		border-width: 1px 0;
		background: var(--ruled);
		font-size: 19px;
		line-height: 1.1;
	}

	.more ul {
		padding: 4px 20px 6px;
	}

	.more li {
		position: relative;
		padding: 11px 0;
		line-height: 1.25;
	}

	.more li + li {
		border-top: 1px solid var(--line);
	}

	.more li a {
		font-size: 21px;
		font-weight: 500;
		text-decoration-color: transparent;
	}

	.more li a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.more li:hover a {
		text-decoration-color: currentColor;
	}

	.more li span {
		display: block;
		margin-top: 2px;
		font-size: 18px;
		color: var(--detail);
	}

	@media (max-width: 980px) {
		.plate {
			grid-template-columns: min(100%, max(480px, (100svh - 40px) * 16 / 9));
		}

		aside {
			margin: 28px 0 0;
			padding: 12px 0 0;
			border: solid var(--line);
			border-width: 1px 0 0;
		}

		aside:not(:has(:global(a.back))),
		aside :global(.ruler) {
			display: none;
		}

		.summary {
			margin-top: 12px;
		}
	}

	@media (max-width: 820px) {
		.below {
			grid-template-columns: 1fr;
			gap: 44px;
		}
	}

	@media (max-width: 620px) {
		.facts {
			font-size: 19px;
		}

		.facts .join {
			flex-basis: 100%;
			margin: 8px 0 0;
		}
	}
</style>
