import type { APIRoute } from 'astro';
import { allPosts, intro, text } from '../lib/llms';

// a short map of the site for AI assistants and answer engines (llmstxt.org)
export const GET: APIRoute = async () => {
  const posts = await allPosts();
  return text(`${intro}\n## Posts\n\n${posts.map((p) => `- [${p.data.title}](https://whatithink.blog/posts/${p.id}/): ${p.data.summary}`).join('\n')}\n`);
};
