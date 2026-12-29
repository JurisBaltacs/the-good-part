import { env } from 'cloudflare:workers';
import { slugify } from '#lib/format.ts';
import type { Catalogue, Clip, ClipRecord, Draft, EpisodeRecord, Notes, Podcast } from '#lib/types.ts';

type EpisodeRow = Omit<EpisodeRecord, 'chapters'> & { chapters: string };
type ClipRow = Omit<ClipRecord, 'topics' | 'still' | 'removed'> & { topics: string; still: string | null; removed: number };

export async function loadCatalogue(): Promise<Catalogue> {
	const [podcasts, episodes, clips] = await env.DB.batch<unknown>([
		env.DB.prepare('SELECT slug, title, logo, language FROM podcasts ORDER BY rowid'),
		env.DB.prepare('SELECT slug, podcast, short, title, speaker, date, duration, youtube, chapters FROM episodes ORDER BY date DESC'),
		env.DB.prepare(
			`SELECT slug, episode, title, subtitle, start_at AS start, end_at AS end, topics, still, removed,
				(SELECT count(*) FROM comments WHERE comments.clip = clips.slug) AS comments
			FROM clips ORDER BY id DESC`
		)
	]);
	return {
		podcasts: podcasts.results as Podcast[],
		episodes: (episodes.results as EpisodeRow[]).map((row) => ({ ...row, chapters: JSON.parse(row.chapters) })),
		clips: (clips.results as ClipRow[]).map((row) => ({ ...row, topics: JSON.parse(row.topics), still: row.still ?? undefined, removed: row.removed === 1 }))
	};
}

export async function loadNotes(slug: string): Promise<Notes | undefined> {
	const row = await env.DB.prepare('SELECT description, points FROM clips WHERE slug = ?').bind(slug).first<{ description: string; points: string }>();
	return row ? { description: row.description, points: JSON.parse(row.points) } : undefined;
}

export async function publishClip(draft: Draft): Promise<Clip['slug']> {
	const base = slugify(draft.title) || 'clip';
	const { results } = await env.DB.prepare('SELECT slug FROM clips WHERE slug = ?1 OR slug GLOB ?1 || \'-*\'').bind(base).all<{ slug: string }>();
	const taken = new Set(results.map((row) => row.slug));
	let slug = base;
	for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
	await env.DB.prepare(
		`INSERT INTO clips (slug, episode, title, subtitle, start_at, end_at, description, points, topics, still)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	)
		.bind(slug, draft.episode, draft.title, draft.subtitle, draft.start, draft.end, draft.description, JSON.stringify(draft.points), JSON.stringify(draft.topics), draft.still ?? null)
		.run();
	return slug;
}

export async function setTopics(slug: string, topics: string[]): Promise<void> {
	await env.DB.prepare('UPDATE clips SET topics = ? WHERE slug = ?').bind(JSON.stringify(topics), slug).run();
}

export async function deleteClip(slug: string): Promise<void> {
	await env.DB.prepare('DELETE FROM clips WHERE slug = ?').bind(slug).run();
}
