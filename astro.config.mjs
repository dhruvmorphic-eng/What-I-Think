import { defineConfig } from 'astro/config';
import remarkHighlight from './src/lib/remark-highlight.mjs';

export default defineConfig({
  site: 'https://whatithink.blog',
  trailingSlash: 'always',
  markdown: {
    remarkPlugins: [remarkHighlight],
  },
});
