# whatithink.blog

Quick takes on whatever the world is talking about. Built with Astro.

## Add a post

Create `src/content/posts/<slug>.md` (the slug becomes the URL, `/posts/<slug>/`):

```md
---
title: my take on the thing
date: 2026-12-01
summary: one line shown on the homepage.
tags: [ai, elon]          # shown as #ai #elon, each gets a /tags/<tag>/ page
sources:
  - title: where i read it
    url: https://example.com/article
draft: false   # true hides it from the site
---

the take, in a few short paragraphs. ==wrap a line in double equals== to highlight it.
```

The homepage lists every non-draft post, newest first, automatically.

## Commands

- `npm run dev` runs a local preview at http://localhost:4321
- `npm run build` builds the static site into `dist/`

## Source favicons

Each source in a post gets a small colored logo. `npm run build` (and `npm run favicons`) fetches any
missing ones into `public/favicons/<domain>.webp`. Commit those files along with the post.

## Link previews

Every page has Open Graph + Twitter tags. Images are drawn at build time (`src/og/render.ts`, fonts in
`src/og/fonts`): `/og.png` for the homepage and `/og/<slug>.png` for each post, using the post title.

## Extras

- Dark mode follows the reader's system; the footer `dark`/`light` button overrides it (remembered per browser).
- Links inside post text are classic blue; everything else stays black and white.
- Post pages show a `> loading thought...` intro (skipped for reduced motion) and a reading progress bar.
- RSS feed at `/rss.xml`.
