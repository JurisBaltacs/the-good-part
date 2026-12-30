import astro from '@astrojs/cloudflare/entrypoints/server';
import { answersConnector, connectorFor } from '#lib/server/connector/oauth.ts';

export default {
	fetch(request, env, ctx) {
		const url = new URL(request.url);
		return answersConnector(url.pathname) ? connectorFor(url).fetch(request, env, ctx) : astro.fetch(request, env, ctx);
	}
} satisfies ExportedHandler<Env>;
