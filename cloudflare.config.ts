import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
	accountId: '5bd60f95d5fbd5eba31eaf8d6db356e4',
	worker: {
		name: 'podcast-clips',
		entrypoint: './src/worker.ts',
		compatibilityDate: '2026-12-01',
		compatibilityFlags: ['global_fetch_strictly_public'],
		workersDev: true,
		observability: { enabled: true },
		env: {
			DB: bindings.d1({ name: 'podcast-clips', id: '2fa72db9-23c1-42b0-9e3a-491bf2fd8f4c' }),
			OAUTH_KV: bindings.kv({ id: 'b739b7e64a52477eac818a7a8fc65c61' }),
			OWNER_PASSWORD: bindings.secret(),
			COMMENT_LIMIT: bindings.rateLimit({ namespace: '4101', simple: { limit: 6, period: 60 } }),
			REACTION_LIMIT: bindings.rateLimit({ namespace: '4102', simple: { limit: 60, period: 60 } }),
			SIGN_IN_LIMIT: bindings.rateLimit({ namespace: '4103', simple: { limit: 5, period: 60 } })
		}
	}
});
