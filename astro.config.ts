import cloudflare from '@astrojs/cloudflare';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';

export default defineConfig({
	output: 'server',
	adapter: cloudflare({ imageService: 'passthrough' }),
	session: false,
	integrations: [svelte()],
	prefetch: { prefetchAll: false },
	vite: {
		plugins: [
			{
				// The dev server swaps new text into islands only, so refresh the page to redraw the rest.
				name: 'reload-on-text-change',
				hotUpdate({ file }) {
					if (this.environment.name !== 'client' || !file.includes('/src/i18n/')) return;
					this.environment.hot.send({ type: 'full-reload' });
					return [];
				}
			}
		]
	}
});
