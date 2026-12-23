import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// one markdown file per take, in src/content/posts/<slug>.md
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(1),
    // the post's claim, written to follow the words "I think": the homepage line, the
    // big line on the post and the link preview all use it (see docs/PUBLISHING.md)
    think: z.string({ error: 'Add a "think" line: the post\'s claim, worded to follow "I think". See docs/PUBLISHING.md' })
      .min(1).max(80, 'Keep "think" to 80 characters so it fits the homepage and the link preview')
      .refine((line) => !/^i think\b/i.test(line), 'Leave "I think" out of the "think" line; the site adds it')
      .refine((line) => !/\.$/.test(line), 'End the "think" line without a full stop'),
    // up to 3 small black-and-white portraits, cropped at build time from pictures in public/images/.
    // x and y are the centre of the crop and zoom its height, all as a share of the picture (0 to 1)
    portraits: z.array(z.object({
      image: z.string().regex(/^\/images\/[\w-]+\.(webp|png|jpe?g)$/),
      x: z.number().min(0).max(1).default(0.5),
      y: z.number().min(0).max(1).default(0.5),
      zoom: z.number().min(0.1).max(1).default(0.8),
    }).strict()).max(3).default([]),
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
    // YouTube videos embedded in the post, for VideoObject structured data
    videos: z.array(z.object({
      youtubeId: z.string().regex(/^[\w-]{11}$/),
      title: z.string().min(1),
      uploadDate: z.string(),
      duration: z.string().regex(/^PT/).optional(),
      thumbnail: z.string().startsWith('/images/'),
    })).default([]),
    draft: z.boolean().default(false),
  }).refine((post) => !post.updatedDate || post.updatedDate >= post.date, {
    message: 'updatedDate must not precede date',
    path: ['updatedDate'],
  }),
});

export const collections = { posts };
