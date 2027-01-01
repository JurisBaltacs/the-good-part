<script lang="ts">
	import type { Snippet } from 'svelte';
	import { useLibrary } from '#lib/library.svelte.ts';

	let { episode, start, title, children }: { episode: string; start: number; title: string; children?: Snippet } = $props();

	const { t } = useLibrary();
	// Only Spotify's video address plays a whole episode to a visitor who isn't signed in. It starts at "t" and plays on.
	const source = $derived(`https://open.spotify.com/embed/episode/${episode}/video?t=${Math.floor(start)}`);
</script>

<div class="screen inked" data-part="picture">
	<iframe src={source} title={t('player.label', { title })} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
</div>
{@render children?.()}

<style>
	.screen {
		position: relative;
		aspect-ratio: 16 / 9;
		background: #12100c;
	}

	iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		border-radius: inherit;
		/* Without this the dark theme paints white behind the player's rounded corners. */
		color-scheme: normal;
	}
</style>
