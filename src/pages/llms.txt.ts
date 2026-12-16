import { tagSlug } from '../lib/tags';
import { topicFor } from '../lib/topics';
import type { APIRoute } from 'astro';
import { allPosts, intro, SITE, text } from '../lib/llms';

// a short map of the site for AI assistants and answer engines (llmstxt.org)
export const GET: APIRoute = async () => {
  const posts = await allPosts();
  const topics = [...new Set(posts.flatMap(post => post.data.tags.map(tagSlug)))].sort()
    .map(slug => `- [${topicFor(slug).title}](${SITE}/tags/${slug}/)`).join('\n');
  return text(`${intro}\n## Posts\n\n${posts.map((p) => `- [${p.data.title}](${SITE}/posts/${p.id}/) — ${p.data.date.toISOString().slice(0, 10)} · [Markdown](${SITE}/posts/${p.id}.md)\n  ${p.data.summary}`).join('\n')}\n\n## Topics\n\n${topics}\n`);
};
