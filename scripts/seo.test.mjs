import { readerMarkdown } from '../src/lib/reader.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeJsonLd, breadcrumbs, escapeXml } from '../src/lib/seo.ts';
import config from '../astro.config.mjs';

test('configured Markdown preserves highlights, escaping, code and heading anchors after Astro upgrades', async () => {
  const renderer = await config.markdown.processor.createRenderer({});
  const { code, metadata } = await renderer.render('## A useful heading\n\nBefore ==&lt;unsafe&gt; & useful== after.\n\n`==literal==`\n\n[Source](https://example.com/)');
  assert.match(code, /<mark>(?:&lt;|&#x3C;)unsafe(?:&gt;|>) (?:&amp;|&#x26;) useful<\/mark>/);
  assert.equal(code.includes('<unsafe>'), false);
  assert.match(code, /<code>==literal==<\/code>/);
  assert.match(code, /id="a-useful-heading"/);
  assert.match(code, /href="https:\/\/example.com\/"/);
  assert.equal(metadata.headings[0].slug, 'a-useful-heading');
});

test('JSON-LD preserves text without letting frontmatter escape the script element', () => {
  const data = { headline: '</ScRiPt><script>alert(1)</script> & an actual headline', quote: '"hello"' };
  const serialized = serializeJsonLd(data);
  assert.equal(serialized.includes('<'), false);
  assert.equal(serialized.includes('&'), false);
  assert.deepEqual(JSON.parse(serialized), data);
});
test('breadcrumbs have consecutive positions and absolute destinations', () => {
  const items = [{ name: 'home', url: 'https://whatithink.blog/' }, { name: 'AI', url: 'https://whatithink.blog/tags/ai/' }];
  const result = breadcrumbs(items);
  assert.deepEqual(result.itemListElement.map((item) => item.position), [1, 2]);
  assert.deepEqual(result.itemListElement.map((item) => item.item), items.map((item) => item.url));
});
test('XML escapes URLs and titles without corrupting query parameters', () => {
  assert.equal(escapeXml(`https://example.com/?a=1&b=<"'>`), 'https://example.com/?a=1&amp;b=&lt;&quot;&apos;&gt;');
});


test('specific shared topics outrank broad tags; drafts, duplicates and self links are excluded', async () => {
  const { relatedPosts } = await import('../src/lib/related.ts');
  const post = (id, tags, date = '2026-12-01', draft = false) => ({ id, data: { tags, date: new Date(date), draft } });
  const current = post('forecast', ['ai', 'vibe-coding']);
  const project = post('project', ['Vibe Coding', 'vibe-coding']);
  const general = post('general', ['ai'], '2026-12-09');
  const other = post('other', ['ai']);
  const draft = post('draft', ['vibe-coding'], '2026-12-10', true);
  assert.deepEqual(relatedPosts(current, [current, general, project, other, draft]).map(p => p.id), ['project', 'general', 'other']);
  assert.deepEqual(relatedPosts(current, [current, post('unrelated', ['politics'])]), []);
  assert.deepEqual(relatedPosts(current, [current, project], 0), []);
});

test('article images reserve intrinsic dimensions and only later images load lazily', async () => {
  const renderer = await config.markdown.processor.createRenderer({});
  const { code } = await renderer.render('![Portrait](/images/dhruv-pradeep-480.webp)\n\n![Second image](/images/dhruv-pradeep-960.webp)');
  assert.match(code, /width="480"/);
  assert.match(code, /width="960"/);
  assert.match(code, /height="600"/);
  assert.match(code, /loading="eager"/);
  assert.match(code, /loading="lazy"/);
});

test('pending Turnstile verification leaves public pages readable and interactive', async () => {
  const { readFile } = await import('node:fs/promises');
  const gate = await readFile(new URL('../src/components/HumanGate.astro', import.meta.url), 'utf8');
  const layout = await readFile(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8');
  assert.match(layout, /<\/footer>\s*<HumanGate \/>/);
  assert.doesNotMatch(gate, /document\.documentElement|navigator\.userAgent|blur\(|position:\s*fixed|aria-modal|pointer-events:\s*none/);
  assert.match(gate, /data-nosnippet/);
  assert.match(gate, /turnstile\.render/);
});

test('reader exports retain media links and quotes while leaving code alone', () => {
  const code = '```js\nif (a == b) echo("==");\n```';
  const result = readerMarkdown([
    '<figure class="tweet"><blockquote><p>A quote</p><footer><a href="https://example.com/">Source</a></footer></blockquote></figure>',
    '<div class="yt"><button>Play</button><a class="yt-link" href="https://youtu.be/example">Demo</a></div>',
    '![Image](/image.webp)', code,
  ].join('\n'), 'https://whatithink.blog');
  assert.ok(result.includes('> A quote'));
  assert.ok(result.includes('[Source](https://example.com/)'));
  assert.ok(result.includes('[Video — Demo](https://youtu.be/example)'));
  assert.ok(result.includes('![Image](https://whatithink.blog/image.webp)'));
  assert.ok(result.includes(code));
  assert.doesNotMatch(result, /<button|<figure/);
});
