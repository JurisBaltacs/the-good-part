import { defineMiddleware } from 'astro:middleware';
import { isOwner } from '#lib/server/visitors.ts';

const SECONDS_REUSABLE = 60;

export const onRequest = defineMiddleware(async ({ cookies, locals, request, url }, next) => {
	locals.owner = await isOwner(cookies);
	const response = await next();
	if (request.method === 'GET' && response.status === 200) {
		response.headers.set('cache-control', url.pathname === '/new' ? 'no-store' : `private, max-age=${SECONDS_REUSABLE}`);
		response.headers.append('vary', 'Cookie');
	}
	return response;
});
