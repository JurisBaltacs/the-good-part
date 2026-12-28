<script lang="ts">
	import type { Clip } from '#lib/types.ts';
	import ClipTile from './ClipTile.svelte';

	let { clips }: { clips: Clip[] } = $props();
</script>

<ul>
	{#each clips as clip (clip.slug)}
		<ClipTile {clip} />
	{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(290px, 100%), 1fr));
		overflow: hidden;
		border-bottom: 1px solid var(--line);
	}
</style>
