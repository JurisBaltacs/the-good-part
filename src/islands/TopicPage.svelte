<script lang="ts">
	import ClipList from '#components/ClipList.svelte';
	import Rule from '#components/Rule.svelte';
	import { openLibrary } from '#lib/library.svelte.ts';
	import type { Catalogue } from '#lib/types.ts';

	let { catalogue, slug, descriptions }: { catalogue: Catalogue; slug: string; descriptions: Record<string, string> } = $props();
	const library = openLibrary(() => catalogue);
	const { t, count, href } = library;
	const topic = $derived(library.topic(slug)!);

	const clips = $derived(library.episodes.flatMap((episode) => topic.clips.filter((clip) => clip.episode.slug === episode.slug)));
	const episodeCount = $derived(new Set(clips.map((clip) => clip.episode.slug)).size);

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
	<p class="sub">{count(clips.length, 'clip')} {t('topic.from')} {count(episodeCount, 'fromEpisode')}</p>
	<Rule />
	{#if alongside.length > 0}
		<p class="alongside">
			{t('topic.alongside')}
			{#each alongside as other, i (other.slug)}{i === 0 ? '' : i === alongside.length - 1 ? ` ${t('list.and')} ` : ', '}<a href={href(`/topics/${other.slug}`)}>{other.name.toLowerCase()}</a>{/each}.
		</p>
	{/if}
	<div class="clips"><ClipList {clips} {descriptions} fromManyEpisodes /></div>
</div>

<style>
	.sheet {
		padding-top: 20px;
	}

	.alongside {
		max-width: 46em;
		margin-top: 26px;
	}

	.clips {
		margin-top: 28px;
		border: solid var(--line);
		border-width: 1px 0;
	}
</style>
