import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { portrait, type Portrait } from '../../lib/portraits';

// /portraits/<slug>-1.webp and so on, one per entry in the post's "portraits"
export async function getStaticPaths() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.flatMap((post) => post.data.portraits.map((crop, i) => ({ params: { name: `${post.id}-${i + 1}` }, props: { crop } })));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await portrait((props as { crop: Portrait }).crop)), { headers: { 'Content-Type': 'image/webp' } });
