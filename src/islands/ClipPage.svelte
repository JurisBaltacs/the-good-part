<script lang="ts">
	import Plate from '#components/Plate.svelte';
	import { openLibrary } from '#lib/library.svelte.ts';
	import type { Catalogue, Comment, Notes } from '#lib/types.ts';

	interface Props {
		catalogue: Catalogue;
		slug: string;
		notes: Notes;
		comments: Comment[];
		owner: boolean;
		logo: boolean;
		removed: boolean;
	}

	let { catalogue, slug, ...rest }: Props = $props();
	const library = openLibrary(() => catalogue);
</script>

<Plate clip={library.clip(slug)!} {...rest} />
