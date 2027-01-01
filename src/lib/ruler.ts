import type { Chapter, Clip, Episode } from './types.ts';

export const TOP = 14;
export const HEIGHT = 520;

const CLIP_GAP = 24;
const CHAPTER_GAP = 21;

export interface Mark {
	clip: Clip;
	top: number;
	height: number;
	middle: number;
	label: number;
}

export interface Moment extends Chapter {
	y: number;
	label: number;
}

export function height(episode: Episode, seconds: number, length = HEIGHT): number {
	return TOP + (seconds / episode.duration) * length;
}

function spread(wanted: number[], gap: number, from: number, to: number): number[] {
	const placed: number[] = [];
	for (const y of wanted) placed.push(Math.max(y, (placed.at(-1) ?? from - gap) + gap));
	for (let i = placed.length - 1; i >= 0; i--) placed[i] = Math.min(placed[i], (placed[i + 1] ?? to + gap) - gap);
	return placed;
}

export function marksOf(episode: Episode, clips: Clip[], length = HEIGHT): Mark[] {
	const marks = clips
		.map((clip) => {
			const top = height(episode, clip.start, length);
			const bottom = height(episode, clip.end, length);
			return { clip, top, height: Math.max(bottom - top, 5), middle: (top + bottom) / 2 };
		})
		.sort((a, b) => a.middle - b.middle);
	const labels = spread(marks.map((mark) => mark.middle), CLIP_GAP, TOP, TOP + length + 2);
	return marks.map((mark, i) => ({ ...mark, label: labels[i] }));
}

export function momentsWithoutClip(episode: Episode, marks: Mark[], end: string, length = HEIGHT): Moment[] {
	const moments = [...episode.chapters, { at: episode.duration, title: end }]
		.map((chapter) => ({ ...chapter, y: height(episode, chapter.at, length) }))
		.filter(({ y }, i, all) => !marks.some(({ middle }) => middle >= y && middle < (all[i + 1]?.y ?? Infinity)));

	return [...marks, undefined].flatMap((next, i) => {
		const from = i > 0 ? marks[i - 1].label + CHAPTER_GAP : TOP;
		const to = next ? next.label - CHAPTER_GAP : TOP + length + 2;
		const between = moments.filter(({ y }) => y >= (marks[i - 1]?.middle ?? 0) && y < (next?.middle ?? Infinity));
		const labels = spread(between.map(({ y }) => y), CHAPTER_GAP, from, to);
		return between.map((moment, j) => ({ ...moment, label: labels[j] })).filter(({ label }) => label >= from - 1);
	});
}
