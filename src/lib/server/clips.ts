import { env } from 'cloudflare:workers';
import { langOf, type Edition, type Lang } from '#i18n/editions.ts';
import { slugify } from '#lib/format.ts';
import type { Catalogue, Clip, ClipRecord, ClipText, Draft, EpisodeRecord, Notes, Podcast } from '#lib/types.ts';

type Localized<T> = T & { latvian: string | null };
type EpisodeRow = Localized<Omit<EpisodeRecord, 'chapters'> & { chapters: string }>;
type ClipRow = Localized<Omit<ClipRecord, 'topics' | 'still' | 'removed'> & { topics: string; still: string | null; removed: number }>;
type NotesRow = Localized<{ description: string; points: string }>;

const languageOf: Record<Exclude<Edition, 'all'>, Podcast['language']> = { lat: 'Latvian', eng: 'English' };

export async function loadCatalogue(edition: Edition): Promise<Catalogue> {
	const [podcasts, episodes, clips, topics] = await env.DB.batch<unknown>([
		env.DB.prepare('SELECT slug, title, logo, language FROM podcasts ORDER BY rowid'),
		env.DB.prepare('SELECT slug, podcast, short, title, speaker, date, duration, youtube, chapters, latvian FROM episodes ORDER BY date DESC'),
		env.DB.prepare(
			`SELECT slug, episode, title, subtitle, start_at AS start, end_at AS end, topics, still, removed, latvian,
				(SELECT count(*) FROM comments WHERE comments.clip = clips.slug) AS comments
			FROM clips ORDER BY id DESC`
		),
		env.DB.prepare('SELECT slug, name FROM latvian_topics')
	]);
	const lang = langOf(edition);
	const everything: Catalogue = {
		edition,
		podcasts: podcasts.results as Podcast[],
		episodes: (episodes.results as EpisodeRow[]).map((row) => episodeIn(lang, row)),
		clips: (clips.results as ClipRow[]).map((row) => clipIn(lang, row)),
		latvianTopics: Object.fromEntries((topics.results as { slug: string; name: string }[]).map(({ slug, name }) => [slug, name]))
	};
	return edition === 'all' ? everything : only(languageOf[edition], everything);
}

function only(language: Podcast['language'], catalogue: Catalogue): Catalogue {
	const podcasts = catalogue.podcasts.filter((podcast) => podcast.language === language);
	const episodes = catalogue.episodes.filter((episode) => podcasts.some(({ slug }) => slug === episode.podcast));
	const clips = catalogue.clips.filter((clip) => episodes.some(({ slug }) => slug === clip.episode));
	return { ...catalogue, podcasts, episodes, clips };
}

function episodeIn(lang: Lang, { latvian, ...row }: EpisodeRow): EpisodeRecord {
	const episode: EpisodeRecord = { ...row, chapters: JSON.parse(row.chapters) };
	if (lang === 'en' || !latvian) return episode;
	const text: { short: string; chapters: string[] } = JSON.parse(latvian);
	return { ...episode, short: text.short, chapters: episode.chapters.map(({ at, title }, i) => ({ at, title: text.chapters[i] ?? title })) };
}

function clipIn(lang: Lang, { latvian, ...row }: ClipRow): ClipRecord {
	const clip: ClipRecord = { ...row, topics: JSON.parse(row.topics), still: row.still ?? undefined, removed: row.removed === 1 };
	if (lang === 'en' || !latvian) return clip;
	const { title, subtitle }: ClipText = JSON.parse(latvian);
	return { ...clip, title, subtitle };
}

export async function editionsWithTopic(topic: string): Promise<Edition[]> {
	const { results } = await env.DB.prepare(
		`SELECT clips.topics, podcasts.language FROM clips
		JOIN episodes ON episodes.slug = clips.episode
		JOIN podcasts ON podcasts.slug = episodes.podcast`
	).all<{ topics: string; language: Podcast['language'] }>();
	const languages = results.filter((row) => (JSON.parse(row.topics) as string[]).some((name) => slugify(name) === topic)).map((row) => row.language);
	return [...new Set(languages.flatMap(editionsIn))];
}

export function editionsIn(language: Podcast['language']): Edition[] {
	return ['all', language === 'Latvian' ? 'lat' : 'eng'];
}

export async function loadNotes(slug: string, lang: Lang): Promise<Notes | undefined> {
	const row = await env.DB.prepare('SELECT description, points, latvian FROM clips WHERE slug = ?').bind(slug).first<NotesRow>();
	if (!row) return undefined;
	if (lang === 'en' || !row.latvian) return { description: row.description, points: JSON.parse(row.points) };
	const { description, points }: ClipText = JSON.parse(row.latvian);
	return { description, points };
}

export async function isLatvian(episode: string): Promise<boolean> {
	const row = await env.DB.prepare('SELECT language FROM podcasts JOIN episodes ON episodes.podcast = podcasts.slug WHERE episodes.slug = ?').bind(episode).first<Pick<Podcast, 'language'>>();
	return row?.language === 'Latvian';
}

export async function nameTopicInLatvian(slug: string, name: string): Promise<void> {
	await env.DB.prepare('INSERT INTO latvian_topics (slug, name) VALUES (?1, ?2) ON CONFLICT (slug) DO UPDATE SET name = ?2').bind(slug, name).run();
}

export async function publishClip(draft: Draft): Promise<Clip['slug']> {
	const base = slugify(draft.title) || 'clip';
	const { results } = await env.DB.prepare('SELECT slug FROM clips WHERE slug = ?1 OR slug GLOB ?1 || \'-*\'').bind(base).all<{ slug: string }>();
	const taken = new Set(results.map((row) => row.slug));
	let slug = base;
	for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
	await env.DB.prepare(
		`INSERT INTO clips (slug, episode, title, subtitle, start_at, end_at, description, points, topics, still, latvian)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	)
		.bind(slug, draft.episode, draft.title, draft.subtitle, draft.start, draft.end, draft.description, JSON.stringify(draft.points), JSON.stringify(draft.topics), draft.still ?? null, draft.latvian ? JSON.stringify(draft.latvian) : null)
		.run();
	return slug;
}

export async function setTopics(slug: string, topics: string[]): Promise<void> {
	await env.DB.prepare('UPDATE clips SET topics = ? WHERE slug = ?').bind(JSON.stringify(topics), slug).run();
}

export async function deleteClip(slug: string): Promise<void> {
	await env.DB.prepare('DELETE FROM clips WHERE slug = ?').bind(slug).run();
}
