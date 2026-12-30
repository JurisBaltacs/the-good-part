<script lang="ts">
	import { length } from '#lib/format.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import { pictureOf } from '#lib/stills.ts';
	import type { Clip } from '#lib/types.ts';
	import ClipScale from './ClipScale.svelte';
	import Still from './Still.svelte';

	let { clips, descriptions, fromManyEpisodes = false }: { clips: Clip[]; descriptions: Record<string, string>; fromManyEpisodes?: boolean } = $props();
	const { count, href, lang } = useLibrary();
</script>

<ul class={{ many: fromManyEpisodes }}>
	{#each clips as clip, i (clip.slug)}
		{const { episode } = $derived(clip)}
		<li data-clip={clip.slug}>
			<div class="picture"><Still picture={pictureOf(clip, lang)} decorative part="picture" eager={i < 2} /></div>
			<div class="name">
				<h2 data-part="title"><a href={href(`/clips/${clip.slug}`)}>{clip.title}</a></h2>
				<p class="who" data-part="subtitle">{clip.subtitle}</p>
			</div>
			<div class="about">
				<p class="description">{descriptions[clip.slug]}</p>
				{#if fromManyEpisodes}<div class="place"><ClipScale {episode} clips={[clip]} /></div>{/if}
				<p class="meta">
					{#if fromManyEpisodes}<a href={href(`/episodes/${episode.slug}`)}>{episode.short}</a>, {episode.podcast.title},{/if}
					{length(clip.end - clip.start)}{#if clip.comments > 0}, {count(clip.comments, 'comment')}{/if}
				</p>
			</div>
		</li>
	{/each}
</ul>

<style>
	li {
		position: relative;
		display: grid;
		grid-template: auto 1fr / 250px minmax(0, 1fr);
		column-gap: 24px;
		padding: 18px 0;
	}

	li + li {
		border-top: 1px solid var(--line);
	}

	li:hover h2 a {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	li:has(h2 a:focus-visible) {
		outline: 2px solid var(--ink);
	}

	.picture {
		grid-row: span 2;
	}

	h2 {
		font-size: 30px;
		line-height: 1.08;
	}

	h2 a {
		text-decoration: none;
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

	.many .description {
		max-width: 44em;
	}

	.place {
		margin-top: 14px;
	}

	.meta {
		margin-top: 6px;
		font-size: 17px;
		color: var(--soft);
	}

	.meta a {
		position: relative;
		z-index: 1;
	}

	@media (max-width: 620px) {
		li {
			grid-template-columns: clamp(90px, 32vw, 200px) minmax(0, 1fr);
			column-gap: 14px;
		}

		.picture {
			grid-row: 1;
			padding-top: 4px;
		}

		h2 {
			font-size: clamp(20px, 6.4vw, 30px);
		}

		.who {
			font-size: 19px;
		}

		.about {
			grid-column: span 2;
			margin-top: 12px;
		}

		.many .description {
			display: none;
		}

		.place {
			margin-top: 4px;
		}
	}
</style>
