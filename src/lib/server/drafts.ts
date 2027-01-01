import { env } from 'cloudflare:workers';
import type { Lang } from '#i18n/editions.ts';
import { insertClip } from '#lib/server/clips.ts';
import type { ClipRecord, Draft, Notes } from '#lib/types.ts';

const LIFETIME = 24 * 60 * 60 * 1000;

interface DraftRow {
	id: string;
	episode: string;
	content: string;
}

export type SavedDraft = Draft & { id: string };

function draftOf({ id, episode, content }: DraftRow): SavedDraft {
	return { id, episode, ...JSON.parse(content) };
}

const expiry = () => Date.now() + LIFETIME;

async function deleteExpired(): Promise<void> {
	await env.DB.prepare('DELETE FROM drafts WHERE expires_at <= ?').bind(Date.now()).run();
}

export async function loadDrafts(): Promise<SavedDraft[]> {
	await deleteExpired();
	const { results } = await env.DB.prepare('SELECT id, episode, content FROM drafts ORDER BY rowid').all<DraftRow>();
	return results.map(draftOf);
}

async function loadDraft(id: string): Promise<SavedDraft | undefined> {
	await deleteExpired();
	const row = await env.DB.prepare('SELECT id, episode, content FROM drafts WHERE id = ?').bind(id).first<DraftRow>();
	return row ? draftOf(row) : undefined;
}

export async function addDraft({ episode, ...content }: Draft): Promise<string> {
	const id = crypto.randomUUID();
	await env.DB.prepare('INSERT INTO drafts (id, episode, content, expires_at) VALUES (?, ?, ?, ?)').bind(id, episode, JSON.stringify(content), expiry()).run();
	return id;
}

export async function replaceDraft(id: string, { episode, topics, ...content }: Omit<Draft, 'topics'> & { topics?: string[] }): Promise<boolean> {
	await deleteExpired();
	const { meta } = await env.DB.prepare(
		`UPDATE drafts SET episode = ?2, content = json_set(?3, '$.topics', json(coalesce(?4, json_extract(content, '$.topics')))), expires_at = ?5
		WHERE id = ?1`
	)
		.bind(id, episode, JSON.stringify(content), topics ? JSON.stringify(topics) : null, expiry())
		.run();
	return meta.changes > 0;
}

export async function setDraftTopics(id: string, topics: string[]): Promise<boolean> {
	await deleteExpired();
	const { meta } = await env.DB.prepare("UPDATE drafts SET content = json_set(content, '$.topics', json(?2)), expires_at = ?3 WHERE id = ?1").bind(id, JSON.stringify(topics), expiry()).run();
	return meta.changes > 0;
}

export async function setDraftDescription(id: string, lang: Lang, description: string): Promise<boolean> {
	await deleteExpired();
	const path = lang === 'lv' ? '$.latvian.description' : '$.description';
	const { meta } = await env.DB.prepare('UPDATE drafts SET content = json_set(content, ?2, ?3), expires_at = ?4 WHERE id = ?1').bind(id, path, description, expiry()).run();
	return meta.changes > 0;
}

export async function discardDraft(id: string): Promise<boolean> {
	const { meta } = await env.DB.prepare('DELETE FROM drafts WHERE id = ?').bind(id).run();
	return meta.changes > 0;
}

export async function publishDraft(id: string): Promise<string | undefined> {
	const draft = await loadDraft(id);
	if (!draft) return undefined;
	const { slug, statement } = await insertClip(draft, id);
	const [inserted] = await env.DB.batch([statement, env.DB.prepare('DELETE FROM drafts WHERE id = ?').bind(id)]);
	return inserted.meta.changes > 0 ? slug : undefined;
}

export async function loadPreview(id: string, lang: Lang): Promise<{ clip: ClipRecord; notes: Notes; translated: boolean } | undefined> {
	const draft = await loadDraft(id);
	if (!draft) return undefined;
	const { episode, start, end, topics, latvian, ...english } = draft;
	const { title, subtitle, description, points } = (lang === 'lv' && latvian) || english;
	return {
		clip: { slug: id, episode, title, subtitle, start, end, topics, removed: false, comments: 0, draft: true },
		notes: { description, points },
		translated: latvian !== undefined
	};
}
