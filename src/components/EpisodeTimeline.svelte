<script lang="ts">
	import { useLibrary } from '#lib/library.svelte.ts';
	import type { Clip, Episode } from '#lib/types.ts';
	import EpisodeRuler from './EpisodeRuler.svelte';

	// "room" is the height the whole timeline should fit, heading included.
	let { episode, clips, current, room }: { episode: Episode; clips: Clip[]; current?: string; room?: number } = $props();
	const HEADING = 60;
	const { t, href } = useLibrary();
</script>

<div class="timeline" data-timeline={episode.slug}>
	{#if current && clips.some(({ draft }) => !draft)}
		<a class="back" data-swap href={href(`/episodes/${episode.slug}`)}>
			<svg viewBox="0 0 32 32" aria-hidden="true">
				<circle class="disc" cx="16" cy="16" r="15" />
				<circle class="ring" cx="16" cy="16" r="12.6" />
				<path d="M18.6 9.8Q15.4 13.4 12.4 16Q15.4 18.6 18.6 22.2" />
			</svg>
			<span>{t('episode.back')}</span>
		</a>
	{:else}
		<p class="fig" data-swap>{t('episode.clips')}<span>{t('episode.marked')}</span></p>
	{/if}
	<EpisodeRuler {episode} {clips} {current} room={room === undefined ? undefined : Math.max(0, room - HEADING)} />
</div>

<style>
	.timeline {
		padding-top: 4px;
	}

	.fig {
		height: 48px;
		margin-bottom: 8px;
	}

	.back {
		display: grid;
		grid-template-columns: 32px minmax(0, 1fr);
		gap: 20px;
		align-items: center;
		width: fit-content;
		height: 48px;
		margin-bottom: 8px;
		font-size: 20px;
		line-height: 1.2;
		text-decoration: none;
	}

	.back span {
		text-wrap: balance;
	}

	.back:hover span {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	.back svg {
		width: 32px;
		height: 32px;
		fill: none;
		stroke: var(--on-red);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 2.6;
	}

	.back .disc {
		fill: var(--red);
		stroke: none;
	}

	.back .ring {
		stroke-width: 0.8;
	}
</style>
