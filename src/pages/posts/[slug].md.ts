import type { APIRoute } from 'astro';
import { allPosts, postBlock } from '../../lib/llms';

// a clean Markdown copy of each post, for AI agents and answer engines
export async function getStaticPaths() {
  return (await allPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(`# ${props.post.data.title}\n\nBy Dhruv Pradeep, whatithink.blog\n\n${postBlock(props.post, true).replace(/^## .*\n\n/, '')}`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
