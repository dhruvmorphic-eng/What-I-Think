import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { postImage } from '../../og/render';
import { fmt } from '../../lib/date';

export async function getStaticPaths() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export const GET: APIRoute = ({ props }) => {
  const { post } = props as { post: Awaited<ReturnType<typeof getCollection<'posts'>>>[number] };
  return new Response(new Uint8Array(postImage(post.data.title, fmt(post.data.date))), {
    headers: { 'Content-Type': 'image/png' },
  });
};
