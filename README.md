# Podcast clips

A personal podcast site. Each page holds one clip from one episode, with notes and a discussion.

Built with Astro, TypeScript and Svelte. It runs on Cloudflare Workers, and a D1 database holds the podcasts, episodes, clips, drafts, comments and reactions.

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

## Managing the site from an AI app

There is no login and no admin page. The owner manages the site by chatting with an AI app that is connected to it.

The site is a remote MCP server at `/mcp`. Claude, ChatGPT and other apps that support MCP with OAuth can connect to it, and nothing in the code is specific to one of them.

1. Add `https://<site>/mcp` to the app as a custom connector.
2. The app opens `/connect`. Enter the password and allow it. This happens once for each app.
3. Give the app a link to an episode and say which clips you want. If it can't find a transcript with timestamps, it asks you to paste one.
4. It saves each clip as a draft and returns a preview link. Anyone with the link can open the preview, edit the description, choose the topics and publish the clip. A draft is deleted 24 hours after its last change.
5. Ask for changes, or tell it to publish.

The app can also discard drafts, change topics, delete clips, and read and delete comments. An episode stays hidden until it has a published clip, and can't be changed after that. An app that hasn't been allowed gets a 401.

The password is the Worker secret `OWNER_PASSWORD`. Changing it cuts off every connected app.

- `src/lib/server/connector/tools.ts`: the tools and the instructions apps get
- `src/lib/server/connector/oauth.ts`: sign-in for apps, stored in the KV namespace `OAUTH_KV`
- `src/worker.ts`: sends connector requests there and everything else to Astro

To try it locally, use `http://localhost`, because OAuth needs HTTPS on any other address.

## Visitors

Anyone can comment without an account. A random ID in a cookie remembers which reactions are theirs. Limits per address, set in `cloudflare.config.ts`, slow down floods of comments, reactions and password guesses.

## Languages

The selector in the menu picks an edition, and the address says which one is open:

- `/lat/...`: Latvian text, Latvian clips
- `/eng/...`: English text, English clips
- `/all/...`: English text, all clips

An address without a prefix redirects to `/all`, so older links keep working.

`src/middleware.ts` takes the prefix off and sets `Astro.locals.edition`. A clip, episode or topic that an edition doesn't have returns 404 there. The selector then links to the closest list instead.

Every fixed text is in `src/i18n/ui.ts`, in both languages. Clips and episodes carry their Latvian text in a `latvian` column, and `latvian_topics` holds the Latvian topic names. The connected app writes both.

The extended font file is declared again in `src/styles/app.css`. Without that, browsers build ā, ē and ī from the basic file and put the macron in the wrong place.

## Speed

`src/components/InstantPages.astro` tells the browser to draw the menu's pages in the background, and any other page when its link is pointed at. It also fetches the clips that are on screen. A click then only reveals the page. Browsers without speculation rules fetch the page ahead instead. For that, `src/middleware.ts` lets a visitor's own browser reuse a page for 60 seconds. Every change a visitor makes sets a cookie that makes their stored pages unusable.

After changing something a visitor can see, call `forgetCachedPages()` on the server and `redrawPagesAhead()` in the browser.

## Search

The search bar in the menu loads `/<edition>/search.json`, a list of every clip in that edition with its text, and searches it in the browser. It looks at titles, topics, subtitles, podcasts, guests, descriptions and points, in that order. The start of a word is enough, and accents are optional. Whole words come before unfinished ones.

## Where things are

- `cloudflare.config.ts`: the Worker, its database and its limits
- `migrations/`: the database tables and the first nine clips
- `src/actions/`: everything a visitor can change
- `src/i18n/`: the editions, their addresses and every fixed text
- `src/lib/server/`: database queries, cookies and the connector for AI apps
- `src/pages/`: one Astro file per address
- `src/layouts/Layout.astro`: the frame, header and share tags of every page
- `src/islands/`: Svelte components that run in the browser, because they react to the reader
- `src/components/`: the pieces that pages and islands are made of
- `src/lib/search.ts`: finds clips and the reason each one matched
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
