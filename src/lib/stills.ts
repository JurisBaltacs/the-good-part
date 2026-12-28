import { episodeOf, podcastOf } from './content.ts';
import type { Clip } from './types.ts';

const captured = import.meta.glob<string>('./frames/*.jpg', { eager: true, query: '?url', import: 'default' });

const standIns: Record<string, string> = {
	'personal-first': 'wveNmPTVGBw/maxres3',
	'the-earning-muscle': 'wveNmPTVGBw/maxres2',
	'a-new-generation': 'wveNmPTVGBw/maxres1',
	'money-for-one-reason': 'ooOXBdtTw2g/maxres2',
	'six-weeks-out': 'oWYj4wkVgwE/maxres1',
	'no-complaints': 'oWYj4wkVgwE/maxres2',
	'dont-give-advice': 'oWYj4wkVgwE/maxres3',
	'ready-for-a-miracle': 'r6Gmgr-ytf0/maxres1',
	'forty-five-minutes': 'r6Gmgr-ytf0/maxres2',
	'a-thousand-words': 'uZavIzMMHas/maxres3'
};

export interface Picture {
	src: string;
	alt: string;
	logo: boolean;
}

export function logoOf(clip: Clip): Picture {
	const podcast = podcastOf(episodeOf(clip));
	return { src: podcast.logo, alt: `${podcast.title} logo`, logo: true };
}

export function pictureOf(clip: Clip): Picture {
	const name = clip.still ?? clip.slug;
	const frame = captured[`./frames/${name}.jpg`];
	const src = frame ?? (standIns[name] && `https://i.ytimg.com/vi/${standIns[name]}.jpg`);
	if (!src) return logoOf(clip);
	const episode = episodeOf(clip);
	return { src, alt: `Still from ${podcastOf(episode).title}, ${episode.short}`, logo: false };
}
