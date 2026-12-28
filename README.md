# Podcast clips

A clickable prototype of a personal podcast site. Each page holds one clip from one episode, with notes and a discussion.

Built with Astro and TypeScript. The interactive parts are Svelte components. There is no backend. Comments, reactions, topic changes and new clips are saved in the browser.

## Run it

```sh
pnpm install
pnpm dev
```

`pnpm check` checks types. `pnpm build` writes a Node server to `dist/`, and `pnpm start` runs it.

## Where things are

- `src/pages/`: one Astro file per address
- `src/layouts/Layout.astro`: the frame, header, footer and share tags of every page
- `src/islands/`: Svelte components that run in the browser, because they react to the reader or show what the browser has saved
- `src/components/`: the pieces that pages and islands are made of
- `src/lib/content.ts`: podcasts, episodes, clips and sample comments
- `src/lib/library.svelte.ts`: combines that content with what the browser has saved
- `src/lib/ruler.ts`: places the labels on the episode timeline
- `src/lib/stills.ts`: picks the picture for a clip
- `src/lib/frames/`: opening frames, one JPEG per clip
- `src/styles/app.css`: colours, type and paper textures for both themes
- `public/logos/`: podcast artwork
- `public/microphone/`: the drawing on the home page

A clip's topics are names listed on the clip. Topic pages come from those names.

An island calls `openLibrary()` once. Components inside it call `useLibrary()`.

## Pictures

A clip shows its captured opening frame. Without one it shows a still that YouTube publishes for the video. Without a video it shows the podcast's logo.

To capture opening frames, run `node tools/frames/server.mjs` and open http://localhost:4181 in Chrome, Edge or Brave.

Add `?logo` to a clip's address to see the logo version, or `?removed` to see the page after the video is taken down.

## The hosted copy

It runs from `dist/` on devinator as the user service `the-good-part`. The capture page runs as `the-good-part-frames`. If the site moves, change `site` in `astro.config.ts`, because share previews use it.

```sh
pnpm build && systemctl --user restart the-good-part
systemctl --user stop the-good-part the-good-part-frames
```
