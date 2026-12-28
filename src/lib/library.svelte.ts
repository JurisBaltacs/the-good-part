import { createContext, onMount } from 'svelte';
import { publishedClips, sampleComments } from './content.ts';
import { slugify } from './format.ts';
import type { Clip, Comment, Reaction } from './types.ts';

const KEY = 'the-good-part/v1';

interface Saved {
	drafts: Clip[];
	topicEdits: Record<string, string[]>;
	comments: Comment[];
	mine: Record<string, Reaction[]>;
}

export interface Topic {
	name: string;
	slug: string;
	clips: Clip[];
}

const nothing: Saved = { drafts: [], topicEdits: {}, comments: [], mine: {} };

function read(): Saved {
	try {
		return { ...structuredClone(nothing), ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>) };
	} catch {
		return structuredClone(nothing);
	}
}

export class Library {
	#saved = $state.raw<Saved>(nothing);
	ready = $state(false);

	clips: Clip[] = $derived(
		[...this.#saved.drafts, ...publishedClips]
			.map((clip) => ({ ...clip, topics: this.#saved.topicEdits[clip.slug] ?? clip.topics }))
			.sort((a, b) => b.plate - a.plate)
	);

	topics: Topic[] = $derived.by(() => {
		const found = new Map<string, Topic>();
		for (const clip of this.clips) {
			for (const name of clip.topics) {
				const slug = slugify(name);
				const topic = found.get(slug) ?? { name, slug, clips: [] };
				topic.clips.push(clip);
				found.set(slug, topic);
			}
		}
		return [...found.values()].sort((a, b) => a.name.localeCompare(b.name));
	});

	load() {
		this.#saved = read();
		this.ready = true;
	}

	#change(edit: (saved: Saved) => void) {
		const saved = read();
		edit(saved);
		localStorage.setItem(KEY, JSON.stringify(saved));
		this.#saved = saved;
	}

	clip(slug: string): Clip | undefined {
		return this.clips.find((clip) => clip.slug === slug);
	}

	topic(slug: string): Topic | undefined {
		return this.topics.find((topic) => topic.slug === slug);
	}

	clipsFrom(episode: string): Clip[] {
		return this.clips.filter((clip) => clip.episode === episode).sort((a, b) => a.start - b.start);
	}

	isLocal(slug: string): boolean {
		return this.#saved.drafts.some((clip) => clip.slug === slug);
	}

	publish(draft: Clip): Clip {
		const base = slugify(draft.title) || 'clip';
		let slug = base;
		for (let n = 2; this.clip(slug); n++) slug = `${base}-${n}`;
		const clip = { ...draft, slug, plate: Math.max(0, ...this.clips.map((c) => c.plate)) + 1 };
		this.#change((saved) => saved.drafts.push(clip));
		return clip;
	}

	remove(slug: string) {
		this.#change((saved) => {
			saved.drafts = saved.drafts.filter((clip) => clip.slug !== slug);
			saved.comments = saved.comments.filter((comment) => comment.clip !== slug);
			delete saved.topicEdits[slug];
		});
	}

	setTopics(slug: string, topics: string[]) {
		this.#change((saved) => (saved.topicEdits[slug] = topics));
	}

	comments(clip: string): Comment[] {
		return [...sampleComments, ...this.#saved.comments].filter((comment) => comment.clip === clip);
	}

	addComment(clip: string, text: string, name: string, parent?: string) {
		this.#change((saved) =>
			saved.comments.push({
				id: crypto.randomUUID?.() ?? `c${Date.now()}`,
				clip,
				parent,
				name: name.trim(),
				text: text.trim(),
				createdAt: Date.now(),
				reactions: { agree: 0, disagree: 0, new: 0 }
			})
		);
	}

	reacted(comment: string, reaction: Reaction): boolean {
		return this.#saved.mine[comment]?.includes(reaction) ?? false;
	}

	react(comment: string, reaction: Reaction) {
		this.#change((saved) => {
			const mine = saved.mine[comment] ?? [];
			saved.mine[comment] = mine.includes(reaction) ? mine.filter((r) => r !== reaction) : [...mine, reaction];
		});
	}
}

const [useLibrary, provideLibrary] = createContext<Library>();

export { useLibrary };

export function openLibrary(): Library {
	const library = provideLibrary(new Library());
	onMount(() => library.load());
	return library;
}
