import type { Picture } from './stills.ts';
import type { Clip, Notes } from './types.ts';

export type SearchableClip = Pick<Clip, 'slug' | 'title' | 'subtitle' | 'topics'> & Notes & { source: string; picture: Picture };

interface Word {
	key: string;
	whole: string;
	at: number;
}

interface Indexed {
	clip: SearchableClip;
	fields: Word[][];
}

export interface Piece {
	text: string;
	found: boolean;
}

export interface Result {
	clip: SearchableClip;
	excerpt: string;
	foundInSource: boolean;
}

const APOSTROPHES = /['’]/g;
const WORDS = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
const SENTENCE_END = /(?<=[.?!][”"]?)\s+/;
const UNFINISHED_WORD = 100;
const VISIBLE_AT_ONCE = 50;
const LEAD_IN = 24;
const TWO_LINES = 80;

const plain = (text: string) => Array.from(text, (letter) => letter.normalize('NFD')[0]).join('').toLowerCase();

function wordsIn(text: string): Word[] {
	return Array.from(text.matchAll(WORDS), ({ 0: word, index }) => ({
		key: plain(word.replace(APOSTROPHES, '')),
		whole: plain(word.split(/['’]/)[0]),
		at: index
	}));
}

export function indexed(clips: SearchableClip[]): Indexed[] {
	return clips.map((clip) => ({
		clip,
		fields: [clip.title, clip.topics.join(' '), clip.subtitle, clip.source, clip.description, clip.points.join(' ')].map(wordsIn)
	}));
}

export function wanted(query: string): string[] {
	return wordsIn(query).map(({ key }) => key);
}

function distance(fields: Word[][], word: string): number {
	let closest = Infinity;
	for (const [rank, words] of fields.entries()) {
		for (const { key, whole } of words) {
			if (key === word || whole === word) return Math.min(closest, rank);
			if (key.startsWith(word)) closest = Math.min(closest, rank + UNFINISHED_WORD);
		}
	}
	return closest;
}

const hitsIn = (text: string, query: string[]) => wordsIn(text).filter(({ key }) => query.some((word) => key.startsWith(word)));

function excerptOf({ description, points, subtitle }: SearchableClip, query: string[]): string {
	const sentences = description.split(SENTENCE_END);
	const passages = [...sentences.map((_, i) => (i > 0 ? '… ' : '') + sentences.slice(i).join(' ')), ...points, subtitle];
	const wordsFound = [...sentences, ...points, subtitle].map((passage) => new Set(hitsIn(passage, query).map(({ key }) => query.find((word) => key.startsWith(word)))).size);
	const best = wordsFound.indexOf(Math.max(...wordsFound));
	const passage = passages[best];
	const first = hitsIn(passage, query)[0];
	if (!first || first.at < VISIBLE_AT_ONCE) return passage;
	const from = passage.indexOf(' ', Math.min(first.at - LEAD_IN, passage.length - TWO_LINES));
	return `… ${passage.slice(Math.min(from + 1, first.at))}`;
}

export function search(clips: Indexed[], query: string[]): SearchableClip[] {
	if (query.length === 0) return [];
	return clips
		.map(({ clip, fields }) => ({ clip, distance: query.reduce((sum, word) => sum + distance(fields, word), 0) }))
		.filter((match) => match.distance < Infinity)
		.sort((a, b) => a.distance - b.distance)
		.map(({ clip }) => clip);
}

export function resultFor(clip: SearchableClip, query: string[]): Result {
	return { clip, excerpt: excerptOf(clip, query), foundInSource: hitsIn(clip.source, query).length > 0 };
}

export function piecesOf(text: string, query: string[]): Piece[] {
	const pieces: Piece[] = [];
	let done = 0;
	for (const { key, at } of hitsIn(text, query)) {
		const reach = Math.max(...query.filter((word) => key.startsWith(word)).map((word) => word.length));
		let end = at;
		for (let letters = 0; letters < reach; end++) if (!/['’]/.test(text[end])) letters++;
		pieces.push({ text: text.slice(done, at), found: false }, { text: text.slice(at, end), found: true });
		done = end;
	}
	return [...pieces, { text: text.slice(done), found: false }].filter((piece) => piece.text);
}
