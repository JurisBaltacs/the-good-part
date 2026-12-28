<script lang="ts">
	import ClipScale from '#components/ClipScale.svelte';
	import { episodeOf, podcastOf } from '#lib/content.ts';
	import { length } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';

	const library = openLibrary();
	const newest = $derived(library.clips[0]);
	const episode = $derived(episodeOf(newest));
</script>

<div class="newest">
	<p class="fig">Newest clip<span>{podcastOf(episode).title}</span></p>
	<h2><a class="washed" href="/clips/{newest.slug}">{newest.title}</a></h2>
	<p class="who">{newest.subtitle}</p>
	<p class="description">{newest.description}</p>
	<ClipScale {episode} clips={[newest]} labelled />
	<a class="button" href="/clips/{newest.slug}">Open the clip, {length(newest.end - newest.start)}</a>
</div>

<style>
	.newest {
		margin-left: 26px;
		padding: 10px 0 6px 26px;
		border-left: 1px solid var(--line);
		display: flex;
		flex-direction: column;
		align-items: stretch;
	}

	h2 {
		margin-top: 26px;
		font-size: 40px;
		line-height: 0.93;
	}

	h2 a {
		text-decoration: none;
	}

	.who {
		margin: 8px 0 16px;
		font-style: italic;
		font-size: 21px;
		line-height: 1.25;
	}

	.description {
		max-width: 34em;
		margin-bottom: auto;
		padding-bottom: 24px;
		line-height: 1.42;
		text-wrap: pretty;
	}

	.button {
		align-self: start;
	}

	@media (max-width: 940px) {
		.newest {
			grid-column: 1 / -1;
			margin: 0;
			padding: 24px 0 0;
			border: solid var(--line);
			border-width: 1px 0 0;
		}

		h2 {
			margin-top: 14px;
		}
	}
</style>
