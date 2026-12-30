import { getOAuthApi, OAuthProvider, type OAuthHelpers, type OAuthProviderOptions } from '@cloudflare/workers-oauth-provider';
import { env } from 'cloudflare:workers';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { provesOwner } from '#lib/server/owner.ts';
import { clipTools } from './tools.ts';

const TOOLS = '/mcp';
const CONSENT = '/connect';
const OWNER = 'owner';
const IDLE_LIFETIME = 90 * 24 * 60 * 60;

interface Pass {
	proof: string;
}

export function answersConnector(path: string): boolean {
	return path === TOOLS || path.startsWith('/oauth/') || path.startsWith('/.well-known/oauth-');
}

function siteOf(url: URL): string {
	return url.hostname === 'localhost' ? url.origin : `https://${url.host}`;
}

function optionsFor(site: string): OAuthProviderOptions<Env> {
	return {
		apiRoute: TOOLS,
		apiHandler: {
			async fetch(request, _, ctx) {
				const { proof } = ctx.props as Pass;
				if (!(await provesOwner(proof))) return new Response(null, { status: 401, headers: { 'www-authenticate': 'Bearer error="invalid_token"' } });
				return createMcpHandler(() => clipTools(site)).fetch(request);
			}
		},
		defaultHandler: { fetch: () => new Response('Not found', { status: 404 }) },
		authorizeEndpoint: CONSENT,
		tokenEndpoint: '/oauth/token',
		clientRegistrationEndpoint: '/oauth/register',
		clientIdMetadataDocumentEnabled: true,
		scopesSupported: ['clips', 'offline_access'],
		requiredScopes: ['clips'],
		resourceMetadata: { resource: site + TOOLS, authorization_servers: [site], resource_name: 'Podcast clips' },
		refreshTokenTTL: IDLE_LIFETIME,
		refreshTokenIdleTTL: IDLE_LIFETIME,
		async clientRegistrationCallback({ request }) {
			const { success } = await env.SIGN_IN_LIMIT.limit({ key: `register ${request.headers.get('cf-connecting-ip')}` });
			if (!success) return { code: 'temporarily_unavailable', description: 'Too many registrations. Try again in a minute.', status: 429 };
		}
	};
}

export function connectorFor(url: URL): OAuthProvider<Env> {
	return new OAuthProvider(optionsFor(siteOf(url)));
}

export function consentsAt(url: URL): OAuthHelpers {
	return getOAuthApi(optionsFor(siteOf(url)), env);
}

export async function connect(consents: OAuthHelpers, request: Request, handle: string, proof: string): Promise<Response> {
	const { request: approved, headers } = await consents.approveConsent(request, handle);
	const { redirectTo } = await consents.completeAuthorization({
		request: approved,
		userId: OWNER,
		scope: approved.scope,
		metadata: {},
		props: { proof } satisfies Pass
	});
	headers.set('location', redirectTo);
	return new Response(null, { status: 302, headers });
}
