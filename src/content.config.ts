import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// one markdown file per take, in src/content/posts/<slug>.md
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    summary: z.string(),
    sources: z
      .array(z.object({ title: z.string(), url: z.string().url() }))
      .default([]),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }).refine((post) => !post.updatedDate || post.updatedDate >= post.date, {
    message: 'updatedDate must not precede date',
    path: ['updatedDate'],
  }),
});

export const collections = { posts };
