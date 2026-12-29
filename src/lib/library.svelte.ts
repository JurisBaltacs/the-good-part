import { createContext } from 'svelte';
import { editionPath, langOf, type Edition, type Lang } from '#i18n/editions.ts';
import { count, t, type UiKey } from '#i18n/ui.ts';
import { slugify } from './format.ts';
import type { Catalogue, Clip, ClipRecord, Episode, Podcast } from './types.ts';

export interface Topic {
	name: string;
	slug: string;
	clips: Clip[];
}

export class Library {
	readonly edition: Edition;
	readonly lang: Lang;
	readonly latvianTopics: Record<string, string>;
	readonly podcasts: Podcast[];
	readonly episodes: Episode[];
	#records: ClipRecord[] = $state.raw([]);

	constructor({ edition, podcasts, episodes, clips, latvianTopics }: Catalogue) {
		this.edition = edition;
		this.lang = langOf(edition);
		this.latvianTopics = latvianTopics;
		this.podcasts = podcasts;
		this.episodes = episodes.map((episode) => ({ ...episode, podcast: podcasts.find(({ slug }) => slug === episode.podcast)! }));
		this.#records = clips;
	}

	clips: Clip[] = $derived(this.#records.map((clip) => ({ ...clip, episode: this.episode(clip.episode)! })));

	topics: Topic[] = $derived.by(() => {
		const found = new Map<string, Topic>();
		for (const clip of this.clips) {
			for (const name of clip.topics) {
				const slug = slugify(name);
				const topic = found.get(slug) ?? { name: this.topicName(name), slug, clips: [] };
				topic.clips.push(clip);
				found.set(slug, topic);
			}
		}
		return [...found.values()].sort((a, b) => a.name.localeCompare(b.name, this.lang));
	});

	t = (key: UiKey, values?: Record<string, string | number>): string => t(key, this.lang, values);

	count = (n: number, what: Parameters<typeof count>[1]): string => count(n, what, this.lang);

	href = (path: string): string => editionPath(this.edition, path);

	topicName = (name: string): string => (this.lang === 'lv' ? (this.latvianTopics[slugify(name)] ?? name) : name);

	episode(slug: string): Episode | undefined {
		return this.episodes.find((episode) => episode.slug === slug);
	}

	clip(slug: string): Clip | undefined {
		return this.clips.find((clip) => clip.slug === slug);
	}

	topic(slug: string): Topic | undefined {
		return this.topics.find((topic) => topic.slug === slug);
	}

	clipsFrom(episode: string): Clip[] {
		return this.clips.filter((clip) => clip.episode.slug === episode).sort((a, b) => a.start - b.start);
	}

	setTopics(slug: string, topics: string[]) {
		this.#records = this.#records.map((clip) => (clip.slug === slug ? { ...clip, topics } : clip));
	}
}

const [useLibrary, provideLibrary] = createContext<Library>();

export { useLibrary };

export function openLibrary(catalogue: () => Catalogue): Library {
	return provideLibrary(new Library(catalogue()));
}
