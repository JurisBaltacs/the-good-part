import { env } from 'cloudflare:workers';

const CONNECTED = 'connected app';
const encoder = new TextEncoder();

function keyFrom(password: string): Promise<CryptoKey> {
	if (!password) throw new Error('OWNER_PASSWORD is not set');
	return crypto.subtle.importKey('raw', encoder.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function proofFrom(password: string): Promise<string | undefined> {
	if (!password) return undefined;
	const signed = await crypto.subtle.sign('HMAC', await keyFrom(password), encoder.encode(CONNECTED));
	const proof = [...new Uint8Array(signed)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
	return (await provesOwner(proof)) ? proof : undefined;
}

export async function provesOwner(proof: string): Promise<boolean> {
	return crypto.subtle.verify('HMAC', await keyFrom(env.OWNER_PASSWORD), Uint8Array.from(proof.match(/../g) ?? [], (byte) => parseInt(byte, 16)), encoder.encode(CONNECTED));
}
