<script lang="ts">
	import { useLibrary } from '#lib/library.svelte.ts';

	let { what, href, link }: { what: string; href: string; link: string } = $props();
	const library = useLibrary();
</script>

<div class="sheet">
	{#if library.ready}
		<h1 class="washed display">Not here</h1>
		<p class="sub">{what} <a {href}>{link}</a></p>
	{/if}
</div>

<style>
	div {
		padding-top: 24px;
		min-height: 50vh;
	}
</style>
