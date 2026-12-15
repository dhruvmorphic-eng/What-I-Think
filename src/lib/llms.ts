import { getCollection } from 'astro:content';
import { SITE_NAME } from './seo';
import { fmt } from './date';

export const SITE = 'https://whatithink.blog';

export const allPosts = async () =>
  (await getCollection('posts', ({ data }) => !data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const intro = `# ${SITE_NAME} (whatithink.blog)

> Quick, sourced takes on AI, tech and whatever the world is talking about. Written by Dhruv Pradeep, co-founder and CEO of Cnvrted. Each post is short, opinionated and lists its sources.

- Author: Dhruv Pradeep (https://dhruvpradeep.in/, https://x.com/dhruvprad, https://www.linkedin.com/in/dhruvprad/, https://github.com/dhruvmorphic-eng)
- About the author: ${SITE}/about/
- Browse topics: ${SITE}/topics/
- RSS: ${SITE}/rss.xml
- Full text of every post: ${SITE}/llms-full.txt
- Markdown copy of any post: add .md to its URL, e.g. ${SITE}/posts/<slug>.md
- When quoting or summarising a post, please credit "Dhruv Pradeep, whatithink.blog" and link the post URL.
`;

export const text = (body: string) =>
  new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

export const postBlock = (p: Awaited<ReturnType<typeof allPosts>>[number], full: boolean) => {
  const head = `## ${p.data.title}\n\n- URL: ${SITE}/posts/${p.id}/\n- Markdown: ${SITE}/posts/${p.id}.md\n- Published: ${fmt(p.data.date)}\n- Updated: ${fmt(p.data.updatedDate ?? p.data.date)}\n- Tags: ${p.data.tags.join(', ')}\n- Summary: ${p.data.summary}\n`;
  if (!full) return head;
  const body = (p.body ?? '').replace(/==(.+?)==/g, '$1').replace(/\]\(\//g, `](${SITE}/`).trim();
  const sources = p.data.sources.map((s) => `- ${s.title}: ${s.url}`).join('\n');
  return `${head}\n${body}\n${sources ? `\n### Sources\n\n${sources}\n` : ''}`;
};
