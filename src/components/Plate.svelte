<script lang="ts">
	import { actions } from 'astro:actions';
	import { problemText } from '#i18n/ui.ts';
	import { length, slugify } from '#lib/format.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import { logoOf, pictureOf } from '#lib/stills.ts';
	import type { Clip, Comment, Notes } from '#lib/types.ts';
	import ClipPlayer from './ClipPlayer.svelte';
	import Discussion from './Discussion.svelte';
	import EpisodeRuler from './EpisodeRuler.svelte';
	import Rule from './Rule.svelte';
	import Still from './Still.svelte';
	import TopicList from './TopicList.svelte';

	interface Props {
		clip: Clip;
		notes: Notes;
		comments: Comment[];
		owner: boolean;
		logo: boolean;
		removed: boolean;
	}

	let { clip, notes, comments, owner, logo, removed }: Props = $props();
	const library = useLibrary();
	const { t, href, lang } = library;

	const episode = $derived(clip.episode);
	const siblings = $derived(library.clipsFrom(episode.slug));
	const others = $derived(siblings.filter((sibling) => sibling.slug !== clip.slug));
	const picture = $derived(logo ? logoOf(episode.podcast) : pictureOf(clip, lang));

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

	let problem = $state('');

	async function discard() {
		if (!confirm(t('clip.confirmDelete'))) return;
		const { error } = await actions.deleteClip({ clip: clip.slug });
		if (error) problem = problemText(error.code, lang);
		else location.assign(href('/'));
	}
</script>

{#snippet facts()}
	<ul class="facts">
		<li>{length(clip.end - clip.start)}</li>
		{#if clip.topics.length > 0}<li>{t('clip.topics')} <TopicList topics={clip.topics} /></li>{/if}
	</ul>
{/snippet}

<div class="sheet">
	<div class="plate">
		<div class="main">
			<h1 class="washed display" data-part="title">{clip.title}</h1>
			<p class="sub" data-part="subtitle">{clip.subtitle}</p>
			<Rule />
			<div class="stage">
				{#if gone}
					<div class="gone" data-part="picture">
						<p class="fig">{t('clip.gone')}<span>{t('clip.goneWhy')}</span></p>
					</div>
					{@render facts()}
				{:else}
					<ClipPlayer video={episode.youtube} start={clip.start} end={clip.end} title="{clip.title}, {episode.title}" onunavailable={() => (unavailable = true)}>
						{#snippet cover()}<Still {picture} eager />{/snippet}
						{@render facts()}
					</ClipPlayer>
				{/if}
			</div>
		</div>
		<aside>
			<a class="back" href={href(`/episodes/${episode.slug}`)}>
				<svg viewBox="0 0 32 32" aria-hidden="true">
					<circle class="disc" cx="16" cy="16" r="15" />
					<circle class="ring" cx="16" cy="16" r="12.6" />
					<path d="M18.6 9.8Q15.4 13.4 12.4 16Q15.4 18.6 18.6 22.2" />
				</svg>
				<span>{t('episode.back')}</span>
			</a>
			<EpisodeRuler {episode} clips={siblings} current={clip.slug} />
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
		<h2 id="points">{t('clip.points')}</h2>
		<ul>
			{#each notes.points as point (point)}<li>{point}</li>{/each}
		</ul>
	</section>

	<div class="below">
		<Discussion clip={clip.slug} {comments} {owner} />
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
			{#if owner}
				<p class="local"><button class="text-button" onclick={discard}>{t('clip.delete')}</button> <span role="alert">{problem}</span></p>
			{/if}
		</div>
	</div>
</div>

<style>
	.plate {
		display: grid;
		grid-template-columns: min(100% - 300px, max(480px, (100svh - 252px) * 16 / 9)) minmax(0, 1fr);
		margin-top: 8px;
	}

	h1 {
		font-size: clamp(38px, 4.2vw, 54px);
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

	.back {
		display: grid;
		grid-template-columns: 32px minmax(0, 1fr);
		gap: 20px;
		align-items: center;
		width: fit-content;
		height: 48px;
		margin: 4px 0 8px;
		font-size: 20px;
		line-height: 1.2;
		text-decoration: none;
	}

	.back span {
		text-wrap: balance;
	}

	.back:hover span {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	.back svg {
		fill: none;
		stroke: var(--on-red);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 2.6;
	}

	.back .disc {
		fill: var(--red);
		stroke: none;
	}

	.back .ring {
		stroke-width: 0.8;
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

	.local {
		margin-top: 20px;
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

		.below {
			grid-template-columns: 1fr;
			gap: 44px;
		}
	}

	@media (max-width: 620px) {
		.stage {
			margin-top: 20px;
		}

		.stage > :global(.screen),
		.gone {
			--corner: 0;
			margin-inline: calc(var(--gutter) * -1 + 1px);
		}

		.facts {
			font-size: 19px;
		}
	}
</style>
