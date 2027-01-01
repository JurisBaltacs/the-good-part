import type { Edition } from '#i18n/editions.ts';

export interface Podcast {
	slug: string;
	title: string;
	logo: string;
	language: 'English' | 'Latvian';
}

export interface Chapter {
	at: number;
	title: string;
}

export interface Episode {
	slug: string;
	podcast: Podcast;
	short: string;
	title: string;
	speaker: string;
	date: string;
	duration: number;
	youtube: string;
	spotify?: string;
	spotifyVideo?: boolean;
	chapters: Chapter[];
}

export interface Clip {
	slug: string;
	episode: Episode;
	title: string;
	subtitle: string;
	start: number;
	end: number;
	topics: string[];
	still?: string;
	removed: boolean;
	comments: number;
	draft?: boolean;
}

export interface Notes {
	description: string;
	points: string[];
}

export type ClipText = Pick<Clip, 'title' | 'subtitle'> & Notes;

export type EpisodeRecord = Omit<Episode, 'podcast'> & { podcast: string };
export type ClipRecord = Omit<Clip, 'episode'> & { episode: string };
export type Draft = Omit<ClipRecord, 'slug' | 'still' | 'removed' | 'comments' | 'draft'> & Notes & { latvian?: ClipText };

export interface Catalogue {
	edition: Edition;
	podcasts: Podcast[];
	episodes: EpisodeRecord[];
	clips: ClipRecord[];
	latvianTopics: Record<string, string>;
}

export const reactions = ['agree', 'disagree', 'new'] as const;
export type Reaction = (typeof reactions)[number];

export interface Comment {
	id: string;
	parent?: string;
	name: string;
	text: string;
	createdAt: number;
	reactions: Record<Reaction, number>;
	mine: Reaction[];
}
