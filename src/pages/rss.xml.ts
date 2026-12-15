import { SITE_NAME } from '../lib/seo';
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import MarkdownIt from 'markdown-it';
import sanitizeHtml from 'sanitize-html';

const md = new MarkdownIt({ html: true, linkify: true });
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET(context: APIContext) {
  const site = context.site!.toString().replace(/\/$/, '');
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  return rss({
    title: SITE_NAME,
    description: 'quick takes on whatever the world is talking about. by Dhruv Pradeep.',
    site: context.site!,
    xmlns: { content: 'http://purl.org/rss/1.0/modules/content/', dc: 'http://purl.org/dc/elements/1.1/' },
    items: posts.map((p) => {
      const body = md.render(p.body ?? '').replace(/(src|href)="\/(?!\/)/g, `$1="${site}/`);
      const sources = p.data.sources?.length
        ? `<h3>Sources</h3><ul>${p.data.sources
            .map((s) => `<li><a href="${esc(s.url)}">${esc(s.title)}</a></li>`)
            .join('')}</ul>`
        : '';
      const foot = `<hr><p><a href="${site}/posts/${p.id}/">Read on ${SITE_NAME}</a></p>`;
      return {
        title: p.data.title,
        description: p.data.summary,
        pubDate: p.data.date,
        link: `/posts/${p.id}/`,
        categories: p.data.tags,
        customData: '<dc:creator>Dhruv Pradeep</dc:creator>',
        content: sanitizeHtml(body + sources + foot, {
          allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'h3']),
          allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt'] },
        }),
      };
    }),
    customData: '<language>en</language>',
  });
}
