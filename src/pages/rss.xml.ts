import { SITE_DESCRIPTION, SITE_NAME } from '../lib/seo';
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import MarkdownIt from 'markdown-it';
import sanitizeHtml from 'sanitize-html';
import { leadImage } from '../lib/post-image';
import { readerMarkdown } from '../lib/reader';

const md = new MarkdownIt({ html: true, linkify: true });
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// A hello for anyone who opens the raw file. XML comments can't contain a double hyphen.
const BANNER = `<!--

          _           _     _   _   _     _       _
__      _| |__   __ _| |_  (_) | |_| |__ (_)_ __ | | __
\\ \\ /\\ / / '_ \\ / _\` | __| | | | __| '_ \\| | '_ \\| |/ /
 \\ V  V /| | | | (_| | |_  | | | |_| | | | | | | |   <
  \\_/\\_/ |_| |_|\\__,_|\\__| |_|  \\__|_| |_|_|_| |_|_|\\_\\

  This is an RSS feed. Paste its address into a feed reader to follow the blog.
  The good-looking version: https://whatithink.blog/feed/

-->`;

// Feed readers drop the click-to-play button, so link the video's thumbnail instead.
const videoLinks = (body: string) => body.replace(
  /<div class="yt"[^>]*>[\s\S]*?<img src="([^"]+)"[^>]*?alt="([^"]*)"[\s\S]*?<a class="yt-link" href="([^"]+)">([^<]+)<\/a>\s*<\/div>/g,
  '<p><a href="$3"><img src="$1" alt="$2"></a></p>\n<p><a href="$3">$4</a></p>');

export async function GET(context: APIContext) {
  const site = context.site!.toString().replace(/\/$/, '');
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  const response = await rss({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    site: context.site!,
    xmlns: { content: 'http://purl.org/rss/1.0/modules/content/', dc: 'http://purl.org/dc/elements/1.1/', atom: 'http://www.w3.org/2005/Atom', media: 'http://search.yahoo.com/mrss/' },
    items: posts.map((p) => {
      const body = md.render(readerMarkdown(videoLinks(p.body ?? ''), site)).replace(/(src|href)="\/(?!\/)/g, `$1="${site}/`);
      const sources = p.data.sources?.length
        ? `<h3>Sources</h3><ul>${p.data.sources
            .map((s) => `<li><a href="${esc(s.url)}">${esc(s.title)}</a></li>`)
            .join('')}</ul>`
        : '';
      const foot = `<hr><p><a href="${site}/posts/${p.id}/">Read on ${SITE_NAME}</a></p>`;
      const image = leadImage(p.body);
      return {
        title: p.data.title,
        description: p.data.summary,
        pubDate: p.data.date,
        link: `/posts/${p.id}/`,
        categories: p.data.tags,
        customData: `<dc:creator>Dhruv Pradeep</dc:creator>${image ? `<media:content url="${site}${image}" medium="image"/>` : ''}`,
        content: sanitizeHtml(body + sources + foot, {
          allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'h3']),
          allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt'] },
        }),
      };
    }),
    customData: `<language>en</language><atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml"/><image><url>${site}/apple-touch-icon.png</url><title>${SITE_NAME}</title><link>${site}/</link></image>`,
  });
  const xml = (await response.text()).replace('?>', `?>\n${BANNER}\n`);
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
