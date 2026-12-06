<div align="center">

# `what i think_`

**quick takes on whatever the world is talking about.**
short, sourced, opinionated. one idea per post.

[**whatithink.blog**](https://whatithink.blog) · [RSS](https://whatithink.blog/rss.xml) · [llms.txt](https://whatithink.blog/llms.txt)

![Astro](https://img.shields.io/badge/Astro_5-000?logo=astro&logoColor=fff)
![Markdown](https://img.shields.io/badge/posts-Markdown-000?logo=markdown&logoColor=fff)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000?logo=vercel&logoColor=fff)
![Static](https://img.shields.io/badge/100%25-static-000)

</div>

---

## What this is

A tiny blog by [Dhruv Pradeep](https://dhruvpradeep.in). Plain black and white, Fira Code body text, a VT323 header. No client-side framework, no tracking, no dark-mode toggle. Push a Markdown file and it's live.

## Features

- **Markdown posts** with front matter: title, date, summary, tags, sources
- **Source favicon stack** on every post card, with an "N sources" link to the post's source list
- **Per-post OG images** generated at build time (Fira Code + VT323, favicon stack drawn in)
- **Full-content RSS** at `/rss.xml`: whole article, images and sources, not just a teaser
- **SEO / AEO / GEO**: JSON-LD graph (WebSite, Person, Blog, BlogPosting), sitemap with real `lastmod`, canonical URLs, `robots.txt` that welcomes AI crawlers
- **`/llms.txt` and `/llms-full.txt`** so language models can read the whole blog cleanly
- **Reading extras**: progress bar, read-time, listen button (Web Speech)
- **Topic archives** at `/tags/<tag>/` plus a `/topics/` index, with editorial descriptions in `src/lib/topics.ts`
- **Related posts and heading links**, rendered as static HTML (works without JavaScript)
- **About page** at `/about/`

## Write a post

Create `src/content/posts/<slug>.md`. The slug becomes the URL: `/posts/<slug>/`.

```md
---
title: my take on the thing
date: 2026-12-01
# updatedDate: 2026-12-06  # only for a substantive edit
summary: one line shown on the homepage.
tags: [ai, elon]
sources:
  - title: where i read it
    url: https://example.com/article
draft: false   # true hides it from the site
---

the take, in a few short paragraphs. ==wrap a line in double equals== to highlight it.
```

Put images in `public/images/` and reference them as `/images/name.webp`. Titles that contain a colon or quotes need double quotes in the front matter.

## Run it

Use Node 24 LTS.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # validate and build the static site into dist/
npm run verify   # type check, unit tests, build and SEO checks
```

`npm run build` first fetches each source's favicon into `public/favicons/` (the `prebuild` step), then builds the pages, feeds and OG images.

## Project map

```
src/
  content/posts/   the posts (Markdown)
  components/      SourceIcons and friends
  layouts/         Base.astro (head, SEO, theme)
  lib/             seo.ts, llms.ts
  og/              OG image renderer (resvg + sharp)
  pages/           index, posts, tags, rss.xml, llms.txt, og/
public/            images, favicons, robots.txt
scripts/           favicons.mjs
```

## Deploy

Push to `main`. Vercel builds and publishes to [whatithink.blog](https://whatithink.blog). Clean URLs and trailing slashes are set in `vercel.json`.

## License

Code is free to borrow. The posts are © Dhruv Pradeep, please don't republish them as your own.
