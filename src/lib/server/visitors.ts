import type { AstroCookies } from 'astro';
import { env } from 'cloudflare:workers';

const VISITOR = 'visitor';
const OWNER = 'owner';
const CHANGED = 'changed';
const DAY = 24 * 60 * 60;
const encoder = new TextEncoder();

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

function keyFrom(password: string): Promise<CryptoKey> {
	if (!password) throw new Error('OWNER_PASSWORD is not set');
	return crypto.subtle.importKey('raw', encoder.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function isOwner(cookies: AstroCookies): Promise<boolean> {
	const [expires, signature] = cookies.get(OWNER)?.value.split('.') ?? [];
	if (!signature || !(Number(expires) > Date.now())) return false;
	return crypto.subtle.verify('HMAC', await keyFrom(env.OWNER_PASSWORD), Uint8Array.from(signature.match(/../g) ?? [], (byte) => parseInt(byte, 16)), encoder.encode(expires));
}

export async function signIn(cookies: AstroCookies, url: URL, password: string): Promise<boolean> {
	const expires = String(Date.now() + 90 * DAY * 1000);
	const signed = await crypto.subtle.sign('HMAC', await keyFrom(env.OWNER_PASSWORD), encoder.encode(expires));
	if (!(await crypto.subtle.verify('HMAC', await keyFrom(password), signed, encoder.encode(expires)))) return false;
	const signature = [...new Uint8Array(signed)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
	cookies.set(OWNER, `${expires}.${signature}`, cookieFor(url, 90));
	return true;
}

export function signOut(cookies: AstroCookies) {
	cookies.delete(OWNER, { path: '/' });
}
