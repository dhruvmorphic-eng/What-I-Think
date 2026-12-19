import { SITE, SITE_DESCRIPTION, SITE_NAME } from './seo';
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import MarkdownIt from 'markdown-it';
import sanitizeHtml from 'sanitize-html';
import { leadImage } from './post-image';
import { readerMarkdown } from './reader';

const md = new MarkdownIt({ html: true, linkify: true });
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// A hello for anyone who opens the raw file. XML comments can't contain a double hyphen.
const BANNER = `<!--

          _           _     _   _   _     _       _
__      _| |__   __ _| |_  (_) | |_| |__ (_)_ __ | | __
\\ \\ /\\ / / '_ \\ / _\` | __| | | | __| '_ \\| | '_ \\| |/ /
 \\ V  V /| | | | (_| | |_  | | | |_| | | | | | | |   <
  \\_/\\_/ |_| |_|\\__,_|\\__| |_|  \\__|_| |_|_|_| |_|_|\\_\\

  This is the RSS feed: every post, in full. No email, no algorithm.
  Paste https://whatithink.blog/rss.xml into any feed reader, or open it in one:

  Feedly          https://feedly.com/i/subscription/feed%2Fhttps%3A%2F%2Fwhatithink.blog%2Frss.xml
  Inoreader       https://www.inoreader.com/feed/https%3A%2F%2Fwhatithink.blog%2Frss.xml
  The Old Reader  https://theoldreader.com/feeds/subscribe?url=https%3A%2F%2Fwhatithink.blog%2Frss.xml

-->`;

// Feed readers drop the click-to-play button, so link the video's thumbnail instead.
const videoLinks = (body: string) => body.replace(
  /<div class="yt"[^>]*>[\s\S]*?<img src="([^"]+)"[^>]*?alt="([^"]*)"[\s\S]*?<a class="yt-link" href="([^"]+)">([^<]+)<\/a>\s*<\/div>/g,
  '<p><a href="$3"><img src="$1" alt="$2"></a></p>\n<p><a href="$3">$4</a></p>');

const unescape = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

// Article HTML as readable CDATA, one block per line, instead of a wall of &lt;p&gt;.
const article = (escaped: string) => `<![CDATA[\n${unescape(escaped)
  .replace(/(<\/(?:p|h[1-6]|ul|ol|li|blockquote|pre)>|<(?:ul|ol|blockquote)>|<hr ?\/?>)(?=<)/g, '$1\n')
  .replace(/]]>/g, ']]]]><![CDATA[>').trim()}\n]]>`;

// One element per line, indented. Runs while article HTML is still escaped, so every < is a feed tag.
function pretty(xml: string) {
  const tokens = xml.match(/<[^>]+>|[^<]+/g) ?? [];
  const lines: string[] = [];
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tag = tokens[i];
    if (tag.startsWith('</')) depth--;
    const pad = '  '.repeat(depth);
    if (!tag.startsWith('<')) { if (tag.trim()) lines.push(pad + tag.trim()); continue; }
    if (tokens[i + 1] && !tokens[i + 1].startsWith('<')) {
      const text = tag === '<content:encoded>' ? article(tokens[i + 1])
        : tokens[i + 1].replace(/&apos;/g, "'").replace(/&quot;/g, '"'); // only needed inside attributes
      lines.push(pad + tag + text + tokens[i + 2]);
      i += 2;
      continue;
    }
    lines.push(pad + (tag.startsWith('<rss') ? tag.replace(/ xmlns/g, '\n  xmlns') : tag));
    if (!/^<[/?]|\/>$/.test(tag)) depth++;
  }
  return lines.join('\n');
}

// The whole feed file, formatted to be readable when someone opens /rss.xml.
export async function feedXml() {
  const site = SITE.replace(/\/$/, '');
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  const response = await rss({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    site: SITE,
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
  const [declaration, body] = (await response.text()).split(/(?<=\?>)/);
  return `${declaration}\n${BANNER}\n${pretty(body)}\n`;
}
