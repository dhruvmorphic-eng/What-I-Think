import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkHighlight from './src/lib/remark-highlight.mjs';
import remarkImageSize from './src/lib/remark-image-size.mjs';

export default defineConfig({
  site: 'https://whatithink.blog',
  trailingSlash: 'always',
  // Preserve spaces between inline elements across the Astro 7 migration.
  compressHTML: true,
  // the styles travel inside each page: one less trip before a phone can show anything
  build: { inlineStylesheets: 'always' },
  markdown: {
    processor: unified({ remarkPlugins: [remarkHighlight, remarkImageSize] }),
  },
});
