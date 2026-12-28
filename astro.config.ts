import node from '@astrojs/node';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'http://100.110.119.134:4180',
	output: 'server',
	adapter: node({ mode: 'standalone' }),
	integrations: [svelte()],
	prefetch: { prefetchAll: true }
});
