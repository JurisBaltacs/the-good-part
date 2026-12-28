<script lang="ts">
	import { useLibrary } from '#lib/library.svelte.ts';
	import { slugify } from '#lib/format.ts';

	let { topics, onchange, label = 'Topics' }: { topics: string[]; onchange: (topics: string[]) => void; label?: string } = $props();
	const library = useLibrary();
	const id = $props.id();

	let text = $state('');
	const suggestions = $derived(library.topics.filter((topic) => !topics.some((t) => slugify(t) === topic.slug)));

	function add() {
		const names = text.split(',').map((name) => name.trim()).filter((name) => slugify(name));
		const next = [...topics];
		for (const name of names) {
			const slug = slugify(name);
			if (next.some((topic) => slugify(topic) === slug)) continue;
			next.push(library.topic(slug)?.name ?? name[0].toUpperCase() + name.slice(1));
		}
		text = '';
		if (next.length !== topics.length) onchange(next);
	}

	function key(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ',') {
			event.preventDefault();
			add();
		} else if (event.key === 'Backspace' && !text && topics.length > 0) {
			onchange(topics.slice(0, -1));
		}
	}
</script>

<div>
	<label class="label" for="{id}-input">{label}</label>
	<div class="box">
		{#each topics as topic (topic)}
			<span class="topic">{topic}<button type="button" aria-label="Remove {topic}" onclick={() => onchange(topics.filter((t) => t !== topic))}>×</button></span>
		{/each}
		<input id="{id}-input" list="{id}-list" bind:value={text} onkeydown={key} onblur={add} placeholder="Add a topic" />
		<datalist id="{id}-list">
			{#each suggestions as topic (topic.slug)}<option value={topic.name}></option>{/each}
		</datalist>
	</div>
</div>

<style>
	.box {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 8px;
		padding: 7px 10px;
		border: 1px solid var(--line);
		border-radius: 1px;
	}

	.box:focus-within {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	.topic {
		display: inline-flex;
		align-items: center;
		padding-left: 10px;
		border: 1px solid var(--line);
		border-radius: 2px;
		font-style: italic;
		line-height: 30px;
	}

	.topic button {
		width: 30px;
		height: 30px;
		padding: 0;
		border: 0;
		background: none;
		line-height: 1;
	}

	input {
		flex: 1 1 110px;
		min-width: 0;
		border: 0;
		padding: 3px 4px;
		background: none;
		outline: none;
	}
</style>
