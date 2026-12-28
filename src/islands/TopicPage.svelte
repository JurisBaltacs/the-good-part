<script lang="ts">
	import ClipGrid from '#components/ClipGrid.svelte';
	import Missing from '#components/Missing.svelte';
	import Rule from '#components/Rule.svelte';
	import { episodes, podcastOf } from '#lib/content.ts';
	import { count, pageTitle } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';

	let { slug }: { slug: string } = $props();
	const library = openLibrary();
	const topic = $derived(library.topic(slug));

	const byEpisode = $derived(
		episodes
			.map((episode) => ({ episode, clips: topic?.clips.filter((clip) => clip.episode === episode.slug) ?? [] }))
			.filter((group) => group.clips.length > 0)
	);

	const alongside = $derived(
		library.topics
			.filter((other) => other.slug !== topic?.slug)
			.map((other) => ({ ...other, shared: other.clips.filter((clip) => topic?.clips.some((c) => c.slug === clip.slug)).length }))
			.filter((other) => other.shared > 0)
			.sort((a, b) => b.shared - a.shared)
	);

	$effect(() => {
		if (topic) document.title = pageTitle(topic.name);
	});
</script>

{#if topic}
	<div class="sheet">
		<h1 class="washed display">{topic.name}</h1>
		<p class="sub">{count(topic.clips.length, 'clip')} from {count(byEpisode.length, 'episode')}</p>
		<Rule />
		{#if alongside.length > 0}
			<p class="alongside">
				Narrow it to clips that are also about
				{#each alongside as other, i (other.slug)}{i === 0 ? '' : i === alongside.length - 1 ? ' or ' : ', '}<a href="/?topic={topic.slug}&topic={other.slug}#clips">{other.name.toLowerCase()}</a>{/each}.
			</p>
		{/if}
		{#each byEpisode as { episode, clips } (episode.slug)}
			<section>
				<h2><a href="/episodes/{episode.slug}">{episode.short}</a><span>{podcastOf(episode).title}</span></h2>
				<ClipGrid {clips} />
			</section>
		{/each}
	</div>
{:else}
	<Missing what="No clip is filed under this topic." href="/topics" link="See all topics" />
{/if}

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
