<div align="center">

```
 ██╗    ██╗██╗  ██╗ █████╗ ████████╗    ██╗    ████████╗██╗  ██╗██╗███╗   ██╗██╗  ██╗
 ██║    ██║██║  ██║██╔══██╗╚══██╔══╝    ██║    ╚══██╔══╝██║  ██║██║████╗  ██║██║ ██╔╝
 ██║ █╗ ██║███████║███████║   ██║       ██║       ██║   ███████║██║██╔██╗ ██║█████╔╝
 ██║███╗██║██╔══██║██╔══██║   ██║       ██║       ██║   ██╔══██║██║██║╚██╗██║██╔═██╗
 ╚███╔███╔╝██║  ██║██║  ██║   ██║       ██║       ██║   ██║  ██║██║██║ ╚████║██║  ██╗
  ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝       ╚═╝       ╚═╝   ╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝
```

### quick takes on whatever the world is talking about_
short. sourced. opinionated. one idea per post.

[![views (all-time)](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fwhatithink.blog%2Fapi%2Fviews&query=%24.views&label=views&color=000&labelColor=333&style=for-the-badge&logo=eye&logoColor=fff&cacheSeconds=1800)](https://whatithink.blog)

[**🌐 whatithink.blog**](https://whatithink.blog) &nbsp;·&nbsp; [📡 RSS](https://whatithink.blog/rss.xml) &nbsp;·&nbsp; [🤖 llms.txt](https://whatithink.blog/llms.txt) &nbsp;·&nbsp; [🧑‍💻 Dhruv Pradeep](https://whatithink.blog/dhruv-pradeep/)

![Astro](https://img.shields.io/badge/Astro_5-000?style=for-the-badge&logo=astro&logoColor=fff)
![Markdown](https://img.shields.io/badge/posts-Markdown-000?style=for-the-badge&logo=markdown&logoColor=fff)
![Cloudflare](https://img.shields.io/badge/deploy-Cloudflare_Workers-000?style=for-the-badge&logo=cloudflare&logoColor=fff)
![JS](https://img.shields.io/badge/client_JS-~0kb-000?style=for-the-badge)
![Tracking](https://img.shields.io/badge/tracking-none-000?style=for-the-badge)

<img src="docs/preview.png" alt="what i think, link preview" width="720">

</div>

---

## ⚡ the pitch

```text
$ echo "my take" > src/content/posts/my-take.md
$ git push
✔ built  ✔ favicons  ✔ og image  ✔ rss  ✔ sitemap  ✔ llms.txt
→ live at whatithink.blog in about a minute
```

No CMS. Off-white or charcoal, one typeface (Schibsted Grotesk), and a tiny character behind each header word. A post is a Markdown file, and everything else is generated.

## ✨ what's inside

| | |
|---|---|
| 📝 **Markdown posts** | front matter for title, date, summary, tags, sources |
| 🔵 **Source favicon stack** | overlapping logos of every source on each post card, plus an "N sources" jump link |
| 🖼️ **OG images at build time** | one per post, drawn with resvg: the post's "I think" line, its portraits and the favicon stack |
| 📡 **Full-content RSS** | the whole article, images and sources in `/rss.xml`, not a teaser |
| 🔍 **SEO / AEO / GEO** | JSON-LD graph (WebSite, Person, Blog, BlogPosting), real `lastmod`, canonical URLs, AI-crawler-friendly `robots.txt` |
| 🤖 **`/llms.txt` + `/llms-full.txt`** | the whole blog as clean text for language models |
| 🏷️ **Topic archives** | `/tags/<tag>/` and `/topics/` with editorial descriptions |
| 🔗 **Related posts, heading links** | static HTML, works without JavaScript |
| 🎧 **Reading extras** | progress bar, read time, listen button (Web Speech) |

<div align="center">
<img src="docs/post-card.png" alt="a post's link preview" width="560">
<br><sub>every post gets its own card like this, generated at build time</sub>
</div>

## 🛠️ how a post becomes a page

```mermaid
flowchart LR
  A[post.md] --> B[Astro content collection]
  B --> C[HTML page]
  B --> D[OG image]
  B --> E[RSS item]
  B --> F[sitemap + llms.txt]
  G[source URLs] --> H[favicon .webp] --> C
  C & D & E & F --> I[git push] --> J[Cloudflare] --> K((whatithink.blog))
```

## ✍️ write a post

Create `src/content/posts/<slug>.md`. The slug becomes the URL: `/posts/<slug>/`.

```md
---
title: my take on the thing
think: "the thing is overrated"  # follows "I think" on the homepage, post and link preview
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

> **Full guide: [docs/PUBLISHING.md](docs/PUBLISHING.md)** covers every setting, pictures, portraits, link previews, the design rules and the launch checklist.

> Images go in `public/images/` and are used as `/images/name.webp`. Titles with a colon or quotes need double quotes in the front matter.

## 🚀 run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # validate and build into dist/
npm run verify   # type check, unit tests, build and SEO checks
```

Node 24 LTS. The `prebuild` step fetches each source's favicon into `public/favicons/`, so commit those with the post.

<details>
<summary><b>📂 project map</b></summary>

```
src/
  content/posts/   the posts (Markdown)
  components/      SourceIcons and friends
  layouts/         Base.astro (head, SEO)
  lib/             seo.ts, llms.ts, topics.ts, portraits.ts
  og/              OG image renderer (resvg + sharp)
  pages/           index, posts, tags, topics, about, rss.xml, llms.txt, og/, portraits/
public/            images, favicons, robots.txt
scripts/           favicons, resized images, SEO checks
docs/              PUBLISHING.md (the guide), README images
```
</details>

<details>
<summary><b>🔎 search and AI discovery rules</b></summary>

- Drafts stay out of pages, sitemaps, RSS, related posts and text exports.
- Tag archives are indexable, with editorial descriptions in `src/lib/topics.ts`. Add context there for new topics.
- Canonical URLs use trailing slashes, matching `vercel.json`. Don't submit alternate variants.
- Set `updatedDate` only after a substantive edit.
- `npm run check:seo` checks every generated page for unique metadata, canonicals, JSON-LD, sitemap coverage and internal links.
</details>

## 📜 license

Code is free to borrow. The posts are © [Dhruv Pradeep](https://dhruvpradeep.in), so please don't republish them as your own.

<div align="center"><sub>built by <a href="https://dhruvpradeep.in">dhruv</a> · written in markdown · shipped with git push</sub></div>
