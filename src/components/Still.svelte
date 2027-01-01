<script lang="ts">
	import type { Picture } from '#lib/stills.ts';

	let { picture, decorative = false, eager = false, part }: { picture: Picture; decorative?: boolean; eager?: boolean; part?: 'picture' } = $props();
</script>

<span class={['still inked', { logo: picture.logo, square: picture.square }]} data-part={part}>
	<img src={picture.src} alt={decorative ? '' : picture.alt} width="1280" height="720" loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'sync' : 'async'} />
</span>

<style>
	.still {
		position: relative;
		display: block;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		background: var(--strip-c);
	}

	.still::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 1px solid rgb(40 30 14 / 0.4);
		background: var(--paper-image);
		mix-blend-mode: var(--print-blend);
		opacity: var(--print-grain);
		pointer-events: none;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: var(--print);
	}

	.logo {
		background: var(--ruled);
	}

	.logo::after {
		content: none;
	}

	.logo img {
		object-fit: contain;
	}

	/* The space stays 16:9, so that text lines up with the other cards, but only the cover on its left is drawn. */
	.square {
		background: none;
		box-shadow: none;
	}

	.square img {
		width: auto;
		aspect-ratio: 1;
		border-radius: var(--corner, 4px);
	}
</style>
