<script lang="ts">
	import { clock } from '#lib/format.ts';
	import { useLibrary } from '#lib/library.svelte.ts';
	import { HEIGHT, TOP, height, marksOf, momentsWithoutClip } from '#lib/ruler.ts';
	import type { Clip, Episode } from '#lib/types.ts';

	let { episode, clips, current }: { episode: Episode; clips: Clip[]; current?: string } = $props();

	const { t, href } = useLibrary();
	const REACH = 26;

	const step = $derived(episode.duration > 5400 ? 300 : 60);
	const ticks = $derived(Array.from({ length: Math.floor(episode.duration / step) + 1 }, (_, i) => i));
	const marks = $derived(marksOf(episode, clips));
	const moments = $derived(momentsWithoutClip(episode, marks, t('ruler.end')));
</script>

<div class="ruler">
	<svg viewBox="0 0 250 {HEIGHT + 32}" role="group" aria-label={t('ruler.label', { time: clock(episode.duration) })}>
		<defs>
			<linearGradient id="strip-{episode.slug}">
				<stop offset="0" stop-color="var(--strip-a)" />
				<stop offset=".35" stop-color="var(--strip-b)" />
				<stop offset="1" stop-color="var(--strip-c)" />
			</linearGradient>
		</defs>
		<rect class="strip" x="4" y={TOP} width="24" height={HEIGHT} rx="1.5" fill="url(#strip-{episode.slug})" />
		{#each ticks as tick (tick)}
			<path class="tick" d="M4 {height(episode, tick * step)}h{tick % 10 === 0 ? 10 : tick % 5 === 0 ? 7 : 4}" />
		{/each}
		<g class="moments">
			{#each moments as moment (moment.at)}
				<path class="lead" d="M29 {moment.y}L40 {moment.label}H46" />
				<text x="52" y={moment.label + 5}><tspan class="time">{clock(moment.at)}</tspan> {moment.title}</text>
			{/each}
		</g>
		{#each marks as mark (mark.clip.slug)}
			{#if mark.clip.slug === current}
				<rect class="mark" x="4" y={mark.top} width="24" height={mark.height} />
				<path class="lead strong" d="M29 {mark.middle}L46 {mark.label}" />
				<text class="clip" x="52" y={mark.label + 5}>{t('ruler.thisClip')}</text>
			{:else}
				{const reach = $derived(Math.max(mark.height, REACH))}
				<a href={href(`/clips/${mark.clip.slug}`)}>
					<rect class="reach" x="0" y={mark.middle - reach / 2} width="50" height={reach} />
					<rect class={['mark', { other: current }]} x="4" y={mark.top} width="24" height={mark.height} />
					<path class="lead strong" d="M29 {mark.middle}L46 {mark.label}" />
					<text class="clip link" x="52" y={mark.label + 5}>{mark.clip.title}</text>
				</a>
			{/if}
		{/each}
	</svg>
</div>

<style>
	.ruler {
		max-width: 290px;
	}

	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}

	text {
		font: 16.5px var(--serif);
		fill: var(--ink);
	}

	.time {
		fill: var(--detail);
	}

	.moments {
		opacity: 0;
		transition: opacity 0.45s ease;
	}

	.ruler:hover .moments,
	.ruler:has(:focus-visible) .moments {
		opacity: 1;
	}

	.clip {
		font-size: 19px;
		font-weight: 500;
	}

	.link {
		text-decoration: underline;
		text-decoration-color: var(--line);
		text-underline-offset: 3px;
	}

	a:hover .link {
		text-decoration-color: var(--ink);
	}

	.strip,
	.mark {
		stroke: var(--ink);
		stroke-width: 1;
	}

	.mark {
		fill: var(--red);
		transition: fill 0.2s ease;
	}

	.other {
		fill: color-mix(in srgb, var(--red) 42%, var(--strip-b));
	}

	a:hover .mark,
	a:focus-visible .mark {
		fill: var(--red);
	}

	a:hover .mark:not(.other) {
		fill: color-mix(in srgb, var(--red) 82%, var(--strip-a));
	}

	.reach {
		fill: transparent;
	}

	.tick {
		stroke: #4a4234;
		stroke-width: 0.8;
	}

	.lead {
		fill: none;
		stroke: var(--line);
	}

	.strong {
		stroke: var(--ink);
	}
</style>
