import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import remarkHighlight from './src/lib/remark-highlight.mjs';

// post publish dates, read from front matter, for <lastmod> in the sitemap
const postDates = Object.fromEntries(
  fs.readdirSync('./src/content/posts')
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const src = fs.readFileSync(`./src/content/posts/${f}`, 'utf8');
      const date = src.match(/^date:\s*(\S+)/m)?.[1];
      const draft = /^draft:\s*true/m.test(src);
      return [f.replace(/\.md$/, ''), draft ? null : date];
    })
    .filter(([, d]) => d),
);
const newest = Object.values(postDates).sort().at(-1);

export default defineConfig({
  site: 'https://whatithink.blog',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      // tag pages are thin lists (noindex), keep them out of the sitemap
      filter: (page) => !page.includes('/tags/'),
      serialize(item) {
        const slug = item.url.match(/\/posts\/([^/]+)\/?$/)?.[1];
        const date = slug ? postDates[slug] : newest;
        if (date) item.lastmod = new Date(date).toISOString();
        return item;
      },
    }),
  ],
  markdown: {
    remarkPlugins: [remarkHighlight],
  },
});
