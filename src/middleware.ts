import { defineMiddleware } from 'astro:middleware';
import { editionPath, needsEdition, splitEdition } from '#i18n/editions.ts';

const SECONDS_REUSABLE = 60;
const isPrivate = (path: string) => path === '/connect' || path.startsWith('/preview/');

export const onRequest = defineMiddleware(async ({ locals, redirect, request, url }, next) => {
	const { edition, path } = splitEdition(url.pathname);
	if (!edition && !locals.edition && needsEdition(path)) return redirect(editionPath('all', path) + url.search);
	locals.edition ??= edition ?? 'all';
	const response = await (edition ? next(path + url.search) : next());
	if (isPrivate(path)) {
		response.headers.set('cache-control', 'no-store');
	} else if (request.method === 'GET' && response.status === 200) {
		response.headers.set('cache-control', `private, max-age=${SECONDS_REUSABLE}`);
		response.headers.append('vary', 'Cookie');
	}
	return response;
});
