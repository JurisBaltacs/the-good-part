import type { APIRoute } from 'astro';
import { loadSearchableClips } from '#lib/server/clips.ts';

export const GET: APIRoute = async ({ locals }) => Response.json(await loadSearchableClips(locals.edition));
