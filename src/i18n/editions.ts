export const editions = ['lat', 'eng', 'all'] as const;
export type Edition = (typeof editions)[number];
export type Lang = 'en' | 'lv';

export const editionLabels: Record<Edition, { name: string; short: string }> = {
	lat: { name: 'LAT Content', short: 'LAT' },
	eng: { name: 'ENG Content', short: 'ENG' },
	all: { name: 'ALL Content', short: 'ALL' }
};

export function langOf(edition: Edition): Lang {
	return edition === 'lat' ? 'lv' : 'en';
}

export function editionPath(edition: Edition, path: string): string {
	return path === '/' ? `/${edition}` : `/${edition}${path}`;
}

export function splitEdition(pathname: string): { edition?: Edition; path: string } {
	const [, prefix, rest] = pathname.match(/^\/(lat|eng|all)(\/.*)?$/) ?? [];
	return prefix ? { edition: prefix as Edition, path: rest ?? '/' } : { path: pathname };
}

export function needsEdition(path: string): boolean {
	return /^\/((clips|preview|topics|episodes|about)(\/.*)?)?$/.test(path);
}

export function closestPath(path: string, available: boolean): string {
	if (available) return path;
	return path.match(/^\/(topics|episodes)(?=\/)/)?.[0] ?? '/';
}
