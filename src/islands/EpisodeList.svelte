<script lang="ts">
	import { onMount } from 'svelte';
	import ClipScale from '#components/ClipScale.svelte';
	import Still from '#components/Still.svelte';
	import { longDate } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import { glideOnArrival } from '#lib/scroll.ts';
	import { pictureOf } from '#lib/stills.ts';
	import type { Catalogue } from '#lib/types.ts';

	let { catalogue }: { catalogue: Catalogue } = $props();
	const library = openLibrary(() => catalogue);
	const { t, href, lang } = library;

	onMount(() => {
		if (document.prerendering) document.addEventListener('prerenderingchange', glideOnArrival, { once: true });
		else glideOnArrival();
	});
</script>

{#each library.podcasts as podcast (podcast.slug)}
	<section id={podcast.slug}>
		<div class="show">
			<h2>{podcast.title}</h2>
			{#if library.edition === 'all'}<p class="language">{t('language.in', { language: t(`language.${podcast.language}`) })}</p>{/if}
		</div>
		<ul>
			{#each library.episodes.filter((episode) => episode.podcast.slug === podcast.slug) as episode (episode.slug)}
				{const clips = $derived(library.clipsFrom(episode.slug))}
				<li>
					{#if clips.length > 0}
						<div class="picture"><Still picture={pictureOf(clips[0], lang)} decorative /></div>
					{/if}
					<div>
						<h3><a href={href(`/episodes/${episode.slug}`)}>{episode.short}</a></h3>
						<p class="full">{episode.title}. {longDate(episode.date, lang)}</p>
						<ClipScale {episode} {clips} labelled />
						<p class="clips">
							{#each clips as clip (clip.slug)}<a href={href(`/clips/${clip.slug}`)}>{clip.title}</a>{/each}
						</p>
					</div>
				</li>
			{/each}
		</ul>
	</section>
{/each}

<style>
	.language::first-letter {
		text-transform: uppercase;
	}

	section {
		display: grid;
		grid-template-columns: 230px minmax(0, 1fr);
		gap: 20px 54px;
		margin-top: 44px;
		padding-top: 34px;
		border-top: 1px solid var(--line);
	}

	/* Leaves room below, so a podcast linked from the About page can scroll up to the top of the window. */
	section:global([data-sought]):last-of-type,
	section:global([data-sought]) ~ section:last-of-type {
		align-content: start;
		min-height: 100vh;
	}

	.show h2 {
		font-size: 27px;
	}

	.show p {
		color: var(--soft);
	}

	li {
		position: relative;
		display: grid;
		grid-template-columns: 250px minmax(0, 1fr);
		align-items: start;
		gap: 16px 32px;
	}

	.picture {
		margin-top: 6px;
	}

	li + li {
		margin-top: 38px;
	}

	h3 {
		font-size: 34px;
		line-height: 1.1;
	}

	h3 a {
		text-decoration: none;
	}

	h3 a::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}

	li:hover h3 a {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	h3 a:focus-visible {
		outline: none;
	}

	li:has(h3 a:focus-visible) {
		outline: 2px solid var(--ink);
		outline-offset: 5px;
	}

	.full {
		margin: 4px 0 18px;
		line-height: 1.35;
		color: var(--soft);
	}

	.clips {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 26px;
	}

	.clips a {
		position: relative;
		z-index: 1;
	}

	@media (max-width: 760px) {
		section {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 1000px) {
		li {
			grid-template-columns: 1fr;
		}

		.picture {
			max-width: 420px;
		}
	}
</style>
