import type { APIRoute } from 'astro';
import { allPosts, intro, postBlock, text } from '../lib/llms';

// every post in plain Markdown, for AI assistants and answer engines
export const GET: APIRoute = async () => {
  const posts = await allPosts();
  return text(`${intro}\n${posts.map((p) => postBlock(p, true)).join('\n---\n\n')}`);
};
