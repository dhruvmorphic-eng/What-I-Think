import type { CollectionEntry } from 'astro:content';

// the post's claim, worded to follow "I think"
export const thinkOf = (post: CollectionEntry<'posts'>) => post.data.think ?? post.data.title;
export const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
