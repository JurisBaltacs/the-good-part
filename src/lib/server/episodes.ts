import { env } from 'cloudflare:workers';
import { slugify } from '#lib/format.ts';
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

export async function saveEpisode({ podcast, latvian, ...episode }: NewEpisode): Promise<{ slug: string; saved: boolean }> {
	const show = slugify(podcast.title);
	const known = await env.DB.prepare('SELECT slug FROM episodes WHERE youtube = ?').bind(episode.youtube).first<string>('slug');
	const slug = known ?? (await freeSlug('episodes', episode.short));
	const [, stored] = await env.DB.batch([
		env.DB.prepare(
			`INSERT INTO podcasts (slug, title, logo, language) VALUES (?1, ?2, ?3, ?4)
			ON CONFLICT (slug) DO UPDATE SET title = excluded.title, logo = coalesce(?5, logo), language = excluded.language
			WHERE NOT EXISTS (SELECT 1 FROM clips JOIN episodes ON episodes.slug = clips.episode WHERE episodes.podcast = ?1)`
		).bind(show, podcast.title, podcast.logo ?? STAND_IN_LOGO, podcast.language, podcast.logo ?? null),
		env.DB.prepare(
			`INSERT INTO episodes (slug, podcast, short, title, speaker, date, duration, youtube, chapters, latvian)
			VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
			ON CONFLICT (slug) DO UPDATE SET podcast = excluded.podcast, short = excluded.short, title = excluded.title, speaker = excluded.speaker,
				date = excluded.date, duration = excluded.duration, chapters = excluded.chapters, latvian = excluded.latvian
			WHERE NOT EXISTS (SELECT 1 FROM clips WHERE clips.episode = ?1)`
		).bind(slug, show, episode.short, episode.title, episode.speaker, episode.date, episode.duration, episode.youtube, JSON.stringify(episode.chapters), latvian ? JSON.stringify(latvian) : null)
	]);
	return { slug, saved: stored.meta.changes > 0 };
}
