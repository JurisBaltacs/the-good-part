<script lang="ts">
	import Missing from '#components/Missing.svelte';
	import Plate from '#components/Plate.svelte';
	import { pageTitle } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';

	let { slug, logo, removed }: { slug: string; logo: boolean; removed: boolean } = $props();
	const library = openLibrary();
	const clip = $derived(library.clip(slug));

	$effect(() => {
		if (clip) document.title = pageTitle(clip.title);
	});
</script>

{#if clip}
	<Plate {clip} {logo} {removed} />
{:else}
	<Missing what="There’s no clip at this address." href="/" link="See all clips" />
{/if}
