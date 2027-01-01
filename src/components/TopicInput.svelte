<script lang="ts">
	import { useLibrary } from '#lib/library.svelte.ts';
	import { slugify } from '#lib/format.ts';

	let { topics, onchange, label = 'Topics' }: { topics: string[]; onchange: (topics: string[]) => void; label?: string } = $props();
	const library = useLibrary();
	const id = $props.id();

	let text = $state('');
	let open = $state(false);
	let active = $state(0);

	const chosen = $derived(new Set(topics.map(slugify)));
	// Every topic on the site or on this clip, with the number of published clips under it.
	const known = $derived(library.topics.map(({ name, slug, clips }) => ({ name, slug, count: clips.filter((clip) => !clip.draft).length })));
	const matches = $derived(known.filter(({ slug }) => slug.includes(slugify(text))));
	const fresh = $derived(slugify(text) && !known.some(({ slug }) => slug === slugify(text)) && !chosen.has(slugify(text)) ? text.trim() : '');
	const options = $derived([...matches, ...(fresh ? [{ name: fresh, slug: slugify(fresh), count: undefined }] : [])]);

	function toggle({ name, slug, count }: (typeof options)[number]) {
		if (chosen.has(slug)) onchange(topics.filter((topic) => slugify(topic) !== slug));
		else onchange([...topics, count === undefined ? name[0].toUpperCase() + name.slice(1) : name]);
		text = '';
		active = 0;
	}

	function move(step: number) {
		if (!open) open = true;
		else if (options.length > 0) active = (active + step + options.length) % options.length;
		document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: 'nearest' });
	}

	function key(event: KeyboardEvent) {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			move(event.key === 'ArrowDown' ? 1 : -1);
		} else if (event.key === 'Enter') {
			event.preventDefault();
			if (open && options[active]) toggle(options[active]);
			else open = true;
		} else if (event.key === 'Escape') {
			open = false;
		} else if (event.key === 'Backspace' && !text && topics.length > 0) {
			onchange(topics.slice(0, -1));
		}
	}
</script>

<div
	class="picker"
	onfocusout={(event) => {
		if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
			open = false;
			text = '';
		}
	}}
>
	<label class="label" for="{id}-input">{label}</label>
	<div class="box">
		{#each topics as topic (topic)}
			<span class="topic">{topic}<button type="button" aria-label="Remove {topic}" onclick={() => onchange(topics.filter((t) => t !== topic))}>×</button></span>
		{/each}
		<input
			id="{id}-input"
			role="combobox"
			aria-expanded={open}
			aria-controls="{id}-list"
			aria-activedescendant={open && options[active] ? `${id}-${active}` : undefined}
			aria-autocomplete="list"
			autocomplete="off"
			maxlength="60"
			bind:value={text}
			oninput={() => {
				open = true;
				active = 0;
			}}
			onfocus={() => (open = true)}
			onclick={() => (open = true)}
			onkeydown={key}
			placeholder="Search or add a topic"
		/>
	</div>
	<!-- The keys that work on the options are handled by the input, which keeps the focus. -->
	<ul id="{id}-list" role="listbox" aria-label={label} aria-multiselectable="true" tabindex="-1" hidden={!open} onpointerdown={(event) => event.preventDefault()}>
		{#each options as option, i (option.slug)}
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<li id="{id}-{i}" role="option" aria-selected={chosen.has(option.slug)} class={{ active: i === active }} onclick={() => toggle(option)}>
				<span class="tick" aria-hidden="true">{chosen.has(option.slug) ? '✓' : ''}</span>
				<span class="name">{option.count === undefined ? `Add “${option.name}”` : option.name}</span>
				{#if option.count !== undefined}<span class="count" title="{option.count} published {option.count === 1 ? 'clip' : 'clips'}">{option.count}</span>{/if}
			</li>
		{:else}
			<li class="none" role="presentation">No topics yet. Type to add one.</li>
		{/each}
	</ul>
</div>

<style>
	.picker {
		position: relative;
	}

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
		flex: 1 1 180px;
		min-width: 0;
		border: 0;
		padding: 3px 4px;
		background: none;
		outline: none;
	}

	ul {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		left: 0;
		z-index: 5;
		max-height: 260px;
		overflow-y: auto;
		border: 1px solid var(--line);
		border-radius: 3px;
		background: var(--paper) var(--paper-image);
		box-shadow: 0 6px 18px rgb(20 14 4 / 0.28);
	}

	li {
		display: flex;
		align-items: baseline;
		gap: 8px;
		padding: 7px 14px;
		cursor: pointer;
	}

	li:hover,
	li.active {
		background: var(--ruled);
	}

	.tick {
		width: 1em;
	}

	.name {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.count {
		color: var(--soft);
		font-variant-numeric: tabular-nums;
	}

	.none {
		color: var(--soft);
		cursor: default;
	}
</style>
