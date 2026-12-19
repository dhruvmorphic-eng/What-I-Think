import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, escapeXml } from '../lib/seo';
import { tagSlug } from '../lib/tags';

// Use the same validated content collection as the pages, feeds and AI text exports.
// Base lastmod on changes to visible content, never the deployment clock.
export const GET: APIRoute = async () => {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  const tags = [...new Set(posts.flatMap((p) => p.data.tags.map(tagSlug)))].sort();
  const modified = (post: typeof posts[number]) => post.data.updatedDate ?? post.data.date;
  const latest = (dates: Date[]) => dates.length
    ? new Date(Math.max(...dates.map((date) => date.valueOf()))).toISOString()
    : undefined;
  // Publication changes topic counts and the latest-post links on every archive.
  // An edit changes the listings for the article's own topics.
  const published = posts.map((p) => p.data.date);
  // About features the five newest articles and the author bio revised Dec 16.
  const featured = [...posts].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf()).slice(0, 5);
  const pages: { path: string; modified?: string }[] = [
    { path: '', modified: latest(posts.map(modified)) },
    { path: 'about/', modified: latest([new Date('2026-12-16'), ...featured.map(modified)]) },
    { path: 'topics/', modified: latest(published) },
    { path: 'feed/', modified: latest(posts.map(modified)) },
    ...posts.map((p) => ({ path: `posts/${p.id}/`, modified: modified(p).toISOString() })),
    ...tags.map((tag) => ({
      path: `tags/${tag}/`,
      modified: latest([...published, ...posts.filter((p) => p.data.tags.map(tagSlug).includes(tag)).map(modified)]),
    })),
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${escapeXml(`${SITE}${p.path}`)}</loc>${p.modified ? `<lastmod>${p.modified}</lastmod>` : ''}</url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
