<script lang="ts">
	import { onMount } from 'svelte';
	import type { Lang } from '#i18n/editions.ts';
	import { openLibrary, type Topic } from '#lib/library.svelte.ts';
	import type { Catalogue } from '#lib/types.ts';

	let { catalogue }: { catalogue: Catalogue } = $props();

	const ALPHABETS: Record<Lang, string[]> = { en: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], lv: [...'ABCČDEFGĢHIJKĶLĻMNŅOPRSŠTUVZŽ'] };
	const LONG_VOWELS: Record<string, string> = { Ā: 'A', Ē: 'E', Ī: 'I', Ū: 'U' };
	const TOPICS_FOR_LETTERS = 30;
	const NUMBERS = '0–9';

	const library = openLibrary(() => catalogue);
	const { t, count, href, lang } = library;
	const alphabet = ALPHABETS[lang];
	let wanted = $state('');

	const byLetter = $derived(library.topics.length >= TOPICS_FOR_LETTERS);
	const groups = $derived.by(() => {
		const found = new Map<string, Topic[]>();
		for (const topic of library.topics) {
			const first = topic.name[0].toUpperCase();
			const letter = [first, LONG_VOWELS[first], topic.slug[0].toUpperCase()].find((candidate) => alphabet.includes(candidate)) ?? NUMBERS;
			found.set(letter, [...(found.get(letter) ?? []), topic]);
		}
		return found;
	});
	const letters = $derived(groups.has(NUMBERS) ? [NUMBERS, ...alphabet] : alphabet);
	const chosen = $derived(groups.has(wanted) ? wanted : '');
	const shown = $derived([...groups].filter(([letter]) => !chosen || letter === chosen));

	onMount(() => {
		wanted = new URLSearchParams(location.search).get('letter')?.toUpperCase() ?? '';
	});

	function choose(event: MouseEvent & { currentTarget: HTMLAnchorElement }, letter: string) {
		if (event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		wanted = letter;
		history.replaceState(null, '', event.currentTarget.href);
	}
</script>

{#snippet entry(topic: Topic)}
	<li><a href={href(`/topics/${topic.slug}`)}>{topic.name}</a> <span class="count" aria-label={count(topic.clips.length, 'clip')}>{topic.clips.length}</span></li>
{/snippet}

<div class="index">
	{#if byLetter}
		<nav aria-label={t('topics.byLetter')}>
			<a class="all" href={href('/topics')} onclick={(event) => choose(event, '')} aria-current={chosen ? undefined : 'true'}>{t('topics.all')}</a>
			{#each letters as letter (letter)}
				{#if groups.has(letter)}
					<a href="{href('/topics')}?letter={encodeURIComponent(letter)}" onclick={(event) => choose(event, letter)} aria-current={chosen === letter ? 'true' : undefined}>{letter}</a>
				{:else}
					<span aria-hidden="true">{letter}</span>
				{/if}
			{/each}
		</nav>
		<div class={['topics', { one: chosen }]}>
			{#each shown as [letter, topics] (letter)}
				<section aria-label={t('topics.under', { letter })}>
					{#if !chosen}<h2>{letter}</h2>{/if}
					<ul>
						{#each topics as topic (topic.slug)}
							{@render entry(topic)}
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	{:else}
		<ul class="few">
			{#each library.topics as topic (topic.slug)}
				{@render entry(topic)}
			{/each}
		</ul>
	{/if}
</div>

<style>
	.index {
		margin-top: 40px;
		border: solid var(--line);
		border-width: 1px 0;
	}

	nav {
		display: flex;
		justify-content: space-between;
		padding: 12px 0;
		border-bottom: 1px solid var(--line);
		font-size: 25px;
		line-height: 1.3;
	}

	nav a,
	nav span {
		padding: 2px 4px;
		text-align: center;
	}

	nav .all {
		padding-left: 0;
	}

	nav a,
	li a {
		text-decoration: none;
	}

	nav a:hover,
	li a:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	nav span {
		opacity: 0.3;
	}

	[aria-current] {
		box-shadow: inset 0 -9px 0 -6px var(--red);
	}

	.topics {
		columns: 4 200px;
		column-gap: 36px;
		padding: 22px 0 6px;
	}

	section {
		break-inside: avoid-column;
		padding-bottom: 20px;
	}

	.one section {
		break-inside: auto;
	}

	h2 {
		margin-bottom: 2px;
		font-size: 25px;
		color: var(--soft);
	}

	li {
		padding: 3px 0;
		break-inside: avoid;
		font-size: 21px;
		line-height: 1.4;
		overflow-wrap: anywhere;
	}

	.count {
		margin-left: 4px;
		font-size: 17px;
		color: var(--soft);
	}

	.few {
		columns: 4 200px;
		column-gap: 36px;
		padding: 12px 0;
	}

	.few li {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		padding: 7px 0;
		font-size: 25px;
	}

	.few a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	@media (max-width: 620px) {
		.few {
			columns: 2;
			column-gap: 28px;
		}

		.few li {
			font-size: 22px;
		}
	}

	@media (max-width: 860px) {
		nav {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(40px, 1fr));
			gap: 2px 0;
		}

		nav a,
		nav span {
			padding: 5px 0;
		}
	}
</style>
