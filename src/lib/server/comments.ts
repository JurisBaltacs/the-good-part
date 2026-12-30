import { env } from 'cloudflare:workers';
import type { Comment, Reaction } from '#lib/types.ts';

interface CommentRow {
	id: string;
	parent: string | null;
	name: string;
	text: string;
	createdAt: number;
}

interface ReactionRow {
	comment: string;
	kind: Reaction;
	total: number;
	mine: number;
}

export async function loadComments(clip: string, visitor = ''): Promise<Comment[]> {
	const [comments, reactions] = await env.DB.batch<unknown>([
		env.DB.prepare('SELECT id, parent, name, text, created_at AS createdAt FROM comments WHERE clip = ? ORDER BY created_at, rowid').bind(clip),
		env.DB.prepare(
			`SELECT comment, kind, count(*) AS total, max(visitor = ?) AS mine
			FROM reactions JOIN comments ON comments.id = reactions.comment
			WHERE comments.clip = ? GROUP BY comment, kind`
		).bind(visitor, clip)
	]);
	const found = new Map((comments.results as CommentRow[]).map((row) => [row.id, blank(row)]));
	for (const { comment, kind, total, mine } of reactions.results as ReactionRow[]) {
		const entry = found.get(comment);
		if (!entry) continue;
		entry.reactions[kind] = total;
		if (mine) entry.mine.push(kind);
	}
	return [...found.values()];
}

function blank({ parent, ...row }: CommentRow): Comment {
	return { ...row, parent: parent ?? undefined, reactions: { agree: 0, disagree: 0, new: 0 }, mine: [] };
}

export async function addComment(clip: string, name: string, text: string, parent?: string): Promise<Comment | undefined> {
	const row = { id: crypto.randomUUID(), parent: parent ?? null, name, text, createdAt: Date.now() };
	const { meta } = await env.DB.prepare(
		`INSERT INTO comments (id, clip, parent, name, text, created_at)
		SELECT ?1, ?2, ?3, ?4, ?5, ?6
		WHERE EXISTS (SELECT 1 FROM clips WHERE slug = ?2)
			AND (?3 IS NULL OR EXISTS (SELECT 1 FROM comments WHERE id = ?3 AND clip = ?2 AND parent IS NULL))`
	)
		.bind(row.id, clip, row.parent, name, text, row.createdAt)
		.run();
	return meta.changes > 0 ? blank(row) : undefined;
}

export async function react(comment: string, kind: Reaction, on: boolean, visitor: string): Promise<void> {
	const change = on
		? env.DB.prepare('INSERT OR IGNORE INTO reactions (comment, kind, visitor) SELECT id, ?2, ?3 FROM comments WHERE id = ?1')
		: env.DB.prepare('DELETE FROM reactions WHERE comment = ?1 AND kind = ?2 AND visitor = ?3');
	await change.bind(comment, kind, visitor).run();
}

export async function deleteComment(id: string): Promise<boolean> {
	const { meta } = await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(id).run();
	return meta.changes > 0;
}

export async function latestComments(): Promise<(Omit<CommentRow, 'parent'> & { clip: string; answers: string | null })[]> {
	const { results } = await env.DB.prepare('SELECT id, clip, parent AS answers, name, text, created_at AS createdAt FROM comments ORDER BY created_at DESC LIMIT 50').all<
		Omit<CommentRow, 'parent'> & { clip: string; answers: string | null }
	>();
	return results;
}
