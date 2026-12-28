<script lang="ts">
	import { clock } from '#lib/format.ts';
	import type { Clip, Episode } from '#lib/types.ts';

	let { episode, clips, labelled = false }: { episode: Episode; clips: Clip[]; labelled?: boolean } = $props();
	const share = $derived((seconds: number) => (seconds / episode.duration) * 100);
</script>

<div class={['scale', { labelled }]} aria-hidden="true">
	{#each clips as clip (clip.slug)}
		<i style:left="{share(clip.start)}%" style:width="{share(clip.end - clip.start)}%"></i>
	{/each}
	{#if labelled}
		<span>0:00</span><span class="end">{clock(episode.duration)}</span>
	{/if}
</div>

<style>
	.scale {
		position: relative;
		height: 11px;
		border: solid var(--line);
		border-width: 0 1px;
		background: linear-gradient(var(--line), var(--line)) center / 100% 1px no-repeat;
	}

	i {
		position: absolute;
		inset-block: 1px;
		min-width: 5px;
		background: var(--red);
	}

	.labelled {
		margin-bottom: 34px;
	}

	span {
		position: absolute;
		top: 14px;
		left: 0;
		font-style: italic;
		font-size: 15px;
		line-height: 1;
		color: var(--soft);
	}

	.end {
		left: auto;
		right: 0;
	}
</style>
