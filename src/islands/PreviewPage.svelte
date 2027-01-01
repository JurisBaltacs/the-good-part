<script lang="ts">
	import Plate from '#components/Plate.svelte';
	import PreviewBar from '#components/PreviewBar.svelte';
	import { openLibrary } from '#lib/library.svelte.ts';
	import type { Catalogue, Notes } from '#lib/types.ts';

	let { catalogue, slug, notes, translation }: { catalogue: Catalogue; slug: string; notes: Notes; translation?: string } = $props();
	const library = openLibrary(() => catalogue);
	const saved = $derived(library.clip(slug)!);
	let topics = $derived(saved.topics);
	const clip = $derived({ ...saved, topics });
	let description = $derived(notes.description);
</script>

<div class="sheet"><PreviewBar {clip} {translation} {description} ondescription={(written) => (description = written)} ontopics={(chosen) => (topics = chosen)} /></div>
<Plate {clip} notes={{ ...notes, description }} comments={[]} logo={false} removed={false} />
