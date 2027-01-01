import { env } from 'cloudflare:workers';
import { langOf, type Edition, type Lang } from '#i18n/editions.ts';
import { slugify } from '#lib/format.ts';
import { Library } from '#lib/library.svelte.ts';
import type { SearchableClip } from '#lib/search.ts';
import { pictureOf } from '#lib/stills.ts';
import type { Catalogue, Clip, ClipRecord, ClipText, Draft, EpisodeRecord, Notes, Podcast } from '#lib/types.ts';

type Localized<T> = T & { latvian: string | null };
type EpisodeRow = Localized<Omit<EpisodeRecord, 'chapters' | 'spotify' | 'spotifyVideo'> & { chapters: string; spotify: string | null; spotifyVideo: number }>;
type ClipRow = Localized<Omit<ClipRecord, 'topics' | 'still' | 'removed'> & { topics: string; still: string | null; removed: number }>;
type NotesRow = Localized<{ description: string; points: string }>;

const languageOf: Record<Exclude<Edition, 'all'>, Podcast['language']> = { lat: 'Latvian', eng: 'English' };

export async function loadCatalogue(edition: Edition, draft?: ClipRecord): Promise<Catalogue> {
	const { podcasts, episodes, clips: published, ...rest } = await loadEverything(edition);
	const clips = draft ? [draft, ...published] : published;
	const used = episodes.filter(({ slug }) => clips.some((clip) => clip.episode === slug));
	const catalogue = { ...rest, clips, episodes: used, podcasts: podcasts.filter(({ slug }) => used.some(({ podcast }) => podcast === slug)) };
	return edition === 'all' ? catalogue : only(languageOf[edition], catalogue);
}

export async function loadEverything(edition: Edition): Promise<Catalogue> {
	const [podcasts, episodes, clips, topics] = await env.DB.batch<unknown>([
		env.DB.prepare('SELECT slug, title, logo, language FROM podcasts ORDER BY rowid'),
		env.DB.prepare('SELECT slug, podcast, short, title, speaker, date, duration, youtube, spotify, spotify_video AS spotifyVideo, chapters, latvian FROM episodes ORDER BY date DESC'),
		env.DB.prepare(
			`SELECT slug, episode, title, subtitle, start_at AS start, end_at AS end, topics, still, removed, latvian,
				(SELECT count(*) FROM comments WHERE comments.clip = clips.slug) AS comments
			FROM clips ORDER BY id DESC`
		),
		env.DB.prepare('SELECT slug, name FROM latvian_topics')
	]);
	const lang = langOf(edition);
	return {
		edition,
		podcasts: podcasts.results as Podcast[],
		episodes: (episodes.results as EpisodeRow[]).map((row) => episodeIn(lang, row)),
		clips: (clips.results as ClipRow[]).map((row) => clipIn(lang, row)),
		latvianTopics: Object.fromEntries((topics.results as { slug: string; name: string }[]).map(({ slug, name }) => [slug, name]))
	};
}

function only(language: Podcast['language'], catalogue: Catalogue): Catalogue {
	const podcasts = catalogue.podcasts.filter((podcast) => podcast.language === language);
	const episodes = catalogue.episodes.filter((episode) => podcasts.some(({ slug }) => slug === episode.podcast));
	const clips = catalogue.clips.filter((clip) => episodes.some(({ slug }) => slug === clip.episode));
	return { ...catalogue, podcasts, episodes, clips };
}

function episodeIn(lang: Lang, { latvian, ...row }: EpisodeRow): EpisodeRecord {
	const episode: EpisodeRecord = { ...row, spotify: row.spotify ?? undefined, spotifyVideo: row.spotifyVideo === 1, chapters: JSON.parse(row.chapters) };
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
	return row ? notesIn(lang, row) : undefined;
}

function notesIn(lang: Lang, row: NotesRow): Notes {
	if (lang === 'en' || !row.latvian) return { description: row.description, points: JSON.parse(row.points) };
	const { description, points }: ClipText = JSON.parse(row.latvian);
	return { description, points };
}

export async function loadDescriptions(clips: Clip[], lang: Lang): Promise<Record<string, string>> {
	const notes = await Promise.all(clips.map(async ({ slug }) => [slug, (await loadNotes(slug, lang))?.description ?? '']));
	return Object.fromEntries(notes);
}

export async function loadSearchableClips(edition: Edition): Promise<SearchableClip[]> {
	const lang = langOf(edition);
	const [catalogue, { results }] = await Promise.all([loadCatalogue(edition), env.DB.prepare('SELECT slug, description, points, latvian FROM clips').all<NotesRow & { slug: string }>()]);
	const notes = new Map(results.map((row) => [row.slug, notesIn(lang, row)]));
	const library = new Library(catalogue);
	return library.clips.flatMap((clip) => {
		const written = notes.get(clip.slug);
		if (!written) return [];
		const { slug, title, subtitle, topics, episode } = clip;
		const source = [...new Set([episode.podcast.title, episode.speaker, episode.short])].join(', ');
		return { slug, title, subtitle, topics: topics.map(library.topicName), source, picture: pictureOf(clip, lang), ...written };
	});
}

export async function isLatvian(episode: string): Promise<boolean> {
	const row = await env.DB.prepare('SELECT language FROM podcasts JOIN episodes ON episodes.podcast = podcasts.slug WHERE episodes.slug = ?').bind(episode).first<Pick<Podcast, 'language'>>();
	return row?.language === 'Latvian';
}

export async function nameTopicInLatvian(slug: string, name: string): Promise<void> {
	await env.DB.prepare('INSERT INTO latvian_topics (slug, name) VALUES (?1, ?2) ON CONFLICT (slug) DO UPDATE SET name = ?2').bind(slug, name).run();
}

export async function freeSlug(table: 'clips' | 'episodes', name: string): Promise<string> {
	const base = slugify(name) || table.slice(0, -1);
	const { results } = await env.DB.prepare(`SELECT slug FROM ${table} WHERE slug = ?1 OR slug GLOB ?1 || '-*'`).bind(base).all<{ slug: string }>();
	const taken = new Set(results.map((row) => row.slug));
	let slug = base;
	for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
	return slug;
}

export async function insertClip(clip: Draft, draft: string): Promise<{ slug: Clip['slug']; statement: D1PreparedStatement }> {
	const slug = await freeSlug('clips', clip.title);
	const statement = env.DB.prepare(
		`INSERT INTO clips (slug, episode, title, subtitle, start_at, end_at, description, points, topics, latvian)
		SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10 WHERE EXISTS (SELECT 1 FROM drafts WHERE id = ?11)`
	).bind(slug, clip.episode, clip.title, clip.subtitle, clip.start, clip.end, clip.description, JSON.stringify(clip.points), JSON.stringify(clip.topics), clip.latvian ? JSON.stringify(clip.latvian) : null, draft);
	return { slug, statement };
}

export async function setTopics(slug: string, topics: string[]): Promise<boolean> {
	const { meta } = await env.DB.prepare('UPDATE clips SET topics = ? WHERE slug = ?').bind(JSON.stringify(topics), slug).run();
	return meta.changes > 0;
}

export async function deleteClip(slug: string): Promise<boolean> {
	const { meta } = await env.DB.prepare('DELETE FROM clips WHERE slug = ?').bind(slug).run();
	return meta.changes > 0;
}
