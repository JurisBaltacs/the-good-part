import { defineMiddleware } from 'astro:middleware';
import { editionPath, needsEdition, splitEdition } from '#i18n/editions.ts';
import { isOwner } from '#lib/server/visitors.ts';

const SECONDS_REUSABLE = 60;

export const onRequest = defineMiddleware(async ({ cookies, locals, redirect, request, url }, next) => {
	const { edition, path } = splitEdition(url.pathname);
	if (edition && path === '/new') return redirect('/new');
	if (!edition && !locals.edition && needsEdition(path)) return redirect(editionPath('all', path) + url.search);
	locals.edition ??= edition ?? 'all';
	locals.owner = await isOwner(cookies);
	const response = await (edition ? next(path + url.search) : next());
	if (request.method === 'GET' && response.status === 200) {
		response.headers.set('cache-control', path === '/new' ? 'no-store' : `private, max-age=${SECONDS_REUSABLE}`);
		response.headers.append('vary', 'Cookie');
	}
	return response;
});
