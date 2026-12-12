import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// one markdown file per take, in src/content/posts/<slug>.md
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(1),
    seoTitle: z.string().min(1).optional(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    summary: z.string(),
    sources: z
      .array(z.object({ title: z.string(), url: z.url() }))
      .default([]),
    tags: z.array(z.string()).default([]),
    // the company or product a post is about: its official logo goes on the cover
    // image, the post header and the structured data
    subject: z.object({
      name: z.string().min(1),
      url: z.url(),
      wordmark: z.string().startsWith('/images/'),
      icon: z.string().startsWith('/images/').optional(),
    }).optional(),
    draft: z.boolean().default(false),
  }).refine((post) => !post.updatedDate || post.updatedDate >= post.date, {
    message: 'updatedDate must not precede date',
    path: ['updatedDate'],
  }),
});

export const collections = { posts };
