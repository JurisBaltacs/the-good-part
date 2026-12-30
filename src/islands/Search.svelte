<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { editionPath, langOf, type Edition } from '#i18n/editions.ts';
	import { count, t } from '#i18n/ui.ts';
	import Still from '#components/Still.svelte';
	import { indexed, piecesOf, resultFor, search, wanted, type SearchableClip } from '#lib/search.ts';

	let { edition }: { edition: Edition } = $props();

	const SHOWN = 20;
	const RETRY_AFTER = 2000;
	const lang = $derived(langOf(edition));

	let root: HTMLDivElement;
	let input: HTMLInputElement;
	let query = $state('');
	let open = $state(false);
	let active = $state(0);
	let loading: Promise<void> | undefined;
	let failed = $state(false);
	let clips = $state.raw<ReturnType<typeof indexed>>();

	const words = $derived(wanted(query));
	const found = $derived(clips ? search(clips, words) : []);
	const results = $derived(found.slice(0, SHOWN).map((clip) => resultFor(clip, words)));
	const showing = $derived(open && words.length > 0 && (clips !== undefined || failed));
	const summary = $derived.by(() => {
		if (!clips) return t('problem.other', lang);
		if (found.length === 0) return t('search.none', lang, { query: query.trim() });
		const total = count(found.length, 'clip', lang);
		return found.length > SHOWN ? t('search.first', lang, { total, n: SHOWN }) : total;
	});

	async function fetchClips() {
		try {
			const response = await fetch(editionPath(edition, '/search.json'));
			if (!response.ok) throw new Error(String(response.status));
			clips = indexed((await response.json()) as SearchableClip[]);
			failed = false;
		} catch {
			failed = true;
			loading = undefined;
			if (open && words.length > 0) setTimeout(load, RETRY_AFTER);
		}
	}

	function load() {
		if (!clips) loading ??= fetchClips();
	}

	onMount(() => {
		if (query) open = true;
		if (document.prerendering) document.addEventListener('prerenderingchange', load, { once: true });
		else load();
	});

	function type() {
		load();
		open = true;
		active = 0;
	}

	function clear() {
		query = '';
		input.focus();
	}

	async function move(step: number) {
		active = (active + step + results.length) % results.length;
		await tick();
		root.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
	}

	function press(event: KeyboardEvent) {
		if (event.isComposing) return;
		if (event.key === 'Escape') {
			if (showing) open = false;
			else query = '';
			event.preventDefault();
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			if (!showing) open = true;
			else if (results.length > 0) move(event.key === 'ArrowDown' ? 1 : -1);
		} else if (event.key === 'Enter' && showing) {
			event.preventDefault();
			root.querySelector<HTMLAnchorElement>('[aria-selected="true"]')?.click();
		}
	}

	function closeOutside({ target }: Event) {
		if (!root.contains(target as Node)) open = false;
	}
</script>

<svelte:document onpointerdown={closeOutside} onfocusin={closeOutside} />
<svelte:window onpageshow={({ persisted }) => persisted && (open = false)} />

{#snippet marked(text: string)}{#each piecesOf(text, words) as piece}{#if piece.found}<mark>{piece.text}</mark>{:else}{piece.text}{/if}{/each}{/snippet}

<div class="search" role="search" bind:this={root}>
	<div class="bar">
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.4 3.2C14.6 3.1 17.5 6.2 17.5 10.3C17.5 14.4 14.5 17.4 10.4 17.4C6.3 17.4 3.3 14.4 3.3 10.3C3.3 6.2 6.2 3.3 10.4 3.2ZM15.6 15.7Q18.2 17.9 21 21" /></svg>
		<input
			type="text"
			role="combobox"
			inputmode="search"
			enterkeyhint="go"
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			placeholder={t('search.label', lang)}
			aria-label={t('search.label', lang)}
			aria-autocomplete="list"
			aria-expanded={showing}
			aria-controls="found"
			aria-activedescendant={showing && results.length > 0 ? `found-${active}` : undefined}
			bind:this={input}
			bind:value={query}
			oninput={type}
			onfocus={() => (open = true)}
			onkeydown={press}
		/>
		{#if query}
			<button type="button" aria-label={t('search.clear', lang)} onclick={clear}>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4Q12 11.4 20 20M20 4Q12 11.4 4 20" /></svg>
			</button>
		{/if}
	</div>
	<div class="panel" hidden={!showing}>
		<div class="results" id="found" role="listbox" aria-label={t('search.results', lang)}>
			{#each results as { clip, excerpt, foundInSource }, i (clip.slug)}
				<a id="found-{i}" role="option" tabindex="-1" aria-selected={i === active} data-clip={clip.slug} href={editionPath(edition, `/clips/${clip.slug}`)} onpointermove={() => (active = i)}>
					<span class="picture"><Still picture={clip.picture} decorative part="picture" /></span>
					<span class="words">
						<span class="title" data-part="title">{@render marked(clip.title)}</span>
						<span class="excerpt">{@render marked(excerpt)}</span>
						<span class="topics">
							{#if foundInSource}{@render marked(clip.source)}.{' '}{/if}{t('clip.topics', lang)}
							{#each clip.topics as topic, n (topic)}{n === 0 ? '' : n === clip.topics.length - 1 ? ` ${t('list.and', lang)} ` : ', '}{@render marked(topic)}{/each}
						</span>
					</span>
				</a>
			{/each}
		</div>
		<p class="foot"><span role="status">{showing ? summary : ''}</span>{#if results.length > 0}<span class="keys" aria-hidden="true">{t('search.keys', lang)}</span>{/if}</p>
	</div>
</div>

<style>
	.search {
		position: relative;
		flex: 0 1 400px;
		min-width: 0;
		margin: 0 auto 0 8px;
	}

	.bar {
		display: flex;
		align-items: center;
		height: 42px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: var(--card);
	}

	.bar:hover,
	.bar:focus-within {
		border-color: var(--ink);
	}

	svg {
		flex: none;
		width: 21px;
		height: 21px;
		margin-left: 12px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		pointer-events: none;
	}

	input {
		flex: 1;
		min-width: 0;
		height: 100%;
		margin-left: -33px;
		padding: 0 8px 0 43px;
		border: 0;
		border-radius: 0;
		outline: 0;
		background: none;
		font-size: 20px;
		appearance: none;
	}

	button {
		display: grid;
		flex: none;
		place-items: center;
		width: 42px;
		height: 100%;
		padding: 0;
		border: 0;
		background: none;
	}

	button svg {
		width: 17px;
		height: 17px;
		margin: 0;
	}

	button:focus-visible {
		outline-offset: -5px;
	}

	.panel {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		z-index: 5;
		width: 560px;
		border: 1px solid var(--line);
		border-radius: 3px;
		background: var(--paper) var(--paper-image);
		box-shadow: 0 10px 28px rgb(20 14 4 / 0.3);
		font-size: 18px;
		line-height: 1.35;
	}

	.results {
		max-height: calc(100dvh - 150px);
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	a {
		display: grid;
		grid-template-columns: 128px minmax(0, 1fr);
		gap: 0 16px;
		padding: 13px 16px;
		text-decoration: none;
	}

	a + a {
		border-top: 1px solid var(--line);
	}

	[aria-selected='true'] {
		background: var(--ruled);
	}

	.title {
		display: block;
		width: fit-content;
		font-size: 22px;
		font-weight: 500;
		line-height: 1.15;
	}

	.excerpt {
		display: -webkit-box;
		overflow: hidden;
		margin-top: 2px;
		color: var(--detail);
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}

	.topics {
		display: block;
		margin-top: 4px;
		font-size: 16px;
		color: var(--soft);
	}

	mark {
		color: inherit;
		background: none;
		box-shadow: inset 0 -0.13em 0 var(--red);
	}

	.foot {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 8px 16px;
		font-size: 16px;
		color: var(--soft);
		overflow-wrap: anywhere;
	}

	.results:not(:empty) + .foot {
		border-top: 1px solid var(--line);
	}

	.keys {
		flex: none;
	}

	@media (max-width: 860px) {
		.search {
			order: 2;
			grid-column: 1 / -1;
			margin: 0 0 10px;
		}

		.bar {
			height: 44px;
		}

		.panel {
			width: 100%;
			top: calc(100% + 4px);
		}

		.results {
			max-height: none;
		}

		a {
			grid-template-columns: minmax(0, 1fr);
		}

		.picture,
		.keys {
			display: none;
		}
	}

	@media (pointer: coarse) {
		.keys {
			display: none;
		}
	}
</style>
