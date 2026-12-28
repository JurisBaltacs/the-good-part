<script lang="ts">
	import ClipGrid from '#components/ClipGrid.svelte';
	import { episodeBySlug, episodeOf, episodes, podcastOf } from '#lib/content.ts';
	import { count } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import type { Clip } from '#lib/types.ts';

	let { query }: { query: string } = $props();
	const library = openLibrary();
	let search = $derived(query);
	const params = $derived(new URLSearchParams(search));

	const groupings = [
		{ key: '', label: 'Date' },
		{ key: 'topic', label: 'Topic' },
		{ key: 'episode', label: 'Episode' }
	];

	const group = $derived(params.get('group') ?? '');
	const chosenTopics = $derived(params.getAll('topic'));
	const chosenEpisode = $derived(params.get('episode') ?? '');

	function matches(clip: Clip, topics: string[], episode: string): boolean {
		return (!episode || clip.episode === episode) && topics.every((slug) => library.topic(slug)?.clips.some((c) => c.slug === clip.slug));
	}

	const shown = $derived(library.clips.filter((clip) => matches(clip, chosenTopics, chosenEpisode)));

	const groups = $derived.by(() => {
		if (group === 'topic') {
			return library.topics
				.map((topic) => ({ key: topic.slug, title: topic.name, note: '', href: `/topics/${topic.slug}`, clips: shown.filter((clip) => topic.clips.some((c) => c.slug === clip.slug)) }))
				.filter((g) => g.clips.length > 0);
		}
		if (group === 'episode') {
			return episodes
				.map((episode) => ({ key: episode.slug, title: episode.short, note: podcastOf(episode).title, href: `/episodes/${episode.slug}`, clips: shown.filter((clip) => clip.episode === episode.slug) }))
				.filter((g) => g.clips.length > 0);
		}
		return [];
	});

	function link(change: { group?: string; topics?: string[]; episode?: string }): string {
		const params = new URLSearchParams();
		const g = change.group ?? group;
		if (g) params.set('group', g);
		for (const topic of change.topics ?? chosenTopics) params.append('topic', topic);
		const e = change.episode ?? chosenEpisode;
		if (e) params.set('episode', e);
		const query = params.toString();
		return query ? `/?${query}` : '/';
	}

	function toggled(slug: string): string[] {
		return chosenTopics.includes(slug) ? chosenTopics.filter((t) => t !== slug) : [...chosenTopics, slug];
	}

	function filter(event: MouseEvent & { currentTarget: HTMLAnchorElement }) {
		if (event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		search = event.currentTarget.search;
		history.replaceState(null, '', event.currentTarget.href);
	}

	const episodeChoices = $derived(
		[...new Set(library.clips.map((clip) => episodeOf(clip).slug))].map((slug) => episodeBySlug(slug)!)
	);
</script>

<section id="clips" aria-labelledby="clips-title">
	<div class="controls">
		<h2 id="clips-title">All clips</h2>
		<nav class="group" aria-label="Arrange clips">
			<span class="lead">Arrange by</span>
			{#each groupings as option (option.key)}
				<a href={link({ group: option.key })} onclick={filter} data-astro-prefetch="false" aria-current={group === option.key ? 'true' : undefined}>{option.label}</a>
			{/each}
		</nav>
	</div>
	<div class="filters">
		<p class="lead">Topics</p>
		<ul>
			{#each library.topics as topic (topic.slug)}
				{const on = $derived(chosenTopics.includes(topic.slug))}
				{const n = $derived(library.clips.filter((clip) => matches(clip, toggled(topic.slug), chosenEpisode)).length)}
				<li>
					{#if on || n > 0}
						<a href={link({ topics: toggled(topic.slug) })} onclick={filter} data-astro-prefetch="false" aria-current={on ? 'true' : undefined}>{topic.name}</a>
					{:else}
						<span class="none">{topic.name}</span>
					{/if}
				</li>
			{/each}
		</ul>
		<p class="lead">Episodes</p>
		<ul>
			{#each episodeChoices as episode (episode.slug)}
				{const on = $derived(chosenEpisode === episode.slug)}
				{const n = $derived(library.clips.filter((clip) => matches(clip, chosenTopics, episode.slug)).length)}
				<li>
					{#if on || n > 0}
						<a href={link({ episode: on ? '' : episode.slug })} onclick={filter} data-astro-prefetch="false" aria-current={on ? 'true' : undefined}>{episode.short}</a>
					{:else}
						<span class="none">{episode.short}</span>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
	<p class="total" aria-live="polite">
		{count(shown.length, 'clip')}
		{#if chosenTopics.length > 0 || chosenEpisode}
			<a href={link({ topics: [], episode: '' })} onclick={filter} data-astro-prefetch="false">Clear filters</a>
		{/if}
	</p>
	{#if shown.length === 0}
		<p class="total">No clip matches all of these. Clear the filters to see every clip.</p>
	{:else if groups.length > 0}
		{#each groups as g (g.key)}
			<div class="set">
				<h3><a href={g.href}>{g.title}</a>{#if g.note}<span>{g.note}</span>{/if}</h3>
				<ClipGrid clips={g.clips} />
			</div>
		{/each}
	{:else}
		<ClipGrid clips={shown} />
	{/if}
</section>

<style>
	section {
		scroll-margin-top: 20px;
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 10px 30px;
	}

	.group {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
	}

	.lead {
		font-style: italic;
		color: var(--soft);
	}

	.filters {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 6px 22px;
		margin: 18px 0 20px;
	}

	.filters ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0 18px;
	}

	.filters a,
	.group a {
		display: inline-block;
		text-decoration: none;
		padding-block: 2px;
	}

	.filters a:hover,
	.group a:hover {
		text-decoration: underline;
	}

	a[aria-current] {
		box-shadow: inset 0 -9px 0 -6px var(--red);
	}

	.none {
		display: inline-block;
		padding-block: 2px;
		color: var(--soft);
		opacity: 0.55;
	}

	.total {
		margin-bottom: 14px;
		font-style: italic;
	}

	.total a {
		margin-left: 14px;
	}

	.set {
		margin-top: 28px;
	}

	.set + .set {
		margin-top: 52px;
	}

	.set h3 {
		font-size: 30px;
		line-height: 1.15;
		margin-bottom: 12px;
	}

	.set h3 a {
		text-decoration: none;
	}

	.set h3 a:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	.set span {
		margin-left: 14px;
		font-size: 20px;
		font-weight: 400;
		font-style: italic;
		color: var(--soft);
	}

	@media (max-width: 620px) {
		.filters {
			grid-template-columns: 1fr;
			gap: 0;
		}

		.filters ul {
			margin-bottom: 12px;
		}

		.filters a,
		.none {
			padding-block: 6px;
		}

		.set span {
			display: block;
			margin: 0;
		}
	}
</style>
