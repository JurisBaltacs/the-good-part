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
	podcast: string;
	short: string;
	title: string;
	speaker: string;
	date: string;
	duration: number;
	youtube: string;
	chapters: Chapter[];
}

export interface Clip {
	slug: string;
	plate: number;
	episode: string;
	title: string;
	subtitle: string;
	start: number;
	end: number;
	description: string;
	points: string[];
	topics: string[];
	still?: string;
	removed?: boolean;
}

export type Reaction = 'agree' | 'disagree' | 'new';

export interface Comment {
	id: string;
	clip: string;
	parent?: string;
	name: string;
	text: string;
	createdAt?: number;
	sample?: boolean;
	reactions: Record<Reaction, number>;
}
