import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkHighlight from './src/lib/remark-highlight.mjs';
import rehypeImageLayout from './src/lib/rehype-image-layout.mjs';

export default defineConfig({
  site: 'https://whatithink.blog',
  trailingSlash: 'always',
  // Preserve spaces between inline elements across the Astro 7 migration.
  compressHTML: true,
  markdown: {
    processor: unified({ remarkPlugins: [remarkHighlight], rehypePlugins: [rehypeImageLayout] }),
  },
});
