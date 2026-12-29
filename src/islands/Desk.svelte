<script lang="ts">
	import { actions } from 'astro:actions';
	import { tick } from 'svelte';
	import ClipPlayer from '#components/ClipPlayer.svelte';
	import TopicInput from '#components/TopicInput.svelte';
	import { exampleDraft } from '#lib/example.ts';
	import { clock, length, slugify } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import { redrawPagesAhead } from '#lib/pages.ts';
	import type { Lang } from '#i18n/editions.ts';
	import type { Catalogue, ClipText, Draft } from '#lib/types.ts';

	let { catalogue }: { catalogue: Catalogue } = $props();
	const library = openLibrary(() => catalogue);

	const example =
		'https://www.youtube.com/watch?v=wveNmPTVGBw\nThe part about Latvia’s new generation of millionaires, about 19 minutes in. The interesting facts are about where the money came from, the €500,000 salary, and why people don’t like to talk about success.';

	let message = $state('');
	let sent = $state('');
	let draft = $state<Draft>();
	let checking = $state(false);
	let publishing = $state(false);
	let failure = $state('');
	let player = $state<ReturnType<typeof ClipPlayer>>();

	const latvianTopics = $derived([...new Set(library.clips.filter(({ episode }) => episode.podcast.language === 'Latvian').flatMap(({ topics }) => topics))].sort());

	function withoutBlanks(points: string[]): string[] {
		return points.filter((point) => point.trim());
	}

	const problem = $derived.by(() => {
		if (!draft) return '';
		const seconds = draft.end - draft.start;
		if (seconds < 180) return `The clip is ${length(Math.max(seconds, 0))}. Make it at least 3 minutes.`;
		if (seconds > 600) return `The clip is ${length(seconds)}. Keep it under 10 minutes.`;
		for (const text of [draft, draft.latvian]) {
			if (!text) continue;
			const where = text === draft ? '' : ' in Latvian';
			if (!text.title.trim()) return `Give the clip a title${where}.`;
			if (!text.description.trim()) return `Describe the clip${where}.`;
			if (withoutBlanks(text.points).length < 3) return `Add at least three points${where}.`;
		}
		if (draft.topics.length === 0) return 'Add at least one topic.';
		return '';
	});

	function send(event: SubmitEvent) {
		event.preventDefault();
		if (!message.trim()) return;
		sent = message.trim();
		message = '';
		draft ??= structuredClone(exampleDraft);
	}

	function nudge(edge: 'start' | 'end', by: number) {
		if (!draft) return;
		const limit = library.episode(draft.episode)!.duration;
		draft[edge] = Math.min(limit, Math.max(0, draft[edge] + by));
	}

	async function check(edge: 'start' | 'end') {
		if (!draft) return;
		const from = edge === 'start' ? draft.start : Math.max(draft.start, draft.end - 6);
		const to = edge === 'start' ? draft.start + 8 : draft.end;
		checking = true;
		await tick();
		player?.play(from, to);
	}

	async function publish() {
		if (!draft || problem || publishing) return;
		const clean = $state.snapshot(draft);
		publishing = true;
		failure = '';
		const { data, error } = await actions.publish({
			...clean,
			points: withoutBlanks(clean.points),
			latvian: clean.latvian && { ...clean.latvian, points: withoutBlanks(clean.latvian.points) }
		});
		if (data) return location.assign(`/clips/${data}`);
		publishing = false;
		failure = error?.message ?? '';
	}

	async function refile(clip: string, topics: string[]) {
		failure = '';
		if (topics.length === 0) {
			failure = 'A clip needs at least one topic.';
			return;
		}
		const { error } = await actions.setTopics({ clip, topics });
		if (error) {
			failure = error.message;
			return;
		}
		library.setTopics(clip, topics);
		redrawPagesAhead();
	}

	async function nameTopic(topic: string, name: string) {
		failure = '';
		if (!name.trim()) return;
		const { error } = await actions.nameTopic({ topic: slugify(topic), name });
		if (error) failure = error.message;
		else redrawPagesAhead();
	}

	async function leave() {
		await actions.signOut();
		location.assign('/');
	}

	function discard() {
		draft = undefined;
		sent = '';
		checking = false;
	}
</script>

{#snippet words(text: ClipText, lang: Lang)}
	<div><label class="label" for="title-{lang}">Title</label><input class="field title" id="title-{lang}" bind:value={text.title} maxlength="40" /></div>
	<div><label class="label" for="subtitle-{lang}">Subtitle</label><input class="field" id="subtitle-{lang}" bind:value={text.subtitle} maxlength="80" /></div>
	<div><label class="label" for="description-{lang}">Description, three sentences</label><textarea class="field" id="description-{lang}" rows="5" bind:value={text.description}></textarea></div>
	<fieldset>
		<legend class="label">Points from the episode, three to five</legend>
		{#each text.points as _, i (i)}
			<div class="point">
				<textarea class="field" rows="2" aria-label="Point {i + 1}" bind:value={text.points[i]}></textarea>
				<button class="text-button" type="button" aria-label="Remove point {i + 1}" onclick={() => text.points.splice(i, 1)}>Remove</button>
			</div>
		{/each}
		{#if text.points.length < 5}<button class="text-button" type="button" onclick={() => text.points.push('')}>Add a point</button>{/if}
	</fieldset>
{/snippet}

<div class="desk">
	<section class="chat" aria-label="Conversation">
		{#if sent}
			<div class="said"><p class="by">You</p><p class="text">{sent}</p></div>
			<div class="said">
				<p class="by">Agent</p>
				<p>No agent is connected yet, so whatever you write, you’ll get this prepared example. Everything in the draft can be edited, and publishing it puts it on the site for everyone.</p>
			</div>
		{:else}
			<p class="intro">Paste a link to the episode. Then describe the part you want, roughly when it comes up if you remember, and what the interesting facts are about.</p>
		{/if}
		<form onsubmit={send}>
			<label class="label" for="message">{sent ? 'Ask for a change' : 'Which part do you want to share?'}</label>
			<textarea class="field" id="message" rows={sent ? 3 : 7} bind:value={message} required></textarea>
			<div class="row">
				<button class="button" type="submit">Send</button>
				{#if !sent}<button class="text-button" type="button" onclick={() => (message = example)}>Fill in an example</button>{/if}
			</div>
		</form>
	</section>

	<section class="draft" aria-label="Draft">
		{#if draft}
			{const episode = $derived(library.episode(draft.episode)!)}
			<p class="fig">Draft<span>From {episode.title}, {episode.podcast.title}</span></p>
			<div class="times">
				{#each ['start', 'end'] as const as edge (edge)}
					<div>
						<p class="label">{edge === 'start' ? 'Starts at' : 'Ends at'}</p>
						<p class="time">{clock(draft[edge])}</p>
						<div class="nudges">
							{#each [-10, -1, 1, 10] as by (by)}
								<button type="button" aria-label="Move the {edge} {Math.abs(by)} seconds {by < 0 ? 'earlier' : 'later'}" onclick={() => nudge(edge, by)}>{by > 0 ? '+' : '−'}{Math.abs(by)}</button>
							{/each}
						</div>
						<button class="text-button" type="button" onclick={() => check(edge)}>{edge === 'start' ? 'Hear the start' : 'Hear the end'}</button>
					</div>
				{/each}
			</div>
			{#if checking}
				<ClipPlayer bind:this={player} video={episode.youtube} start={draft.start} end={draft.end} title={draft.title} />
			{/if}
			<div class="fields">
				{@render words(draft, 'en')}
				{#if draft.latvian}
					<p class="fig">In Latvian<span>Shown when a visitor picks LAT Content</span></p>
					{@render words(draft.latvian, 'lv')}
				{/if}
				<TopicInput topics={draft.topics} onchange={(topics) => (draft!.topics = topics)} />
			</div>
			<p class="problem" aria-live="polite">{problem || failure}</p>
			<div class="row">
				<button class="button strong" type="button" disabled={!!problem || publishing} onclick={publish}>Publish the clip</button>
				<button class="text-button" type="button" onclick={discard}>Discard the draft</button>
			</div>
		{:else}
			<p class="fig">Draft<span>It will appear here for you to check. Nothing is published until you say so.</span></p>
		{/if}
	</section>
</div>

<section class="existing">
	<h2>Topics on published clips</h2>
	<p>A new topic gets its own page as soon as a clip uses it. Changes are saved straight away.</p>
	{#if !draft}<p class="problem" role="alert">{failure}</p>{/if}
	<ul>
		{#each library.clips as clip (clip.slug)}
			<li><TopicInput label={clip.title} topics={clip.topics} onchange={(topics) => refile(clip.slug, topics)} /></li>
		{/each}
	</ul>
	<h2>Topic names in Latvian</h2>
	<p>Visitors who pick LAT Content see these names. A topic without one is shown in English.</p>
	<ul>
		{#each latvianTopics as topic (topic)}
			{const slug = $derived(slugify(topic))}
			<li>
				<label class="label" for="latvian-{slug}">{topic}</label>
				<input class="field" id="latvian-{slug}" value={library.latvianTopics[slug] ?? ''} maxlength="60" onchange={({ currentTarget }) => nameTopic(topic, currentTarget.value)} />
			</li>
		{/each}
	</ul>
	<p class="leave"><button class="text-button" type="button" onclick={leave}>Sign out</button></p>
</section>

<style>
	.desk {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		margin-top: 40px;
	}

	.chat {
		padding-right: 40px;
	}

	.draft {
		padding-left: 40px;
		border-left: 1px solid var(--line);
	}

	.intro {
		margin-bottom: 22px;
	}

	.said {
		margin-bottom: 20px;
	}

	.by {
		color: var(--soft);
	}

	.text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 24px;
		margin-top: 14px;
	}

	.times {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 24px;
		margin: 24px 0;
	}

	.times .label {
		margin: 0;
	}

	.time {
		font-size: 44px;
		line-height: 1.1;
		font-variant-numeric: tabular-nums lining-nums;
	}

	.nudges {
		display: flex;
		gap: 6px;
		margin: 8px 0 4px;
	}

	.nudges button {
		min-width: 44px;
		height: 38px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: none;
	}

	.nudges button:hover {
		border-color: var(--ink);
	}

	.fields {
		display: grid;
		gap: 20px;
	}

	.title {
		font-size: 26px;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}

	.point {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 14px;
		margin-bottom: 10px;
	}

	.problem {
		min-height: 1.5em;
		margin-top: 18px;
	}

	.strong {
		background: var(--ink);
		color: var(--paper);
	}

	.strong:hover:not(:disabled) {
		background: color-mix(in srgb, var(--ink) 85%, var(--paper));
	}

	.existing {
		margin-top: 70px;
		padding-top: 34px;
		border-top: 1px solid var(--line);
	}

	.leave {
		margin-top: 34px;
	}

	.existing ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr));
		gap: 24px 32px;
		margin-top: 22px;
	}

	@media (max-width: 860px) {
		.desk {
			grid-template-columns: 1fr;
		}

		.chat {
			padding: 0 0 32px;
		}

		.draft {
			padding: 28px 0 0;
			border: solid var(--line);
			border-width: 1px 0 0;
		}
	}
</style>
