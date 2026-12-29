<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import { BUFFERING, ENDED, PAUSED, PLAYING, UNAVAILABLE_ERRORS, loadYouTube, watchUrl, type YouTubePlayer } from '#lib/youtube.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import PlayIcon from './PlayIcon.svelte';

	let {
		video,
		start,
		end,
		title,
		onunavailable,
		cover,
		children
	}: { video: string; start: number; end: number; title: string; onunavailable?: () => void; cover?: Snippet; children?: Snippet } = $props();

	const { t } = useLibrary();
	const AUTOPLAY_GRACE = 4000;
	const LONGEST_COVER = 12000;

	let holder: HTMLDivElement;
	let timers: number[] = [];
	let player: YouTubePlayer | undefined;
	let stopsAt = 0;
	let gone = false;
	let status = $state<'idle' | 'loading' | 'playing' | 'finished' | 'beyond' | 'failed'>('idle');
	const covering = $derived(status === 'idle' || status === 'loading' || status === 'failed');

	onDestroy(() => {
		gone = true;
		timers.forEach(clearTimeout);
		player?.destroy();
	});

	export async function play(from = start, until = end) {
		if (status === 'loading') return;
		stopsAt = until;
		if (player) {
			player.loadVideoById({ videoId: video, startSeconds: from, endSeconds: until });
			if (covering) {
				status = 'loading';
				revealEventually(player);
			} else status = 'playing';
			return;
		}
		status = 'loading';
		try {
			const YT = await loadYouTube();
			if (!gone) player = open(YT, from, until);
		} catch {
			status = 'failed';
		}
	}

	function reveal() {
		timers.forEach(clearTimeout);
		if (status === 'loading' || status === 'failed') status = 'playing';
	}

	function revealEventually(waiting: YouTubePlayer) {
		timers.forEach(clearTimeout);
		timers = [
			window.setTimeout(() => waiting.getPlayerState() !== BUFFERING && reveal(), AUTOPLAY_GRACE),
			window.setTimeout(reveal, LONGEST_COVER)
		];
	}

	function open(YT: Awaited<ReturnType<typeof loadYouTube>>, from: number, until: number): YouTubePlayer {
		const target = document.createElement('div');
		holder.appendChild(target);
		return new YT.Player(target, {
			width: '100%',
			height: '100%',
			videoId: video,
			playerVars: { start: Math.floor(from), end: Math.ceil(until), autoplay: 1, playsinline: 1, rel: 0 },
			events: {
				onReady: ({ target }) => {
					target.playVideo();
					revealEventually(target);
				},
				onAutoplayBlocked: reveal,
				onStateChange: ({ data, target }) => {
					const stoppedAtEnd = data === ENDED || (data === PAUSED && target.getCurrentTime() >= stopsAt - 0.5);
					if (stoppedAtEnd && status === 'playing') status = 'finished';
					if (data === PLAYING) reveal();
				},
				onError: ({ data }) => {
					timers.forEach(clearTimeout);
					if (UNAVAILABLE_ERRORS.includes(data) && onunavailable) onunavailable();
					else status = 'failed';
				}
			}
		});
	}

	function playHere(event: MouseEvent) {
		if (event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		play();
	}

	function keepListening() {
		player?.loadVideoById({ videoId: video, startSeconds: end });
		status = 'beyond';
	}
</script>

<div class="screen inked" data-part="picture" role="group" aria-label={t('player.label', { title })}>
	{#if cover}
		<a class={['cover', { covering }]} href={watchUrl(video, start)} aria-label={t('player.play')} onclick={playHere} inert={status !== 'idle' && status !== 'failed'}>
			{@render cover()}
			<span class="icon"><PlayIcon loading={status === 'loading'} /></span>
		</a>
	{/if}
	<div class="video" bind:this={holder}></div>
</div>
{@render children?.()}
<p class="status" aria-live="polite">
	{#if status === 'loading'}
		<span>{t('player.loading')}</span>
	{:else if status === 'finished'}
		<span class="ended">{t('player.ended')}</span>
		<button class="text-button" type="button" onclick={() => play()}>{t('player.again')}</button>
		<button class="text-button" type="button" onclick={keepListening}>{t('player.keepListening')}</button>
	{:else if status === 'beyond'}
		<span>{t('player.beyond')}</span>
		<button class="text-button" type="button" onclick={() => play()}>{t('player.back')}</button>
	{:else if status === 'failed'}
		<span>{t('player.failed')} <a href={watchUrl(video, start)} target="_blank" rel="noopener">{t('player.openYouTube')}</a></span>
	{/if}
</p>

<style>
	.screen {
		position: relative;
		aspect-ratio: 16 / 9;
		background: #12100c;
	}

	.cover,
	.cover > :global(.still),
	.video,
	.video :global(iframe) {
		border-radius: inherit;
	}

	.cover > :global(.still) {
		box-shadow: none;
	}

	.cover {
		display: block;
	}

	.covering {
		position: relative;
		z-index: 1;
	}

	.cover:focus-visible {
		outline-offset: 4px;
	}

	.icon {
		position: absolute;
		top: 50%;
		left: 50%;
		width: clamp(64px, 11.5%, 92px);
		translate: -50% -50%;
		filter: drop-shadow(0 2px 5px rgb(20 12 4 / 0.45));
		transition: scale 0.25s ease;
	}

	.cover:hover .icon {
		scale: 1.07;
	}

	.video :global(iframe) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}

	.status {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 20px;
		min-height: 42px;
		margin-top: 4px;
	}

	@media (max-width: 480px) {
		.ended {
			position: absolute;
			clip-path: inset(50%);
		}
	}
</style>
