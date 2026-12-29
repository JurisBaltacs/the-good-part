<script lang="ts">
	import Still from '#components/Still.svelte';
	import { openLibrary } from '#lib/library.svelte.ts';
	import { pictureOf } from '#lib/stills.ts';
	import type { Catalogue, Clip } from '#lib/types.ts';

	let { catalogue }: { catalogue: Catalogue } = $props();

	const ROWS = 6;
	const CLIPS = 3;

	const library = openLibrary(() => catalogue);
	const { t, count, href, lang } = library;
	const biggest = $derived(library.topics.toSorted((a, b) => b.clips.length - a.clips.length).slice(0, ROWS));
</script>

{#snippet row(clips: Clip[])}
	<ul>
		{#each clips.slice(0, CLIPS) as clip (clip.slug)}
			<li data-clip={clip.slug}>
				<Still picture={pictureOf(clip, lang)} decorative part="picture" />
				<div>
					<h4 data-part="title"><a href={href(`/clips/${clip.slug}`)}>{clip.title}</a></h4>
					<p data-part="subtitle">{clip.subtitle}</p>
				</div>
			</li>
		{/each}
	</ul>
{/snippet}

<section class="row" aria-labelledby="newest">
	<h2 id="newest">{t('home.newest')}</h2>
	{@render row(library.clips)}
</section>

<section aria-labelledby="topics">
	<div class="top">
		<h2 id="topics">{t('nav.topics')}</h2>
		<a href={href('/topics')}>{t('home.allTopics', { n: library.topics.length })}</a>
	</div>
	{#each biggest as topic (topic.slug)}
		<div class="row">
			<div class="topic">
				<h3><a href={href(`/topics/${topic.slug}`)}>{topic.name}</a></h3>
				<p>{count(topic.clips.length, 'clip')}</p>
				{#if topic.clips.length > CLIPS}<a href={href(`/topics/${topic.slug}`)} aria-label={t('home.seeAllAbout', { topic: topic.name })}>{t('home.seeAll')}</a>{/if}
			</div>
			{@render row(topic.clips)}
		</div>
	{/each}
</section>

<style>
	.top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 24px;
		margin: 44px 0 14px;
	}

	.row {
		display: grid;
		grid-template-columns: 190px minmax(0, 1fr);
		gap: 30px;
		padding: 24px 0 28px;
		border-top: 1px solid var(--line);
	}

	div.row:last-child {
		border-bottom: 1px solid var(--line);
	}

	#newest,
	h3 {
		font-size: 34px;
		line-height: 1.1;
	}

	h3 {
		overflow-wrap: anywhere;
	}

	h3 a,
	h4 a {
		text-decoration: none;
	}

	h3 a:hover,
	li:hover h4 a {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	.row p {
		color: var(--soft);
	}

	.topic > a {
		display: inline-block;
		margin-top: 8px;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 28px;
	}

	li {
		position: relative;
	}

	h4 {
		margin: 12px 0 0;
		font-weight: 500;
		font-size: 23px;
		line-height: 1.1;
	}

	h4 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	h4 a:focus-visible {
		outline: none;
	}

	li:has(a:focus-visible) {
		outline: 2px solid var(--ink);
		outline-offset: 5px;
	}

	li p {
		margin-top: 3px;
		font-size: 17px;
		line-height: 1.3;
	}

	@media (max-width: 860px) {
		.row {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
		}

		.topic {
			display: flex;
			flex-wrap: wrap;
			align-items: baseline;
			gap: 0 14px;
		}

		.topic > a {
			margin: 0 0 0 auto;
		}
	}

	@media (max-width: 620px) {
		ul {
			grid-template-columns: minmax(0, 1fr);
			gap: 20px;
		}

		li {
			display: grid;
			grid-template-columns: 136px minmax(0, 1fr);
			align-items: start;
			gap: 16px;
		}

		h4 {
			margin: 0;
		}
	}
</style>
