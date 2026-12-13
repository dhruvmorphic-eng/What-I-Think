import { tagSlug } from '../lib/tags';
import { topicFor } from '../lib/topics';
import type { APIRoute } from 'astro';
import { allPosts, intro, text } from '../lib/llms';

// a short map of the site for AI assistants and answer engines (llmstxt.org)
export const GET: APIRoute = async () => {
  const posts = await allPosts();
  const topics = [...new Set(posts.flatMap(post => post.data.tags.map(tagSlug)))].sort()
    .map(slug => `- [${topicFor(slug).title}](https://whatithink.blog/tags/${slug}/)`).join('\n');
  return text(`${intro}\n## Posts\n\n${posts.map((p) => `- [${p.data.title}](https://whatithink.blog/posts/${p.id}/): ${p.data.summary}`).join('\n')}\n\n## Topics\n\n${topics}\n`);
};
