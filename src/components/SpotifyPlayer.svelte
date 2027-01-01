<script lang="ts">
	import type { Snippet } from 'svelte';
	import { useLibrary } from '#lib/library.svelte.ts';

	let { episode, video = false, start, title, children }: { episode: string; video?: boolean; start: number; title: string; children?: Snippet } = $props();

	const { t } = useLibrary();
	// Only Spotify's "video" address plays a whole video episode to a visitor who isn't signed in.
	// Its audio player doesn't fit a phone, so audio episodes use the ordinary address. Both start at "t" and play on.
	const source = $derived(`https://open.spotify.com/embed/episode/${episode}${video ? '/video' : ''}?t=${Math.floor(start)}`);
</script>

<div class={['screen', video ? 'video inked' : 'audio']} data-part="picture">
	<iframe src={source} title={t('player.label', { title })} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
</div>
{@render children?.()}

<style>
	.screen {
		position: relative;
	}

	.video {
		aspect-ratio: 16 / 9;
		background: #12100c;
	}

	/* Tall enough that the "Follow" card Spotify shows during playback leaves the play button uncovered. */
	.audio {
		height: 232px;
	}

	iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		border-radius: 12px;
		/* Without this the dark theme paints white behind the player's rounded corners. */
		color-scheme: normal;
	}

	.video iframe {
		border-radius: inherit;
	}
</style>
