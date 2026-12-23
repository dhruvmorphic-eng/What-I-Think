import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { homeImage } from '../og/render';

// the homepage preview carries the three newest portraits
export const GET: APIRoute = async () => {
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return new Response(new Uint8Array(await homeImage(posts.flatMap((post) => post.data.portraits).slice(0, 3))), { headers: { 'Content-Type': 'image/png' } });
};
