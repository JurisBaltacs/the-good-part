<script lang="ts">
	import ClipScale from '#components/ClipScale.svelte';
	import Still from '#components/Still.svelte';
	import { longDate } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import { pictureOf } from '#lib/stills.ts';
	import type { Catalogue } from '#lib/types.ts';

	let { catalogue }: { catalogue: Catalogue } = $props();
	const library = openLibrary(() => catalogue);
</script>

{#each library.podcasts as podcast (podcast.slug)}
	<section>
		<div class="show">
			<h2>{podcast.title}</h2>
			<p>In {podcast.language}</p>
		</div>
		<ul>
			{#each library.episodes.filter((episode) => episode.podcast.slug === podcast.slug) as episode (episode.slug)}
				{const clips = $derived(library.clipsFrom(episode.slug))}
				<li>
					{#if clips.length > 0}
						<a class="picture" href="/episodes/{episode.slug}" tabindex="-1" aria-hidden="true"><Still picture={pictureOf(clips[0])} decorative /></a>
					{/if}
					<div>
						<h3><a href="/episodes/{episode.slug}">{episode.short}</a></h3>
						<p class="full">{episode.title}. {longDate(episode.date)}</p>
						<ClipScale {episode} {clips} labelled />
						<p class="clips">
							{#each clips as clip (clip.slug)}<a href="/clips/{clip.slug}">{clip.title}</a>{/each}
						</p>
					</div>
				</li>
			{/each}
		</ul>
	</section>
{/each}

<style>
	section {
		display: grid;
		grid-template-columns: 230px minmax(0, 1fr);
		gap: 20px 54px;
		margin-top: 44px;
		padding-top: 34px;
		border-top: 1px solid var(--line);
	}

	.show h2 {
		font-size: 27px;
	}

	.show p {
		font-style: italic;
		color: var(--soft);
	}

	li {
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

	h3 a:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	.full {
		margin: 4px 0 18px;
		font-style: italic;
		line-height: 1.35;
		color: var(--soft);
	}

	.clips {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 26px;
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
