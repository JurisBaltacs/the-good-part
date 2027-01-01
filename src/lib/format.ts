import type { Lang } from '#i18n/editions.ts';

export function clock(seconds: number): string {
	const s = Math.max(0, Math.round(seconds));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const rest = String(s % 60).padStart(2, '0');
	return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${rest}` : `${m}:${rest}`;
}

export function length(seconds: number): string {
	const m = Math.floor(seconds / 60);
	const s = Math.round(seconds % 60);
	return s === 0 ? `${m} min` : `${m} min ${s} s`;
}

export const locales: Record<Lang, string> = { en: 'en-GB', lv: 'lv-LV' };

export function longDate(iso: string, lang: Lang): string {
	return new Intl.DateTimeFormat(locales[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso)).replaceAll(' ', '\u00a0');
}

export function slugify(text: string): string {
	return text
		.normalize('NFD')
		.replace(/[̀-ͯ’']/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

// "The Tim Ferriss Show" and "Tim Ferriss Show" are one podcast.
export const plainName = (title: string) => slugify(title).replace(/^the-/, '');
