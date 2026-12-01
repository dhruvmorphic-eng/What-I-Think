import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkHighlight from './src/lib/remark-highlight.mjs';

export default defineConfig({
  site: 'https://whatithink.blog',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [remarkHighlight],
  },
});
