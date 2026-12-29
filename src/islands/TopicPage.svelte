<script lang="ts">
	import ClipGrid from '#components/ClipGrid.svelte';
	import Rule from '#components/Rule.svelte';
	import { count } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import type { Catalogue } from '#lib/types.ts';

	let { catalogue, slug }: { catalogue: Catalogue; slug: string } = $props();
	const library = openLibrary(() => catalogue);
	const topic = $derived(library.topic(slug)!);

	const byEpisode = $derived(
		library.episodes
			.map((episode) => ({ episode, clips: topic.clips.filter((clip) => clip.episode.slug === episode.slug) }))
			.filter((group) => group.clips.length > 0)
	);

	const alongside = $derived(
		library.topics
			.filter((other) => other.slug !== topic.slug)
			.map((other) => ({ ...other, shared: other.clips.filter((clip) => topic.clips.some((c) => c.slug === clip.slug)).length }))
			.filter((other) => other.shared > 0)
			.sort((a, b) => b.shared - a.shared)
			.slice(0, 6)
	);
</script>

<div class="sheet">
	<h1 class="washed display">{topic.name}</h1>
	<p class="sub">{count(topic.clips.length, 'clip')} from {count(byEpisode.length, 'episode')}</p>
	<Rule />
	{#if alongside.length > 0}
		<p class="alongside">
			Often filed together with
			{#each alongside as other, i (other.slug)}{i === 0 ? '' : i === alongside.length - 1 ? ' and ' : ', '}<a href="/topics/{other.slug}">{other.name.toLowerCase()}</a>{/each}.
		</p>
	{/if}
	{#each byEpisode as { episode, clips } (episode.slug)}
		<section>
			<h2><a href="/episodes/{episode.slug}">{episode.short}</a><span>{episode.podcast.title}</span></h2>
			<ClipGrid {clips} />
		</section>
	{/each}
</div>

<style>
	.sheet {
		padding-top: 20px;
	}

	.alongside {
		max-width: 46em;
		margin-top: 26px;
		font-style: italic;
	}

	section {
		margin-top: 48px;
	}

	h2 {
		font-size: 30px;
		margin-bottom: 14px;
	}

	h2 a {
		text-decoration: none;
	}

	h2 a:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	h2 span {
		margin-left: 14px;
		font-size: 20px;
		font-weight: 400;
		font-style: italic;
		color: var(--soft);
	}

	@media (max-width: 620px) {
		h2 span {
			display: block;
			margin: 2px 0 0;
		}
	}
</style>
