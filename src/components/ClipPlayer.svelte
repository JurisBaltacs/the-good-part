<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import { clock } from '#lib/format.ts';
	import { ENDED, PAUSED, PLAYING, UNAVAILABLE_ERRORS, loadYouTube, watchUrl, type YouTubePlayer } from '#lib/youtube.ts';

	let {
		video,
		start,
		end,
		title,
		onunavailable,
		children
	}: { video: string; start: number; end: number; title: string; onunavailable?: () => void; children?: Snippet } = $props();

	let holder: HTMLDivElement;
	let player: YouTubePlayer | undefined;
	let stopsAt = 0;
	let gone = false;
	let status = $state<'idle' | 'loading' | 'playing' | 'finished' | 'beyond' | 'failed'>('idle');

	onDestroy(() => {
		gone = true;
		player?.destroy();
	});

	export async function play(from = start, until = end) {
		if (status === 'loading') return;
		stopsAt = until;
		if (player) {
			player.loadVideoById({ videoId: video, startSeconds: from, endSeconds: until });
			status = 'playing';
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

	function open(YT: Awaited<ReturnType<typeof loadYouTube>>, from: number, until: number): YouTubePlayer {
		const target = document.createElement('div');
		holder.append(target);
		return new YT.Player(target, {
			width: '100%',
			height: '100%',
			videoId: video,
			playerVars: { start: Math.floor(from), end: Math.ceil(until), autoplay: 1, playsinline: 1, rel: 0 },
			events: {
				onReady: ({ target }) => {
					status = 'playing';
					target.playVideo();
				},
				onStateChange: ({ data, target }) => {
					const stoppedAtEnd = data === ENDED || (data === PAUSED && target.getCurrentTime() >= stopsAt - 0.5);
					if (stoppedAtEnd && status === 'playing') status = 'finished';
					if (data === PLAYING && status === 'failed') status = 'playing';
				},
				onError: ({ data }) => {
					if (UNAVAILABLE_ERRORS.includes(data) && onunavailable) onunavailable();
					else status = 'failed';
				}
			}
		});
	}

	function keepListening() {
		player?.loadVideoById({ videoId: video, startSeconds: end });
		status = 'beyond';
	}
</script>

<div class="screen" role="group" aria-label="Video player: {title}">
	{@render children?.()}
	<div class="video" bind:this={holder}></div>
</div>
<p class="status" aria-live="polite">
	{#if status === 'loading'}
		<span>Loading the clip.</span>
	{:else if status === 'playing'}
		<span>The clip runs from {clock(start)} to {clock(end)}.</span>
	{:else if status === 'finished'}
		<span>That’s the end of the clip.</span>
		<button class="text-button" type="button" onclick={() => play()}>Play it again</button>
		<button class="text-button" type="button" onclick={keepListening}>Keep listening</button>
	{:else if status === 'beyond'}
		<span>You’re now past the clip.</span>
		<button class="text-button" type="button" onclick={() => play()}>Back to the clip</button>
	{:else if status === 'failed'}
		<span>The player couldn’t load. <a href={watchUrl(video, start)} target="_blank" rel="noopener">Open this moment on YouTube</a></span>
	{/if}
</p>

<style>
	.screen {
		position: relative;
		aspect-ratio: 16 / 9;
		background: #12100c;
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
		min-height: 44px;
		margin-top: 6px;
		font-style: italic;
	}

	.status:empty {
		min-height: 0;
		margin: 0;
	}
</style>
