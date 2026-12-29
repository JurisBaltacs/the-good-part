<script lang="ts">
	import { useLibrary } from '#lib/library.svelte.ts';
	import { slugify } from '#lib/format.ts';

	let { topics }: { topics: string[] } = $props();
	const { t, href, topicName } = useLibrary();
</script>

{#each topics as topic, i (topic)}{#if i > 0}{i === topics.length - 1 ? ` ${t('list.and')} ` : ', '}{/if}<a href={href(`/topics/${slugify(topic)}`)}>{topicName(topic)}</a>{/each}
