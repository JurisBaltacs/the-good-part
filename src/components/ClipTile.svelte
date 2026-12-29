<script lang="ts">
	import { useLibrary } from '#lib/library.svelte.ts';
	import { length } from '#lib/format.ts';
	import { pictureOf } from '#lib/stills.ts';
	import type { Clip } from '#lib/types.ts';
	import ClipScale from './ClipScale.svelte';
	import Still from './Still.svelte';
	import TopicList from './TopicList.svelte';

	let { clip }: { clip: Clip } = $props();
	const { count, href, lang } = useLibrary();
</script>

<li>
	<article data-clip={clip.slug}>
		<div class="figure"><Still picture={pictureOf(clip, lang)} decorative part="picture" /></div>
		<h3 data-part="title"><a class="washed" href={href(`/clips/${clip.slug}`)}>{clip.title}</a></h3>
		<p class="who" data-part="subtitle">{clip.subtitle}</p>
		<div class="foot">
			<ClipScale episode={clip.episode} clips={[clip]} />
			<p class="meta">
				{clip.episode.podcast.title}, {length(clip.end - clip.start)}{#if clip.comments > 0}, {count(clip.comments, 'comment')}{/if}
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

	h3 {
		font-size: 33px;
		line-height: 0.95;
		margin-top: 14px;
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

	article:hover h3 a {
		text-decoration: underline;
		text-decoration-color: var(--ink);
		text-decoration-thickness: 1px;
	}

	.who {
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

		h3 {
			margin-top: 0;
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
