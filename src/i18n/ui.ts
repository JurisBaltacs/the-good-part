import type { Lang } from './editions.ts';

const ui = {
	'site.title': { en: 'Podcast details', lv: 'Podkāstu detaļas' },
	'site.skip': { en: 'Skip to content', lv: 'Pāriet uz saturu' },

	'nav.main': { en: 'Main', lv: 'Galvenā izvēlne' },
	'nav.home': { en: 'Home', lv: 'Sākums' },
	'nav.topics': { en: 'Topics', lv: 'Tēmas' },
	'nav.episodes': { en: 'Episodes', lv: 'Epizodes' },
	'nav.about': { en: 'About', lv: 'Par' },
	'nav.edition': { en: 'Language and clips', lv: 'Valoda un klipi' },
	'nav.toDark': { en: 'Switch to dark', lv: 'Pārslēgt uz tumšo' },
	'nav.toLight': { en: 'Switch to light', lv: 'Pārslēgt uz gaišo' },
	'site.microphone': { en: 'Drawing of a vintage studio microphone', lv: 'Senlaicīga studijas mikrofona zīmējums' },

	'search.label': { en: 'Search clips', lv: 'Meklēt klipus' },
	'search.clear': { en: 'Clear the search', lv: 'Notīrīt meklēšanu' },
	'search.results': { en: 'Clips found', lv: 'Atrastie klipi' },
	'search.none': { en: 'No clips found for “{query}”.', lv: 'Nav atrasts neviens klips: „{query}”.' },
	'search.first': { en: '{total}, the first {n} shown', lv: '{total}, redzami pirmie {n}' },
	'search.keys': { en: '↑ ↓ to move, Enter to open', lv: '↑ ↓ izvēlēties, Enter atvērt' },

	'home.description': {
		en: 'Short clips from podcasts, each with its own page and its own conversation.',
		lv: 'Īsi podkāstu klipi, katram sava lapa un sava saruna.'
	},
	'home.subtitle': {
		en: 'Every page here holds one part of one episode, three to ten minutes long, and the conversation about it.',
		lv: 'Katrā lapā ir viens fragments no vienas epizodes, trīs līdz desmit minūtes garš, un saruna par to.'
	},
	'home.newest': { en: 'Newest', lv: 'Jaunākie' },
	'home.allTopics': { en: 'All {n} topics', lv: 'Visas tēmas ({n})' },
	'home.seeAll': { en: 'See them all', lv: 'Skatīt visus' },
	'home.seeAllAbout': { en: 'See all clips about {topic}', lv: 'Skatīt visus klipus par tēmu: {topic}' },

	'topics.description': { en: 'Every topic the clips are about, from A to Z.', lv: 'Visas klipu tēmas alfabēta secībā.' },
	'topics.subtitle': { en: 'Everything the clips are about, from A to Z', lv: 'Viss, par ko ir klipi, no A līdz Ž' },
	'topics.byLetter': { en: 'Topics by first letter', lv: 'Tēmas pēc pirmā burta' },
	'topics.all': { en: 'All', lv: 'Visas' },
	'topics.under': { en: 'Topics under {letter}', lv: 'Tēmas ar burtu {letter}' },
	'topic.description': { en: 'Podcast clips about {topic}.', lv: 'Podkāstu klipi par tēmu: {topic}.' },
	'topic.from': { en: 'from', lv: 'no' },
	'topic.alongside': { en: 'Often filed together with', lv: 'Bieži kopā ar tēmām:' },

	'episodes.description': { en: 'Every episode with a clip here.', lv: 'Visas epizodes, no kurām šeit ir klipi.' },
	'episodes.subtitle': { en: 'Where the clips come from, and where in the episode they sit', lv: 'No kurienes ir klipi un kurā epizodes vietā tie atrodas' },
	'episode.description': { en: 'Clips from {title}', lv: 'Klipi no epizodes „{title}”' },
	'episode.topics': { en: 'On', lv: 'Tēmas:' },
	'episode.clipsIn': { en: '{clips} in {language}', lv: '{clips} {language}' },
	'episode.clips': { en: 'Clips from this episode', lv: 'Klipi no šīs epizodes' },
	'episode.back': { en: 'To all clips from this episode', lv: 'Uz visiem šīs epizodes klipiem' },
	'episode.marked': { en: 'Marked in red', lv: 'Atzīmēti sarkanā krāsā' },
	'language.in': { en: 'In {language}', lv: '{language}' },
	'language.English': { en: 'English', lv: 'angļu valodā' },
	'language.Latvian': { en: 'Latvian', lv: 'latviešu valodā' },

	'ruler.label': { en: 'Timeline of the episode, {time} long', lv: 'Epizodes laika josla, garums {time}' },
	'ruler.end': { en: 'End', lv: 'Beigas' },

	'clip.topics': { en: 'Filed under', lv: 'Tēmas:' },
	'clip.join': { en: 'Join the discussion', lv: 'Pievienoties diskusijai' },
	'clip.gone': { en: 'This clip is no longer available', lv: 'Šis klips vairs nav pieejams' },
	'clip.goneWhy': {
		en: 'The episode was taken down or its owner asked for the clip to be removed. The notes and the discussion are still open.',
		lv: 'Epizode ir noņemta vai tās īpašnieks lūdza klipu izņemt. Apraksts un diskusija joprojām ir pieejami.'
	},
	'clip.about': { en: 'About the episode', lv: 'Par epizodi' },
	'clip.more': { en: 'More clips', lv: 'Citi klipi' },
	'clip.sameEpisode': { en: 'From the same episode', lv: 'No tās pašas epizodes' },
	'clip.moreOn': { en: 'More on', lv: 'Vēl par tēmu:' },
	'clip.still': { en: 'Still from {source}', lv: 'Kadrs no {source}' },

	'preview.title': { en: 'Preview', lv: 'Priekšskatījums' },
	'preview.about': {
		en: 'Not published yet. The clip runs from {from} to {to}. It’s deleted 24 hours after its last change.',
		lv: 'Vēl nav publicēts. Klips ir no {from} līdz {to}. To izdzēsīs 24 stundas pēc pēdējām izmaiņām.'
	},
	'preview.otherLanguage': { en: 'See it in Latvian', lv: 'Skatīt angliski' },
	'preview.description': { en: 'Clip description', lv: 'Klipa apraksts' },
	'preview.publish': { en: 'Publish', lv: 'Publicēt' },
	'preview.publishing': { en: 'Publishing…', lv: 'Publicē…' },
	'preview.saved': { en: 'Saved.', lv: 'Saglabāts.' },
	'preview.discussion': { en: 'Comments open here once the clip is published.', lv: 'Komentāri šeit būs pieejami, kad klips būs publicēts.' },
	'preview.over': { en: 'This preview is over', lv: 'Šis priekšskatījums ir beidzies' },
	'preview.askAgain': { en: 'The clip was published or discarded, or its 24 hours ran out. If you still want it, ask for it again in the chat.', lv: 'Klips ir publicēts vai izmests, vai arī pagājušas 24 stundas. Ja to vēl vajag, palūdz sarunā vēlreiz.' },

	'player.label': { en: 'Video player: {title}', lv: 'Video atskaņotājs: {title}' },
	'player.play': { en: 'Play the clip', lv: 'Atskaņot klipu' },
	'player.loading': { en: 'Loading the clip.', lv: 'Klips tiek ielādēts.' },
	'player.ended': { en: 'That’s the end of the clip.', lv: 'Klips ir beidzies.' },
	'player.again': { en: 'Play it again', lv: 'Atskaņot vēlreiz' },
	'player.keepListening': { en: 'Keep listening', lv: 'Klausīties tālāk' },
	'player.beyond': { en: 'You’re now past the clip.', lv: 'Tagad skan turpinājums pēc klipa.' },
	'player.back': { en: 'Back to the clip', lv: 'Atpakaļ uz klipu' },
	'player.failed': { en: 'The player couldn’t load.', lv: 'Atskaņotāju neizdevās ielādēt.' },
	'player.openYouTube': { en: 'Open this moment on YouTube', lv: 'Atvērt šo vietu YouTube' },

	'discussion.title': { en: 'Discussion', lv: 'Diskusija' },
	'discussion.empty': {
		en: 'Nobody has said anything about this one yet. What did you make of it?',
		lv: 'Par šo klipu vēl neviens nav izteicies. Ko tu par to domā?'
	},
	'discussion.anonymous': { en: 'Anonymous', lv: 'Anonīms' },
	'discussion.agree': { en: 'Agree', lv: 'Piekrītu' },
	'discussion.disagree': { en: 'Disagree', lv: 'Nepiekrītu' },
	'discussion.new': { en: 'New to me', lv: 'Nezināju' },
	'discussion.reply': { en: 'Reply', lv: 'Atbildēt' },
	'comment.yourReply': { en: 'Your reply', lv: 'Tava atbilde' },
	'comment.yourThoughts': { en: 'Add your thoughts', lv: 'Pievieno savas domas' },
	'comment.name': { en: 'Name, if you want one', lv: 'Vārds, ja vēlies' },
	'comment.postReply': { en: 'Post reply', lv: 'Publicēt atbildi' },
	'comment.post': { en: 'Post comment', lv: 'Publicēt komentāru' },
	'comment.posted': { en: 'Your comment is up.', lv: 'Tavs komentārs ir publicēts.' },
	'comment.textKept': { en: 'Your text is still here.', lv: 'Tavs teksts ir saglabāts.' },

	'problem.TOO_MANY_REQUESTS': {
		en: 'That was a lot at once. Wait a minute, then try again.',
		lv: 'Pārāk daudz darbību vienlaikus. Pagaidi minūti un mēģini vēlreiz.'
	},
	'problem.NOT_FOUND': { en: 'What you’re answering has been deleted.', lv: 'Tas, uz ko tu atbildi, ir izdzēsts.' },
	'problem.GONE': { en: 'This draft is gone. It was published, discarded or deleted after 24 hours.', lv: 'Šī melnraksta vairs nav. Tas ir publicēts, izmests vai izdzēsts pēc 24 stundām.' },
	'problem.other': { en: 'The site could not be reached.', lv: 'Neizdevās sazināties ar lapu.' },

	'notFound.title': { en: 'Not here', lv: 'Šeit nav' },
	'notFound.text': { en: 'There’s no page at this address.', lv: 'Šajā adresē nav lapas.' },
	'notFound.link': { en: 'See all clips', lv: 'Skatīt visus klipus' },

	'list.and': { en: 'and', lv: 'un' }
} satisfies Record<string, Record<Lang, string>>;

export type UiKey = keyof typeof ui;

export function t(key: UiKey, lang: Lang, values: Record<string, string | number> = {}): string {
	return ui[key][lang].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));
}

type Forms = { zero?: string; one: string; other: string };

const counted = {
	clip: { en: { one: 'clip', other: 'clips' }, lv: { zero: 'klipu', one: 'klips', other: 'klipi' } },
	comment: { en: { one: 'comment', other: 'comments' }, lv: { zero: 'komentāru', one: 'komentārs', other: 'komentāri' } },
	fromEpisode: { en: { one: 'episode', other: 'episodes' }, lv: { one: 'epizodes', other: 'epizodēm' } }
} satisfies Record<string, Record<Lang, Forms>>;

const plurals = { en: new Intl.PluralRules('en'), lv: new Intl.PluralRules('lv') };

export function count(n: number, what: keyof typeof counted, lang: Lang): string {
	const forms: Forms = counted[what][lang];
	const form = plurals[lang].select(n);
	return `${n} ${form === 'one' ? forms.one : form === 'zero' ? (forms.zero ?? forms.other) : forms.other}`;
}

export function problemText(code: string | undefined, lang: Lang): string {
	const key = `problem.${code}`;
	return t(key in ui ? (key as UiKey) : 'problem.other', lang);
}
