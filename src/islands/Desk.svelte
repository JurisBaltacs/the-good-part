<script lang="ts">
	import { tick } from 'svelte';
	import ClipPlayer from '#components/ClipPlayer.svelte';
	import TopicInput from '#components/TopicInput.svelte';
	import { episodeOf, exampleDraft, podcastOf } from '#lib/content.ts';
	import { clock, length } from '#lib/format.ts';
	import { openLibrary } from '#lib/library.svelte.ts';
	import type { Clip } from '#lib/types.ts';

	const library = openLibrary();

	const example =
		'https://www.youtube.com/watch?v=wveNmPTVGBw\nThe part about Latvia’s new generation of millionaires, about 19 minutes in. The interesting facts are about where the money came from, the €500,000 salary, and why people don’t like to talk about success.';

	let message = $state('');
	let sent = $state('');
	let draft = $state<Clip>();
	let checking = $state(false);
	let player = $state<ReturnType<typeof ClipPlayer>>();

	const problem = $derived.by(() => {
		if (!draft) return '';
		const seconds = draft.end - draft.start;
		if (!draft.title.trim()) return 'Give the clip a title.';
		if (seconds < 180) return `The clip is ${length(Math.max(seconds, 0))}. Make it at least 3 minutes.`;
		if (seconds > 600) return `The clip is ${length(seconds)}. Keep it under 10 minutes.`;
		if (draft.points.filter((p) => p.trim()).length < 3) return 'Add at least three points.';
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
		const limit = episodeOf(draft).duration;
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

	function publish() {
		if (!draft || problem) return;
		const clean = $state.snapshot(draft);
		const clip = library.publish({ ...clean, points: clean.points.filter((p) => p.trim()) });
		location.assign(`/clips/${clip.slug}`);
	}

	function discard() {
		draft = undefined;
		sent = '';
		checking = false;
	}
</script>

<div class="desk">
	<section class="chat" aria-label="Conversation">
		{#if sent}
			<div class="said"><p class="by">You</p><p class="text">{sent}</p></div>
			<div class="said">
				<p class="by">Agent</p>
				<p>No agent is connected yet, so whatever you write, you’ll get this prepared example. Everything in the draft can be edited, and publishing it works in this browser.</p>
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
			{const episode = $derived(episodeOf(draft))}
			<p class="fig">Draft<span>From {episode.title}, {podcastOf(episode).title}</span></p>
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
				<div class="preview"><ClipPlayer bind:this={player} video={episode.youtube} start={draft.start} end={draft.end} title={draft.title} /></div>
			{/if}
			<div class="fields">
				<div><label class="label" for="title">Title</label><input class="field title" id="title" bind:value={draft.title} maxlength="40" /></div>
				<div><label class="label" for="subtitle">Subtitle</label><input class="field" id="subtitle" bind:value={draft.subtitle} maxlength="80" /></div>
				<div><label class="label" for="description">Description, three sentences</label><textarea class="field" id="description" rows="5" bind:value={draft.description}></textarea></div>
				<fieldset>
					<legend class="label">Points from the episode, three to five</legend>
					{#each draft.points as _, i (i)}
						<div class="point">
							<textarea class="field" rows="2" aria-label="Point {i + 1}" bind:value={draft.points[i]}></textarea>
							<button class="text-button" type="button" aria-label="Remove point {i + 1}" onclick={() => draft!.points.splice(i, 1)}>Remove</button>
						</div>
					{/each}
					{#if draft.points.length < 5}<button class="text-button" type="button" onclick={() => draft!.points.push('')}>Add a point</button>{/if}
				</fieldset>
				<TopicInput topics={draft.topics} onchange={(topics) => (draft!.topics = topics)} />
			</div>
			<p class="problem" aria-live="polite">{problem}</p>
			<div class="row">
				<button class="button strong" type="button" disabled={!!problem} onclick={publish}>Publish the clip</button>
				<button class="text-button" type="button" onclick={discard}>Discard the draft</button>
			</div>
		{:else}
			<p class="fig">Draft<span>It will appear here for you to check. Nothing is published until you say so.</span></p>
		{/if}
	</section>
</div>

<section class="existing">
	<h2>Topics on published clips</h2>
	<p>A new topic gets its own page as soon as a clip uses it.</p>
	<ul>
		{#each library.clips as clip (clip.slug)}
			<li><TopicInput label={clip.title} topics={clip.topics} onchange={(topics) => library.setTopics(clip.slug, topics)} /></li>
		{/each}
	</ul>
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
		font-style: italic;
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

	.preview {
		margin-bottom: 20px;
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
		font-style: italic;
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
