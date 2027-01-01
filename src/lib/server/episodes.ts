import { env } from 'cloudflare:workers';
import { plainName, slugify } from '#lib/format.ts';
import { freeSlug } from '#lib/server/clips.ts';
import type { EpisodeRecord, Podcast } from '#lib/types.ts';

export type NewEpisode = Omit<EpisodeRecord, 'slug' | 'podcast'> & {
	podcast: Pick<Podcast, 'title' | 'language'> & { logo?: string };
	latvian?: { short: string; chapters: string[] };
};

const STAND_IN_LOGO = '/favicon.svg';

export async function episodeLength(slug: string): Promise<number | undefined> {
	return (await env.DB.prepare('SELECT duration FROM episodes WHERE slug = ?').bind(slug).first<number>('duration')) ?? undefined;
}

const daysApart = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / (24 * 60 * 60 * 1000);

export interface KnownEpisode {
	slug: string;
	podcast: string;
	title: string;
	speaker: string;
	date: string;
	youtube: string;
	spotify: string | null;
}

// Spotify and YouTube can differ in an episode's title, date and length, and a show can upload it twice.
// So a new video ID alone doesn't make it a new episode.
export async function lookalikes({ podcast, youtube, spotify, title, speaker, date }: NewEpisode): Promise<KnownEpisode[]> {
	const { results } = await env.DB.prepare(
		`SELECT episodes.slug, podcasts.title AS podcast, episodes.title, speaker, date, youtube, spotify
		FROM episodes JOIN podcasts ON podcasts.slug = episodes.podcast`
	).all<KnownEpisode>();
	if (results.some((known) => (youtube && known.youtube === youtube) || (spotify && known.spotify === spotify))) return [];
	return results.filter((known) => {
		const sameShow = plainName(known.podcast) === plainName(podcast.title);
		const apart = daysApart(known.date, date);
		return (sameShow && (slugify(known.title) === slugify(title) || apart <= 3)) || (slugify(known.speaker) === slugify(speaker) && apart <= 14);
	});
}

async function showSlug(title: string): Promise<string> {
	const { results } = await env.DB.prepare('SELECT slug, title FROM podcasts').all<Pick<Podcast, 'slug' | 'title'>>();
	return results.find((show) => plainName(show.title) === plainName(title))?.slug ?? slugify(title);
}

export async function saveEpisode({ podcast, latvian, ...episode }: NewEpisode): Promise<{ slug: string; saved: boolean }> {
	const show = await showSlug(podcast.title);
	const known = await env.DB.prepare("SELECT slug FROM episodes WHERE (youtube = ?1 AND youtube != '') OR spotify = ?2")
		.bind(episode.youtube, episode.spotify ?? null)
		.first<string>('slug');
	const slug = known ?? (await freeSlug('episodes', episode.short));
	const [, stored] = await env.DB.batch([
		env.DB.prepare(
			`INSERT INTO podcasts (slug, title, logo, language) VALUES (?1, ?2, ?3, ?4)
			ON CONFLICT (slug) DO UPDATE SET title = excluded.title, logo = coalesce(?5, logo), language = excluded.language
			WHERE NOT EXISTS (SELECT 1 FROM clips JOIN episodes ON episodes.slug = clips.episode WHERE episodes.podcast = ?1)`
		).bind(show, podcast.title, podcast.logo ?? STAND_IN_LOGO, podcast.language, podcast.logo ?? null),
		env.DB.prepare(
			`INSERT INTO episodes (slug, podcast, short, title, speaker, date, duration, youtube, chapters, latvian, spotify, spotify_video)
			VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
			ON CONFLICT (slug) DO UPDATE SET podcast = excluded.podcast, short = excluded.short, title = excluded.title, speaker = excluded.speaker,
				date = excluded.date, duration = excluded.duration, youtube = excluded.youtube, spotify = coalesce(excluded.spotify, spotify), spotify_video = excluded.spotify_video, chapters = excluded.chapters, latvian = excluded.latvian
			WHERE NOT EXISTS (SELECT 1 FROM clips WHERE clips.episode = ?1)`
		).bind(slug, show, episode.short, episode.title, episode.speaker, episode.date, episode.duration, episode.youtube, JSON.stringify(episode.chapters), latvian ? JSON.stringify(latvian) : null, episode.spotify ?? null, episode.spotifyVideo ? 1 : 0)
	]);
	// A podcast with published clips can't be rewritten, but one still showing the site's icon can be given its logo.
	if (podcast.logo) await env.DB.prepare('UPDATE podcasts SET logo = ?2 WHERE slug = ?1 AND logo = ?3').bind(show, podcast.logo, STAND_IN_LOGO).run();
	return { slug, saved: stored.meta.changes > 0 };
}
