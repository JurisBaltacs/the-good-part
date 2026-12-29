import type { UiKey } from '#i18n/ui.ts';

export const pageLinks: { path: string; label: UiKey }[] = [
	{ path: '/', label: 'nav.home' },
	{ path: '/topics', label: 'nav.topics' },
	{ path: '/episodes', label: 'nav.episodes' },
	{ path: '/about', label: 'nav.about' }
];
