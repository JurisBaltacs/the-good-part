<script lang="ts">
	import { slugify } from '#lib/format.ts';

	let { topics }: { topics: string[] } = $props();
</script>

{#each topics as topic, i (topic)}{#if i > 0}{i === topics.length - 1 ? ' and ' : ', '}{/if}<a href="/topics/{slugify(topic)}">{topic}</a>{/each}
