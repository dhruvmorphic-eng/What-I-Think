import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, escapeXml } from '../lib/seo';
import { tagSlug } from '../lib/tags';

// Use the same validated content collection as the pages, feeds and AI text exports.
// Do not invent modification dates for evergreen navigation/about pages.
export const GET: APIRoute = async () => {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  const tags = [...new Set(posts.flatMap((p) => p.data.tags.map(tagSlug)))].sort();
  const newest = posts.length ? new Date(Math.max(...posts.map((p) => (p.data.updatedDate ?? p.data.date).valueOf()))).toISOString() : undefined;
  const pages: { path: string; modified?: string }[] = [
    { path: '', modified: newest }, { path: 'about/' }, { path: 'topics/' },
    ...posts.map((p) => ({ path: `posts/${p.id}/`, modified: (p.data.updatedDate ?? p.data.date).toISOString() })),
    ...tags.map((tag) => ({ path: `tags/${tag}/` })),
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${escapeXml(`${SITE}${p.path}`)}</loc>${p.modified ? `<lastmod>${p.modified}</lastmod>` : ''}</url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
