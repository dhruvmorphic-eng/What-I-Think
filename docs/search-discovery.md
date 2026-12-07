# Search discovery maintenance

## Publishing checks

Run `npm ci` and `npm run verify` on Node 24. The build checks canonical URLs,
unique metadata, JSON-LD, image dimensions/alt text, internal links, feed coverage,
and exact sitemap coverage. The custom 404 stays noindex and outside the sitemap.

Give new topic archives a useful introduction in `src/lib/topics.ts`. Preserve
article URLs. Only set `updatedDate` when the article substantively changes.
Markdown images in `public/` receive measured dimensions at build time. The first
image stays eager; later images are lazy-loaded. Missing local images fail the build.

After deployment, verify the changed HTML and HTTP status on production. Review
Search Console validation, URL Inspection and query performance after Google has
recrawled. Judge progress by relevant impressions, clicks and indexed articles,
not by an expectation of ranking first for every query.

## Editorial work

Keep original experiences, clear explanations and primary sources central to each
article. Distinguish opinion and predictions from established facts. Review older
claims before changing article dates. Link related articles where they genuinely
help readers. Avoid generating near-duplicate pages for keyword variations.

Google's official guidance says existing SEO practices apply to AI search and that
llms.txt does not improve Google rankings. Existing text exports can serve other
consumers, but they do not replace crawlable HTML or strong original content.

Reference: https://developers.google.com/search/docs/appearance/ai-features
