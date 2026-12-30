import type { AstroCookies } from 'astro';

const VISITOR = 'visitor';
const CHANGED = 'changed';
const DAY = 24 * 60 * 60;

function cookieFor(url: URL, days: number) {
	return { path: '/', httpOnly: true, sameSite: 'lax', secure: url.protocol === 'https:', maxAge: days * DAY } as const;
}

export function visitorOf(cookies: AstroCookies): string | undefined {
	return cookies.get(VISITOR)?.value;
}

export function rememberVisitor(cookies: AstroCookies, url: URL): string {
	const visitor = visitorOf(cookies) ?? crypto.randomUUID();
	cookies.set(VISITOR, visitor, cookieFor(url, 365));
	return visitor;
}

export function forgetCachedPages(cookies: AstroCookies, url: URL) {
	cookies.set(CHANGED, Date.now().toString(36), cookieFor(url, 1));
}
