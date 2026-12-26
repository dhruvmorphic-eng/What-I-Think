# Publishing guide

How a post gets onto [whatithink.blog](https://whatithink.blog), and the rules that keep every post looking the same. Written for Dhruv and for any AI agent working on this repo.

**In short:** add one Markdown file and its pictures, run `npm run build`, push to `main`. The homepage line, portraits, link preview, RSS, sitemap and `llms.txt` are all made from that one file.

## 1. Write the post

Create `src/content/posts/<slug>.md`. The file name becomes the address: `/posts/<slug>/`. Use lowercase words joined by hyphens, and never rename a published post.

```md
---
title: "Learn to Orchestrate AI or Get Left Behind"
think: "everyone should learn to orchestrate AI"
portraits:
  - { image: /images/stokowski-conducting.webp, x: 0.5, y: 0.42, zoom: 0.8 }
seoTitle: "What Is AI Orchestration? A Worked Example"
date: 2026-12-19T12:31:10+05:30
tags: [ai, ai-agents, jobs]
summary: "One or two sentences: what the post says and why it matters."
sources:
  - title: "PwC 2026 Global AI Jobs Barometer"
    url: https://www.pwc.com/example
---

## What is AI orchestration?

The take, in short paragraphs. ==Two equals signs== highlight a phrase.
```

| Setting | Needed | What it does |
|---|---|---|
| `title` | yes | The full headline on the post |
| `think` | **yes** | The claim, worded to follow "I think". See below |
| `summary` | yes | Opening paragraph, search result text and link description. Must be unique |
| `date` | yes | With time and `+05:30`. The newest post goes to the top of the homepage |
| `tags` | yes | At least one, and reuse existing ones where they fit. A topic page with a single post stays out of Google until a second post uses the tag. The first tag that isn't `ai` becomes the post's main topic. Describe new topics in `src/lib/topics.ts` |
| `sources` | if any | Listed under the post. Their icons appear on the link preview |
| `portraits` | no | Up to 3 small black-and-white pictures |
| `seoTitle` | recommended | The title Google shows. Put the words people type first, in about 45 characters. Must be unique |
| `updatedDate` | no | Only after a real edit, never for a typo |
| `subject` | no | A company the post is about: `name`, `url`, `wordmark`, `icon`. Its logo replaces the portraits on the link preview |
| `videos` | no | Details of embedded YouTube videos. Copy the pattern in `gpt-6-3-astra-motion-editors.md` |
| `draft` | no | `true` keeps the post off the site |

### The "think" line

This is the most visible line on the blog: the homepage, the top of the post and the link preview all use it.

- It must read as one sentence after "I think": *I think* **your startup is their next feature**.
- Leave out the words "I think" and the full stop. The site adds "I think".
- Start with a small letter unless the first word is a name.
- 80 characters at most. Under 50 looks best.
- It speaks as Dhruv, so an agent that writes one should show it to Dhruv before publishing.

The build stops with a message if the line is missing, starts with "I think", ends with a full stop or runs past 80 characters.

## 2. Add pictures

1. Save each picture in `public/images/` as WebP, about 1600px wide, with a descriptive name: `eniac-programmers-1946.webp`.
2. Place it in the post with a real description, then an italic caption with the credit:

```md
![Two women programmers setting switches on the ENIAC computer in 1946](/images/eniac-programmers-1946.webp)

*ENIAC programmers Betty Jennings and Frances Bilas, 1946. U.S. Army photo, public domain.*
```

The build makes the smaller phone sizes and reserves the space, so nothing jumps while loading.

**Where pictures come from:** public domain or openly licensed sources such as NASA, Wikimedia Commons and the Library of Congress, or screenshots of the thing being discussed. Check the licence on the picture's own page and write the credit in the caption. Don't use Getty or other stock pictures without a licence. Don't link to pictures on other sites; save them here.

**Arrangement:** put a picture right after the paragraph it supports, and leave text between two pictures.

## 3. Choose portraits

Portraits are the small black-and-white pictures beside a homepage line. They're cropped from pictures already in `public/images/`; don't make the crops by hand.

```yaml
portraits:
  - { image: /images/eniac-programmers-1946.webp, x: 0.83, y: 0.55, zoom: 0.86 }
```

- `x`, `y`: the centre of the crop. `0` is the left or top edge, `1` is the right or bottom edge.
- `zoom`: how much of the picture's height to keep. `1` is all of it; a smaller number moves closer.
- Leave all three out for a centred crop.

The build makes a 187 x 240 black-and-white crop at `/portraits/<slug>-1.webp`, and uses the same crop on the link preview.

**Good portraits:** one person, creature or object that still reads at thumbnail size. **Skip** screenshots, tweets, charts and anything with words. No good picture? Leave `portraits` out; a plain line is part of the rhythm.

## 4. How the homepage arranges posts

Nothing to do by hand. In `src/pages/index.astro`:

- Newest first, one line per post.
- Each line steps further right. A group ends after four lines, or at a post with portraits unless that post is the group's first line.
- On screens under 1080px, portraits sit under the line instead of beside it.
- The last line is always "that's all, for now".

## 5. Link previews

Every post gets its own 1200 x 630 picture at `/og/<slug>.png`, drawn by `src/og/render.ts` from the same front matter: "I think", the claim in stepped lines, the portraits or company logo, source icons and the date. The homepage preview shows the three newest portraits.

- Never make or upload a preview by hand.
- If you change the preview's design, raise the number in `?v=` in `src/layouts/Base.astro`. X and LinkedIn keep old pictures until the address changes.
- LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/) refreshes a link that was already shared.

## 6. Check and publish

```bash
npm install      # first time only, with Node 24
npm run build    # makes the site and runs every check
npm run preview  # look at it before publishing
```

- [ ] The build ends with "SEO checks passed"
- [ ] The homepage line reads well after "I think"
- [ ] `dist/og/<slug>.png` looks right
- [ ] The post reads well at phone width
- [ ] New files in `public/favicons/` and `public/images/` are committed with the post

Push to `main` and Cloudflare publishes it in about five minutes. If the build fails there, the current site stays up unchanged.

Link to one or two related posts from words already in the text.

After it's live: resubmit the sitemap in Google Search Console and request indexing for the new address.

### Word meanings

Double-click a word in a post (double-tap on a phone) and its meaning appears in the margin. New posts get this automatically: the build looks every word up in WordNet, an open dictionary, and writes one small file per post at `/words/<slug>.json`. Nothing a reader looks up leaves the site.

WordNet is older than most AI words and sometimes picks the wrong sense. If a post uses a new term, or a meaning reads oddly, add it to `src/data/words.json`:

```json
{"word": "agent", "kind": "noun", "meaning": "An AI that takes steps on its own to finish a task.", "forms": ["agents"]}
```

Keep meanings short, plain and neutral. Names of people and companies show no meaning unless they are in that list.

## 7. Design rules

One look on every page. Values live at the top of `src/styles/global.css`.

| | |
|---|---|
| Background, text, soft text, lines | `#fbf7f4`, `#1d1a18`, `#6d6763`, `#e3dcd7` |
| Typeface | EB Garamond for everything, hosted in `public/fonts/` |
| Article text | 22px on computers, 21px on phones |

- **Light only.** No dark mode or theme switch.
- **Minimal.** No accent colours, cards, shadows or gradients. Colour comes only from pictures inside posts, the photo of Dhruv and small icons.
- **Readability first.** If an effect makes text harder to read, drop the effect.
- **The header is a sentence** whose words are the links, not a menu bar. Tiny characters pop up only when a header word is pointed at (`src/components/Pop.astro`).
- **Phones (620px and narrower) are a plain list.** "I think" is pinned at the top, every thought is dark, and each has at most one small portrait beside it. Nothing snaps, fades, highlights or moves while someone scrolls, pages open without an animation, and the posts on screen are fetched ahead of the tap. Keep it that way.
- **The footer** says only "2026 whatithink.blog", with the year kept current automatically.
- **The view count** is a fine-line eye and "5.48k reads so far" in soft grey, with no box, in the homepage corner, never in the header.
- **Motion** must switch off for people who prefer reduced motion.
- **No email signup.** It was removed on purpose.
- `/rss.xml` stays plain XML, with no styled feed page.

The preview renderer keeps its own copy of the colours and font (`src/og/render.ts`, `src/og/fonts/`). Change both places together.

## 8. Where things live

| To change | Open |
|---|---|
| Post settings and their rules | `src/content.config.ts` |
| Homepage list, stepping and "I think" movement | `src/pages/index.astro` |
| Post page | `src/pages/posts/[slug].astro` |
| Header sentence | `src/components/Header.astro` |
| Brand page | `src/pages/brand.astro` |
| Icon and name files | Drawings in `public/brand/`, then `node scripts/icons.mjs` |
| Colours, type and spacing | `src/styles/global.css` |
| Portrait crops | `src/lib/portraits.ts` |
| Link previews | `src/og/render.ts` |
| Topic descriptions | `src/lib/topics.ts` |
| View counter | `worker/index.js` |
| Word meanings | `src/lib/words.ts`, our own list in `src/data/words.json` |
| Checks on the finished site | `scripts/check-seo.mjs` |

The checks protect search ranking and consistency. If one fails, fix the page, not the check.
