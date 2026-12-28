import type { Clip, Comment, Episode, Podcast } from './types.ts';

export const podcasts: Podcast[] = [
	{ slug: 'sestdienas-rita-kafija', title: 'Sestdienas Rīta Kafija', logo: '/logos/sestdienas-rita-kafija.webp', language: 'Latvian' },
	{ slug: 'tim-ferriss-show', title: 'The Tim Ferriss Show', logo: '/logos/tim-ferriss-show.webp', language: 'English' },
	{ slug: 'how-i-write', title: 'How I Write', logo: '/logos/how-i-write.webp', language: 'English' }
];

export const episodes: Episode[] = [
	{
		slug: 'year-end-2026',
		podcast: 'sestdienas-rita-kafija',
		short: 'Lessons from 2026',
		title: 'Šo man atklāja miljonāri, ārsti, uzņēmēji, mākslinieki',
		speaker: 'Valters Vestmanis',
		date: '2026-12-26',
		duration: 3033,
		youtube: 'wveNmPTVGBw',
		chapters: [
			{ at: 0, title: 'Year in review' },
			{ at: 374, title: 'Health habits' },
			{ at: 572, title: 'Online safety' },
			{ at: 962, title: 'Partnerships' },
			{ at: 1133, title: 'New millionaires' },
			{ at: 1358, title: 'Bigger savings' },
			{ at: 1943, title: 'What is enough' },
			{ at: 2196, title: 'Earning power' },
			{ at: 2503, title: 'Wishes for 2027' }
		]
	},
	{
		slug: 'janis-skutelis',
		podcast: 'sestdienas-rita-kafija',
		short: 'Jānis Skutelis',
		title: 'Es ļoti maz tērēju naudu - Jānis Skutelis - #86',
		speaker: 'Jānis Skutelis',
		date: '2026-12-05',
		duration: 6737,
		youtube: 'ooOXBdtTw2g',
		chapters: [
			{ at: 0, title: 'Feeling awkward on stage' },
			{ at: 523, title: 'Theatre, film, stand-up' },
			{ at: 1072, title: 'What pays best' },
			{ at: 1765, title: 'Artist as founder' },
			{ at: 2382, title: 'What money is for' },
			{ at: 3930, title: 'Polishing stand-up' },
			{ at: 4447, title: 'Sold-out theatre' },
			{ at: 4968, title: 'What roles leave behind' },
			{ at: 5467, title: 'Money routines' },
			{ at: 6384, title: 'Closing question' }
		]
	},
	{
		slug: 'jason-fried',
		podcast: 'tim-ferriss-show',
		short: 'Jason Fried',
		title: 'Jason Fried — The Case Against Planning, Gliding and Not Grinding, and 21 Days Without Complaining',
		speaker: 'Jason Fried',
		date: '2026-12-03',
		duration: 7187,
		youtube: 'oWYj4wkVgwE',
		chapters: [
			{ at: 102, title: 'After prediction' },
			{ at: 432, title: 'Six weeks, no further' },
			{ at: 816, title: 'Gliding, not grinding' },
			{ at: 1588, title: 'You can’t sprint in public' },
			{ at: 2425, title: 'North and south' },
			{ at: 3082, title: 'The best example trap' },
			{ at: 3625, title: 'Great buildings' },
			{ at: 4147, title: '21 days' },
			{ at: 4734, title: 'No more advice' },
			{ at: 5195, title: 'Pre-mortems' },
			{ at: 6339, title: 'Fear of the ocean' },
			{ at: 6830, title: 'Resolutions' }
		]
	},
	{
		slug: 'elizabeth-gilbert',
		podcast: 'how-i-write',
		short: 'Elizabeth Gilbert',
		title: 'Elizabeth Gilbert: This Is What 40 Years of Writing Discipline Looks Like',
		speaker: 'Elizabeth Gilbert',
		date: '2026-11-11',
		duration: 4550,
		youtube: 'r6Gmgr-ytf0',
		chapters: [
			{ at: 104, title: 'The vow' },
			{ at: 343, title: 'Labour or inspiration' },
			{ at: 660, title: 'Don’t write every day' },
			{ at: 1208, title: 'Let characters lead' },
			{ at: 1600, title: 'Your first reader' },
			{ at: 1886, title: 'Bar or grad school' },
			{ at: 2420, title: 'Doing research' },
			{ at: 3018, title: 'Pursuing greatness' },
			{ at: 3546, title: 'Is publishing harder?' },
			{ at: 3974, title: 'Burned out' },
			{ at: 4326, title: 'Out of the classroom' }
		]
	},
	{
		slug: 'michael-lewis',
		podcast: 'how-i-write',
		short: 'Michael Lewis',
		title: 'Michael Lewis: How to Write Bestsellers as a Lazy Person',
		speaker: 'Michael Lewis',
		date: '2026-12-02',
		duration: 2689,
		youtube: 'uZavIzMMHas',
		chapters: [
			{ at: 25, title: 'Start with a question' },
			{ at: 427, title: 'Why structure matters' },
			{ at: 587, title: 'Before the book' },
			{ at: 837, title: 'The Big Short' },
			{ at: 1064, title: 'We teach writing wrong' },
			{ at: 1254, title: 'Learning to tell stories' },
			{ at: 1719, title: 'Writing routine' },
			{ at: 2013, title: 'Tom Wolfe' },
			{ at: 2279, title: 'Better stories' }
		]
	}
];

export const publishedClips: Clip[] = [
	{
		slug: 'personal-first',
		plate: 9,
		episode: 'year-end-2026',
		title: 'Personal first',
		subtitle: 'Valters Vestmanis’s wish for 2027',
		start: 2534,
		end: 2738,
		description:
			'Valters Vestmanis closes the year with his own wish for every Latvian. In “personal finance”, he says, people fixate on the second word: what to buy, what it returns, which method is correct. He argues that the first word should lead, because the plan that works is the one built around your own life.',
		points: [
			'There isn’t one correct approach. What works depends on your personality, experience, situation and goals.',
			'Putting money aside at random is like going round every machine in the gym and hoping for the best.',
			'Any sensible programme beats having none, and one built from where you are now beats both.',
			'Doing something is better than doing nothing. Doing it with a goal is better still.'
		],
		topics: ['Money', 'Goals']
	},
	{
		slug: 'dont-give-advice',
		plate: 8,
		episode: 'jason-fried',
		title: 'Don’t give advice',
		subtitle: 'Jason Fried and Tim Ferriss compare notes',
		start: 4732,
		end: 5026,
		description:
			'Jason Fried has tried to stop giving advice, because he thinks specific advice rarely transfers. He shares what he has done and leaves the rest to the listener. Tim Ferriss, who gives very detailed advice, finds common ground in a rule he has heard about from founder groups.',
		points: [
			'You learn by doing the thing. Reading how to hold a guitar won’t teach you to play it.',
			'Fried won’t tell you how to start a business, because he hasn’t started one in 27 years. Ask someone who is two weeks ahead of you.',
			'The rule Ferriss describes: begin every piece of advice with “Here’s what I did.”',
			'Fried’s company skips postmortems. He thinks people settle on a story that fits, whether or not it’s true.'
		],
		topics: ['Business', 'Learning', 'Work']
	},
	{
		slug: 'a-thousand-words',
		plate: 7,
		episode: 'michael-lewis',
		title: 'A thousand words',
		subtitle: 'Michael Lewis on how a book gets written',
		start: 1720,
		end: 2013,
		description:
			'Michael Lewis describes what a book looks like day by day, once a deadline makes it real. Gathering the material takes four to six months, and the writing takes six more, with no days off. He stays in his seat each morning until he has a thousand words, then edits at night.',
		points: [
			'Moneyball took a year from meeting Billy Beane to handing in the book, the fastest he has ever worked.',
			'He never ends a day without knowing how he’ll start the next morning.',
			'On his own, he would naturally write from 8 in the evening until 2 in the morning.',
			'For the first fifty pages he worries about boring people, so he needs an editor who tells him to keep going.'
		],
		topics: ['Writing', 'Habits', 'Work']
	},
	{
		slug: 'money-for-one-reason',
		plate: 6,
		episode: 'janis-skutelis',
		title: 'Money for one reason',
		subtitle: 'Jānis Skutelis on what money is for',
		start: 2382,
		end: 2770,
		description:
			'Jānis Skutelis explains why it made sense to step back from hosting corporate events, even though they pay well. Skutelis needs money for one reason: not having to think about needing money. Valters Vestmanis agrees, and describes how much freedom a safety cushion can give you.',
		points: [
			'Corporate events took a lot of effort and stress, and offered little challenge or satisfaction in return.',
			'For a drama student, the same events can be a real help, because they pay for the freedom to learn.',
			'Both of them are comfortable on stage and uneasy with small talk once they step off it.',
			'Savings worth about six months’ pay make a bad job easier to bear, because you know you could leave.'
		],
		topics: ['Money', 'Work', 'Creativity']
	},
	{
		slug: 'forty-five-minutes',
		plate: 5,
		episode: 'elizabeth-gilbert',
		title: 'Forty-five minutes',
		subtitle: 'Elizabeth Gilbert on building discipline',
		start: 708,
		end: 993,
		description:
			'Elizabeth Gilbert grew up on a farm, and she writes in seasons rather than every day. Her advice for building discipline is a 45-minute timer: don’t stand up, and don’t go online. On the first day you want to keep going, stop anyway.',
		points: [
			'Research and preparation make up about 90% of her work. The writing itself takes three or four months.',
			'Three sentences in 45 minutes is a good day’s work, because you’re measuring focus and not output.',
			'If you write for four hours today, you may skip tomorrow and then the next four months.',
			'Don’t quit your job to write a book. Set the alarm an hour earlier.'
		],
		topics: ['Writing', 'Habits']
	},
	{
		slug: 'no-complaints',
		plate: 4,
		episode: 'jason-fried',
		title: 'No complaints',
		subtitle: 'Tim Ferriss on 21 days without complaining',
		start: 4142,
		end: 4439,
		description:
			'Tim Ferriss once tried to go 21 days without complaining, moving a rubber band to his other wrist and starting again each time he slipped. He remembers it as one of the most peaceful periods of his life. Jason Fried picks up the idea and explains why he no longer complains in public.',
		points: [
			'Ferriss’s definition of a complaint: dwelling on something negative with a lot of energy and no next step.',
			'He swapped “I have to” for “I get to”, which made a huge difference to how obligations felt.',
			'The idea came from a pastor who tried it himself and then took it to his congregation.',
			'Fried thinks people who post opinions in public are mostly doing it for themselves.'
		],
		topics: ['Habits', 'Mindset']
	},
	{
		slug: 'the-earning-muscle',
		plate: 3,
		episode: 'year-end-2026',
		title: 'The earning muscle',
		subtitle: 'Could you earn a living without a CV?',
		start: 2203,
		end: 2389,
		description:
			'Entrepreneur Andris Lanka once told Valters Vestmanis that earning money is a muscle that wastes away without use. His test: you’ve lost your job, you can’t sell what you own and you can’t send out a CV, so how do you earn a living? Valters then compares that skill with how a bank judged his own mortgage application.',
		points: [
			'Business owners and self-employed people have already found one way to get paid. Many others only know how to send a CV.',
			'Valters bought a house in 2026, and one bank offered him a mortgage well below his annual income.',
			'The bank treated his dividends as riskier than a fixed salary.',
			'He finds that odd: someone who can find a customer and get paid counts as the riskier client.'
		],
		topics: ['Money', 'Business', 'Work']
	},
	{
		slug: 'ready-for-a-miracle',
		plate: 2,
		episode: 'elizabeth-gilbert',
		title: 'Ready for a miracle',
		subtitle: 'Elizabeth Gilbert on labour and inspiration',
		start: 343,
		end: 664,
		description:
			'Asked whether she creates her work or inspiration pours through her, Elizabeth Gilbert answers yes. She can tell the two apart, and one of her novels still seems better than she can write. That state is very rare, though, and discipline is what gives it a chance to arrive.',
		points: [
			'She prepared for The Signature of All Things for almost four years, and barely remembers the summer she wrote it.',
			'An artist she quotes says you must clear the room of critics, rivals and admirers. Then you have to leave too.',
			'Writing gives her what people promised meditation would feel like.',
			'After 40 years, that state is still a tiny share of her writing life, and she says chasing it doesn’t work.'
		],
		topics: ['Writing', 'Creativity']
	},
	{
		slug: 'six-weeks-out',
		plate: 1,
		episode: 'jason-fried',
		title: 'Six weeks out',
		subtitle: 'Jason Fried on why he doesn’t plan',
		start: 433,
		end: 638,
		description:
			'Jason Fried has run 37signals for 27 years and plans only about six weeks ahead. Deciding later, he argues, means deciding with more information and a better sense of what you want. What stays fixed is a direction: products simple enough to hold in your head.',
		points: [
			'If you can think about later now, you can also think about later when it arrives.',
			'The company points in a broad direction, and doesn’t pretend to know exactly where it will end up.',
			'It has made seven or eight products and is now down to two, Basecamp and HEY.',
			'Every few years the team redesigns those products from scratch, to get back to fundamentals.'
		],
		topics: ['Planning', 'Business', 'Work']
	}
];

export const exampleDraft: Clip = {
	slug: '',
	still: 'a-new-generation',
	plate: 0,
	episode: 'year-end-2026',
	title: 'A new generation',
	subtitle: 'Valters Vestmanis on Latvia’s founders',
	start: 1136,
	end: 1350,
	description:
		'Looking back at his guests, Valters Vestmanis noticed that Latvia now has a whole generation of self-made multimillionaires. Most of them built companies in fintech or e-commerce, and many now back other people’s projects. He thinks they deserve credit for talking openly about how they got there.',
	points: [
		'Valters calls them the first truly self-made generation in Latvia.',
		'Armands Broks told him about paying an employee €500,000 a year and still being outbid for them.',
		'Broks’s answer to people who envy that: ask yourself whether you’re ready to be the person someone would pay that much.',
		'Sharing success in Latvia takes some nerve, because people like to envy it or make a sharp remark.'
	],
	topics: ['Money', 'Business', 'Latvia']
};

const none = { agree: 0, disagree: 0, new: 0 };

export const sampleComments: Comment[] = [
	{ id: 's1', clip: 'personal-first', name: '', text: 'The gym comparison landed for me. I had been copying someone else’s programme for years.', sample: true, reactions: { agree: 4, disagree: 0, new: 1 } },
	{ id: 's2', clip: 'personal-first', parent: 's1', name: 'Marta', text: 'Same here. What did you change first?', sample: true, reactions: { ...none, agree: 1 } },
	{ id: 's3', clip: 'personal-first', name: 'Toms', text: 'I’m not sure I agree. Most people would do better with one boring default than with a plan they designed themselves.', sample: true, reactions: { agree: 2, disagree: 3, new: 0 } },
	{ id: 's4', clip: 'forty-five-minutes', name: '', text: 'Stopping when it’s going well sounds wrong, but it’s the only thing that has kept me going past the second week.', sample: true, reactions: { agree: 6, disagree: 0, new: 2 } },
	{ id: 's5', clip: 'forty-five-minutes', name: 'Liene', text: 'Does this work for anything other than writing? I’m tempted to try it with practising the piano.', sample: true, reactions: { agree: 1, disagree: 0, new: 0 } },
	{ id: 's6', clip: 'forty-five-minutes', parent: 's5', name: '', text: 'It did for me with language study. The timer matters more than the subject.', sample: true, reactions: { agree: 2, disagree: 0, new: 0 } },
	{ id: 's7', clip: 'six-weeks-out', name: '', text: 'Easy to say when you own the company and nobody asks you for a yearly budget.', sample: true, reactions: { agree: 5, disagree: 2, new: 0 } },
	{ id: 's8', clip: 'money-for-one-reason', name: 'Edgars', text: 'The six-month cushion changed how I behave in meetings. I stopped being afraid to say no.', sample: true, reactions: { agree: 3, disagree: 0, new: 1 } }
];

export function episodeBySlug(slug: string): Episode | undefined {
	return episodes.find((episode) => episode.slug === slug);
}

export function episodeOf(clip: Clip): Episode {
	return episodeBySlug(clip.episode)!;
}

export function podcastOf(episode: Episode): Podcast {
	return podcasts.find((podcast) => podcast.slug === episode.podcast)!;
}
