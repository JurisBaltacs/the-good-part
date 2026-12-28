<script lang="ts">
	import { length } from '#lib/format.ts';
	import { episodeOf, podcastOf } from '#lib/content.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import { pictureOf } from '#lib/stills.ts';
	import type { Clip } from '#lib/types.ts';
	import ClipScale from './ClipScale.svelte';
	import Still from './Still.svelte';
	import TopicList from './TopicList.svelte';

	let { clip }: { clip: Clip } = $props();
	const library = useLibrary();
	const episode = $derived(episodeOf(clip));
	const podcast = $derived(podcastOf(episode));
	const comments = $derived(library.comments(clip.slug).length);
</script>

<li>
	<article>
		<div class="figure"><Still picture={pictureOf(clip)} decorative /></div>
		<p class="plate-no quiet">Plate {String(clip.plate).padStart(2, '0')}</p>
		<h3><a class="washed" href="/clips/{clip.slug}">{clip.title}</a></h3>
		<p class="who">{clip.subtitle}</p>
		<div class="foot">
			<ClipScale {episode} clips={[clip]} />
			<p class="meta">
				{podcast.title}, {length(clip.end - clip.start)}{#if comments > 0}, {comments}&nbsp;{comments === 1 ? 'comment' : 'comments'}{/if}
			</p>
			<p class="meta topics"><TopicList topics={clip.topics} /></p>
		</div>
	</article>
</li>

<style>
	li {
		border: solid var(--line);
		border-width: 1px 0 0 1px;
		margin: -1px 0 0 -1px;
	}

	article {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 20px clamp(18px, 2vw, 28px) 24px;
	}

	.plate-no {
		margin: 12px 0 4px;
	}

	h3 {
		font-size: 33px;
		line-height: 0.95;
		margin-top: 2px;
	}

	h3 a {
		text-decoration: none;
		background-size: 300px 130px;
	}

	h3 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	h3 a:focus-visible {
		outline: none;
	}

	article:has(h3 a:focus-visible) {
		outline: 2px solid var(--ink);
		outline-offset: -5px;
	}

	article:has(h3 a:hover) {
		background: radial-gradient(ellipse 75% 60% at 50% 32%, var(--glow), transparent);
	}

	.who {
		font-style: italic;
		font-size: 20px;
		line-height: 1.25;
		margin: 6px 0 18px;
	}

	.foot {
		margin-top: auto;
	}

	.meta {
		font-size: 17px;
		line-height: 1.35;
		color: var(--soft);
		margin-top: 8px;
	}

	.topics {
		position: relative;
		z-index: 1;
		width: fit-content;
		margin-top: 3px;
		font-style: italic;
	}

	@media (max-width: 620px) {
		article {
			display: grid;
			grid-template-columns: 136px minmax(0, 1fr);
			grid-template-rows: auto auto 1fr auto;
			column-gap: 16px;
			padding-inline: 0;
		}

		.figure {
			grid-area: 1 / 1 / span 3;
			padding-top: 4px;
		}

		.plate-no {
			margin: 0 0 2px;
		}

		h3 {
			font-size: 27px;
		}

		.who {
			margin-bottom: 14px;
			font-size: 19px;
		}

		.foot {
			grid-column: 1 / -1;
		}
	}
</style>
