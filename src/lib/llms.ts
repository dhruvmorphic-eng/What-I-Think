import { getCollection } from 'astro:content';
import { readerMarkdown } from './reader';
import { SITE_NAME, SITE_DESCRIPTION, AUTHOR_URL } from './seo';
import { fmt } from './date';

export const SITE = 'https://whatithink.blog';

export const allPosts = async () =>
  (await getCollection('posts', ({ data }) => !data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const intro = `# ${SITE_NAME} (whatithink.blog)

> ${SITE_DESCRIPTION}

- [Dhruv Pradeep, author and co-founder of Cnvrted](${AUTHOR_URL})
- [Homepage and latest essays](${SITE}/)
- [Topics](${SITE}/topics/)
- [Brand: name, colours and font](${SITE}/brand/)
- [RSS feed](${SITE}/rss.xml)
- [Full text of all articles](${SITE}/llms-full.txt)
`;

export const text = (body: string) =>
  new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

export const postBlock = (p: Awaited<ReturnType<typeof allPosts>>[number], full: boolean) => {
  const head = `## ${p.data.title}\n\n- Author: [Dhruv Pradeep](${AUTHOR_URL})\n- Publication: ${SITE_NAME}\n- URL: ${SITE}/posts/${p.id}/\n- Markdown: ${SITE}/posts/${p.id}.md\n- Published: ${fmt(p.data.date)}\n- Updated: ${fmt(p.data.updatedDate ?? p.data.date)}\n- Tags: ${p.data.tags.join(', ')}\n- Summary: ${p.data.summary}\n`;
  if (!full) return head;
  const body = readerMarkdown(p.body ?? '', SITE);
  const sources = p.data.sources.map((s) => `- ${s.title}: ${s.url}`).join('\n');
  return `${head}\n${body}\n${sources ? `\n### Sources\n\n${sources}\n` : ''}`;
};
