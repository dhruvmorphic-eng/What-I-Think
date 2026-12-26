import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, escapeXml, person } from '../lib/seo';
import { isThinTopic, tagSlug } from '../lib/tags';

// Use the same validated content collection as the pages, feeds and AI text exports.
// Base lastmod on changes to visible content, never the deployment clock.
export const GET: APIRoute = async () => {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  const tagged = (tag: string) => posts.filter((p) => p.data.tags.map(tagSlug).includes(tag));
  const tags = [...new Set(posts.flatMap((p) => p.data.tags.map(tagSlug)))].filter((tag) => !isThinTopic(tagged(tag).length)).sort();
  const modified = (post: typeof posts[number]) => post.data.updatedDate ?? post.data.date;
  const latest = (dates: Date[]) => dates.length
    ? new Date(Math.max(...dates.map((date) => date.valueOf()))).toISOString()
    : undefined;
  // Publication changes topic counts and the latest-post links on every archive.
  // The two latest titles also appear on archives outside their own topics.
  const published = posts.map((p) => p.data.date);
  // Dhruv's page features the five newest articles and a bio revised Dec 26.
  const featured = [...posts].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf()).slice(0, 5);
  const recent = featured.slice(0, 2).map(modified);
  const pages: { path: string; modified?: string; images?: string[] }[] = [
    { path: '', modified: latest(posts.map(modified)) },
    { path: 'dhruv-pradeep/', images: person.image.map((i) => i.url), modified: latest([new Date('2026-12-26T12:00:00+05:30'), ...featured.map(modified)]) },
    { path: 'topics/', modified: latest(published) },
    { path: 'brand/', modified: new Date('2026-12-24').toISOString() },
    ...posts.map((p) => ({ path: `posts/${p.id}/`, modified: modified(p).toISOString() })),
    ...tags.map((tag) => ({
      path: `tags/${tag}/`,
      modified: latest([...recent, ...tagged(tag).map(modified)]),
    })),
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${pages.map((p) => `<url><loc>${escapeXml(`${SITE}${p.path}`)}</loc>${p.modified ? `<lastmod>${p.modified}</lastmod>` : ''}${(p.images ?? []).map((i) => `<image:image><image:loc>${escapeXml(i)}</image:loc></image:image>`).join('')}</url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
