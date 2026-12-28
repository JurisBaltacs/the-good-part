import { spawn } from 'node:child_process';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { episodes, exampleDraft, publishedClips } from '../../src/lib/content.ts';

const port = Number(process.env.PORT ?? 4181);
const origins = new Set([`http://localhost:${port}`, `http://127.0.0.1:${port}`]);
const root = fileURLToPath(new URL('../../', import.meta.url));
const frames = new URL('../../src/lib/frames/', import.meta.url);
const maxBytes = 5_000_000;

const shots = [...publishedClips, exampleDraft].map((clip) => ({
	name: clip.still ?? clip.slug,
	title: clip.title,
	start: clip.start,
	video: episodes.find((episode) => episode.slug === clip.episode).youtube
}));

async function body(request) {
	const parts = [];
	let size = 0;
	for await (const part of request) {
		size += part.length;
		if (size > maxBytes) throw new Error('The image is too large');
		parts.push(part);
	}
	return Buffer.concat(parts);
}

function run(command) {
	return new Promise((resolve, reject) => {
		const child = spawn(command, { cwd: root, shell: true });
		let output = '';
		child.stdout.on('data', (data) => (output += data));
		child.stderr.on('data', (data) => (output += data));
		child.on('error', reject);
		child.on('close', (code) => (code === 0 ? resolve(output) : reject(new Error(output.slice(-2000)))));
	});
}

async function captured() {
	const files = await readdir(frames);
	return shots.map((shot) => ({ ...shot, done: files.includes(`${shot.name}.jpg`) }));
}

async function answer(request) {
	const host = `http://${request.headers.host}`;
	if (!origins.has(host)) return [403, 'text/plain', 'Open this page through localhost'];
	const path = new URL(request.url, host).pathname;
	const shot = shots.find(({ name }) => path === `/frames/${name}.jpg`);

	if (request.method === 'GET') {
		if (path === '/') return [200, 'text/html; charset=utf-8', await readFile(new URL('page.html', import.meta.url))];
		if (path === '/shots.json') return [200, 'application/json', JSON.stringify(await captured())];
		if (shot) return [200, 'image/jpeg', await readFile(new URL(`${shot.name}.jpg`, frames))];
		return [404, 'text/plain', 'Not found'];
	}

	if (!origins.has(request.headers.origin)) return [403, 'text/plain', 'Not allowed'];
	if (request.method === 'PUT' && shot) {
		const image = await body(request);
		if (image[0] !== 0xff || image[1] !== 0xd8) return [400, 'text/plain', 'Not a JPEG image'];
		await writeFile(new URL(`${shot.name}.jpg`, frames), image);
		return [204, 'text/plain', ''];
	}
	if (request.method === 'POST' && path === '/publish') {
		await run(process.env.PUBLISH ?? 'pnpm build && systemctl --user restart the-good-part');
		return [204, 'text/plain', ''];
	}
	return [404, 'text/plain', 'Not found'];
}

createServer(async (request, response) => {
	const [status, type, content] = await answer(request).catch((error) => {
		console.error(error);
		return [error.code === 'ENOENT' ? 404 : 500, 'text/plain', error.message];
	});
	response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'referrer-policy': 'strict-origin-when-cross-origin' }).end(content);
}).listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}`));
