# Podcast clips

A personal podcast site. Each page holds one clip from one episode, with notes and a discussion.

Built with Astro, TypeScript and Svelte. It runs on Cloudflare Workers, and a D1 database holds the podcasts, episodes, clips, comments and reactions.

## Run it

```sh
pnpm install
echo 'OWNER_PASSWORD=anything' > .dev.vars
pnpm exec cf d1 migrations apply <database id from cloudflare.config.ts> --local
pnpm dev
```

The local copy has its own database in `.cloudflare/state`. `pnpm check` checks types. `pnpm build` builds the Worker, and `pnpm preview` runs that build.

## Put changes online

```sh
pnpm check
pnpm exec cf d1 migrations apply <database id from cloudflare.config.ts>
pnpm run deploy
```

The middle step is only needed when there's a new file in `migrations/`. Sign in once with `pnpm exec cf auth login`.

## The owner

`/new` asks for the owner's password. Signed in, you can publish clips, change topics, and delete clips and comments. The password is the Worker secret `OWNER_PASSWORD`. Changing it signs everyone out.

## Visitors

Anyone can comment without an account. A random ID in a cookie remembers which reactions are theirs. Limits per address, set in `cloudflare.config.ts`, slow down floods of comments, reactions and password guesses.

## Languages

The selector in the menu picks an edition, and the address says which one is open:

- `/lat/...`: Latvian text, Latvian clips
- `/eng/...`: English text, English clips
- `/all/...`: English text, all clips

An address without a prefix redirects to `/all`, so older links keep working. `/new` has no prefix.

`src/middleware.ts` takes the prefix off and sets `Astro.locals.edition`. A clip, episode or topic that an edition doesn't have returns 404 there. The selector then links to the closest list instead.

Every fixed text is in `src/i18n/ui.ts`, in both languages. Clips and episodes carry their Latvian text in a `latvian` column, and `latvian_topics` holds the Latvian topic names. `/new` asks for these when you publish a clip in Latvian. `/new` itself is always in English.

The extended font file is declared again in `src/styles/app.css`. Without that, browsers build ā, ē and ī from the basic file and put the macron in the wrong place.

## Speed

`src/components/InstantPages.astro` tells the browser to draw the menu's pages in the background, and any other page when its link is pointed at. It also fetches the clips that are on screen. A click then only reveals the page. Browsers without speculation rules fetch the page ahead instead. For that, `src/middleware.ts` lets a visitor's own browser reuse a page for 60 seconds. Every change a visitor makes sets a cookie that makes their stored pages unusable.

After changing something a visitor can see, call `forgetCachedPages()` on the server and `redrawPagesAhead()` in the browser.

## Where things are

- `cloudflare.config.ts`: the Worker, its database and its limits
- `migrations/`: the database tables and the first nine clips
- `src/actions/`: everything a visitor or the owner can change
- `src/i18n/`: the editions, their addresses and every fixed text
- `src/lib/server/`: database queries, cookies and the owner's sign-in
- `src/pages/`: one Astro file per address
- `src/layouts/Layout.astro`: the frame, header, footer and share tags of every page
- `src/islands/`: Svelte components that run in the browser, because they react to the reader
- `src/components/`: the pieces that pages and islands are made of
- `src/lib/example.ts`: the draft shown until an agent is connected
- `src/lib/library.svelte.ts`: links clips, episodes and topics for the islands
- `src/lib/ruler.ts`: places the labels on the episode timeline
- `src/lib/stills.ts`: picks the picture for a clip
- `src/lib/frames/`: opening frames, one JPEG per clip
- `src/styles/app.css`: colours, type and paper textures for both themes
- `public/logos/`: podcast artwork
- `public/microphone/`: the drawing in the menu and on the about page

A clip's topics are names listed on the clip. Topic pages come from those names.

An island calls `openLibrary()` once. Components inside it call `useLibrary()`.

## Pictures

A clip shows its captured opening frame. Without one it shows a still that YouTube publishes for the video. Without a video it shows the podcast's logo.

To capture opening frames, run `node tools/frames/server.mjs` and open http://localhost:4181 in Chrome, Edge or Brave.

Add `?logo` to a clip's address to see the logo version, or `?removed` to see the page after the video is taken down.
