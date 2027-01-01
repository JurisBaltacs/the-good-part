import { t } from '#i18n/ui.ts';
import type { Lang } from '#i18n/editions.ts';
import type { Clip, Podcast } from './types.ts';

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
	// An audio episode has only its podcast's square cover, shown as it is rather than in a picture frame.
	square?: boolean;
}

export function logoOf(podcast: Podcast): Picture {
	return { src: podcast.logo, alt: `${podcast.title} logo`, logo: true };
}

export function pictureOf(clip: Clip, lang: Lang = 'en'): Picture {
	const name = clip.still ?? clip.slug;
	const frame = captured[`./frames/${name}.jpg`];
	const src = frame ?? (standIns[name] && `https://i.ytimg.com/vi/${standIns[name]}.jpg`);
	const { youtube, spotify, spotifyVideo, podcast } = clip.episode;
	if (!src && !youtube && spotify && !spotifyVideo) return { ...logoOf(podcast), square: true };
	if (!src) return logoOf(podcast);
	return { src, alt: t('clip.still', lang, { source: `${clip.episode.podcast.title}, ${clip.episode.short}` }), logo: false };
}
