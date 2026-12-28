<script lang="ts">
	import { episodeOf, podcastOf } from '#lib/content.ts';
	import { clock, length } from '#lib/format.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import { logoOf, pictureOf } from '#lib/stills.ts';
	import type { Clip } from '#lib/types.ts';
	import { watchUrl } from '#lib/youtube.ts';
	import ClipPlayer from './ClipPlayer.svelte';
	import Discussion from './Discussion.svelte';
	import EpisodeRuler from './EpisodeRuler.svelte';
	import PlayButton from './PlayButton.svelte';
	import Rule from './Rule.svelte';
	import Still from './Still.svelte';
	import TopicList from './TopicList.svelte';

	let { clip, logo = false, removed = false }: { clip: Clip; logo?: boolean; removed?: boolean } = $props();
	const library = useLibrary();

	const episode = $derived(episodeOf(clip));
	const podcast = $derived(podcastOf(episode));
	const siblings = $derived(library.clipsFrom(episode.slug));
	const picture = $derived(logo ? logoOf(clip) : pictureOf(clip));

	let player = $state<ReturnType<typeof ClipPlayer>>();
	let playing = $state(false);
	let unavailable = $state(false);
	const gone = $derived(unavailable || clip.removed || removed);

	const related = $derived.by(() => {
		const listed = new Set(siblings.map((sibling) => sibling.slug));
		const groups = [];
		for (const name of clip.topics) {
			const topic = library.topics.find((candidate) => candidate.name === name);
			const clips = topic?.clips.filter((candidate) => !listed.has(candidate.slug)).slice(0, 3) ?? [];
			if (!topic || clips.length === 0) continue;
			for (const { slug } of clips) listed.add(slug);
			groups.push({ topic, clips });
		}
		return groups.slice(0, 2);
	});

	function play(event: MouseEvent) {
		if (event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		playing = true;
		player?.play();
	}

	function discard() {
		library.remove(clip.slug);
		location.assign('/');
	}
</script>

<div class="sheet">
	<div class="plate">
		<div class="main">
			<h1 class="washed display">{clip.title}</h1>
			<p class="sub">{clip.subtitle}</p>
			<Rule />
			<div class="stage">
				{#if gone}
					<div class="gone">
						<p class="fig">This clip is no longer available<span>The episode was taken down or its owner asked for the clip to be removed. The notes and the discussion are still open.</span></p>
					</div>
				{:else}
					<ClipPlayer bind:this={player} video={episode.youtube} start={clip.start} end={clip.end} title="{clip.title}, {episode.title}" onunavailable={() => (unavailable = true)}>
						<a class="opening" href={watchUrl(episode.youtube, clip.start)} onclick={play} tabindex="-1" inert={playing}><Still {picture} eager /></a>
					</ClipPlayer>
				{/if}
				<div class="notes">
					<p>From <a href="/episodes/{episode.slug}">{episode.short}</a>, an episode of {podcast.title}.</p>
					<p>{length(clip.end - clip.start)}, in&nbsp;{podcast.language}.</p>
					<p>Filed under <TopicList topics={clip.topics} />.</p>
				</div>
				{#if !playing && !gone}
					<div class="action">
						<PlayButton href={watchUrl(episode.youtube, clip.start)} onclick={play}>Play the clip</PlayButton>
					</div>
				{/if}
			</div>
		</div>
		<aside>
			<p class="plate-no">Plate {String(clip.plate).padStart(2, '0')}</p>
			<p class="fig">Place in the episode<span>{clock(clip.start)} to {clock(clip.end)}</span></p>
			<EpisodeRuler {episode} clips={siblings} current={clip.slug} />
		</aside>
	</div>

	<div class="summary">
		<p>{clip.description}</p>
		<svg viewBox="0 0 120 14" fill="none" stroke="currentColor" stroke-width=".9" aria-hidden="true">
			<path d="M0 7H40M80 7H120M40 7C46 0 53 1 53 6S46 12 45 7S54 1 60 7S74 13 75 7S67 1 67 6S74 14 80 7M40 7C46 14 53 13 53 8M80 7C74 0 67 1 67 6" />
			<circle cx="60" cy="7" r="2" />
		</svg>
	</div>

	<section class="points" aria-labelledby="points">
		<h2 id="points">Points from the episode</h2>
		<ul>
			{#each clip.points as point (point)}<li>{point}</li>{/each}
		</ul>
	</section>

	<div class="below">
		<Discussion clip={clip.slug} />
		<div class="more">
			{#if siblings.length > 1}
				<h2>From the same episode</h2>
				<ul>
					{#each siblings.filter((c) => c.slug !== clip.slug) as other (other.slug)}
						<li><a href="/clips/{other.slug}">{other.title}</a><span>{other.subtitle}</span></li>
					{/each}
				</ul>
			{/if}
			{#each related as { topic, clips } (topic.slug)}
				<h2>More on <a href="/topics/{topic.slug}">{topic.name.toLowerCase()}</a></h2>
				<ul>
					{#each clips as other (other.slug)}
						<li><a href="/clips/{other.slug}">{other.title}</a><span>{podcastOf(episodeOf(other)).title}</span></li>
					{/each}
				</ul>
			{/each}
			{#if library.isLocal(clip.slug)}
				<p class="local">Only you can see this clip, because it’s saved in this browser. <button class="text-button" onclick={discard}>Delete it</button></p>
			{/if}
		</div>
	</div>
</div>

<style>
	.plate {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		margin-top: 20px;
	}

	aside {
		margin-left: 26px;
		padding-left: 24px;
		border-left: 1px solid var(--line);
	}

	aside .fig {
		margin: 26px 0 14px;
	}

	.main {
		display: flex;
		flex-direction: column;
	}

	.stage {
		flex: 1;
		display: grid;
		grid-template: auto 1fr / 212px minmax(0, 1fr);
		align-items: start;
		column-gap: 20px;
		padding-top: 30px;
	}

	.stage > :global(.screen),
	.gone {
		grid-area: 1 / 2 / span 2;
	}

	.notes {
		grid-area: 1 / 1;
		font-style: italic;
		font-size: 20px;
		line-height: 1.36;
	}

	.notes p + p {
		margin-top: 16px;
		padding-top: 16px;
		background: linear-gradient(var(--line), var(--line)) 0 0 / 60px 1px no-repeat;
	}

	.action,
	.stage > :global(.status) {
		grid-area: 2 / 1;
	}

	.action,
	.stage > :global(.status:not(:empty)) {
		align-content: start;
		min-height: 82px;
		margin-top: 28px;
	}

	.stage > :global(.status) {
		line-height: 1.36;
	}

	.stage > :global(.status:not(:empty)) {
		min-height: 94px;
		margin-top: 16px;
		padding-top: 12px;
		background: linear-gradient(var(--line), var(--line)) 0 0 / 60px 1px no-repeat;
	}

	.stage > :global(.status .text-button) {
		padding-block: 1px;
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
		font-style: italic;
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

	.points ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
		gap: 26px 56px;
		margin-top: 20px;
	}

	.points li {
		padding-top: 13px;
		background: linear-gradient(var(--line), var(--line)) 0 0 / 60px 1px no-repeat;
		text-wrap: pretty;
	}

	.below {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 274px;
		gap: 0 52px;
		margin-top: 60px;
		padding-top: 34px;
		border-top: 1px solid var(--line);
	}

	.more h2 {
		font-size: 23px;
	}

	.more ul {
		margin: 10px 0 34px;
	}

	.more li {
		padding: 9px 0;
		line-height: 1.3;
	}

	.more li + li {
		border-top: 1px solid var(--line);
	}

	.more li a {
		font-size: 20px;
	}

	.more li span {
		display: block;
		font-size: 17px;
		font-style: italic;
		color: var(--soft);
	}

	.local {
		font-style: italic;
	}

	@media (max-width: 820px) {
		.plate {
			grid-template-columns: 1fr;
		}

		aside {
			margin: 36px 0 0;
			padding: 26px 0 0;
			border: solid var(--line);
			border-width: 1px 0 0;
		}

		aside .fig {
			margin-top: 4px;
		}

		aside .plate-no {
			float: right;
		}

		.below {
			grid-template-columns: 1fr;
			gap: 44px;
		}
	}

	@media (max-width: 620px) {
		.stage {
			grid-template: none / minmax(0, 1fr);
			padding-top: 20px;
		}

		.stage > :global(.screen),
		.gone {
			grid-area: auto;
			margin-inline: calc(var(--gutter) * -1 + 1px);
		}

		.notes {
			grid-area: auto;
			order: 1;
		}

		.action,
		.stage > :global(.status) {
			grid-area: auto;
		}

		.action,
		.stage > :global(.status:not(:empty)) {
			min-height: 84px;
			margin: 18px 0 8px;
			padding: 0;
			background: none;
		}

		.stage > :global(.status .text-button) {
			padding-block: 8px;
		}

		.gone + .notes {
			margin-top: 22px;
		}
	}
</style>
