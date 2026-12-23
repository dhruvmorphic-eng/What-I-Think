import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { postImage } from '../../og/render';
import { day, thinkOf } from '../../lib/thoughts';

export async function getStaticPaths() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Awaited<ReturnType<typeof getCollection<'posts'>>>[number] };
  return new Response(new Uint8Array(await postImage(thinkOf(post), day(post.data.date), post.data.sources, post.data.subject)), {
    headers: { 'Content-Type': 'image/png' },
  });
};
