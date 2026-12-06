# whatithink.blog

Quick takes on whatever the world is talking about. Built with Astro.

## Add a post

Create `src/content/posts/<slug>.md` (the slug becomes the URL, `/posts/<slug>/`):

```md
---
title: my take on the thing
date: 2026-12-01
# updatedDate: 2026-12-06  # only for a substantive edit, never earlier than date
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
- Use Node 24 LTS (`engines.node` also selects Node 24 on Vercel).
- `npm run build` validates and builds the static site into `dist/`
- `npm run verify` runs Astro type checking, unit tests, the build and generated-site SEO checks.

## Source favicons

Each source in a post gets a small colored logo. `npm run build` (and `npm run favicons`) fetches any
missing ones into `public/favicons/<domain>.webp`. Commit those files along with the post.

## Link previews

Every page has Open Graph + Twitter tags. Images are drawn at build time (`src/og/render.ts`, fonts in
`src/og/fonts`): `/og.png` for the homepage and `/og/<slug>.png` for each post, using the post title.

## Extras

- Links inside post text are classic blue; everything else stays black and white.
- Article text is visible immediately, including without JavaScript; reading progress and browser text-to-speech are enhancements.
- RSS feed at `/rss.xml`.

## Search and AI discovery

- All published posts, topic archives, `/topics/`, `/about/` and the homepage are included in `/sitemap-0.xml`, referenced by the existing `/sitemap-index.xml` URL. Drafts stay out of pages, sitemaps, RSS, related posts and text exports.
- Tag archives are indexable and have individual editorial descriptions in `src/lib/topics.ts`. Add useful context there when introducing a topic. A readable fallback covers new tags.
- Pages use trailing-slash canonical URLs, matching the Vercel configuration. Do not submit alternate URL variants.
- Article, author, collection and breadcrumb schema describe visible content. JSON-LD is escaped before embedding in HTML.
- Set `updatedDate` only after a substantive post edit. It appears on the page and in article metadata, sitemap and full-text export. Evergreen navigation/about pages omit unknown modification dates.
- Post summaries, heading links, sources and related articles are rendered as static HTML. Related posts require a shared topic; unrelated posts are not added just to create links.
- `/llms.txt` and `/llms-full.txt` remain convenience exports, not ranking mechanisms. They are built from the same published content as the site.
- `npm run check:seo` checks every generated HTML page for unique metadata, canonical URLs, indexing eligibility, JSON-LD, sitemap coverage and internal links/assets/anchors. The build command runs the complete verification, including on hosting deployments.

After deployment, submit `https://whatithink.blog/sitemap-index.xml` in Search Console and Bing Webmaster Tools. Inspect representative new pages and request indexing where appropriate. Submission does not guarantee indexing, rankings or AI citations. Measure actual coverage and search performance in the search-engine dashboards.

Astro and Sharp are pinned to patched releases. Run `npm ci`, `npm audit` and `npm run verify` when updating dependencies. The full dependency tree had zero known npm audit vulnerabilities on 2026-12-06. Production output is static HTML; development and build dependencies still require regular updates. Astro uses the unified Markdown processor to preserve the custom `==highlight==` syntax, and HTML-aware compression preserves inline spacing.
