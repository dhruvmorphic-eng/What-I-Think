import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeJsonLd, breadcrumbs, escapeXml } from '../src/lib/seo.ts';
import config from '../astro.config.mjs';

test('article images reserve space, keep the first image eager, and defer subsequent images', async () => {
  const renderer = await config.markdown.processor.createRenderer({});
  const { code } = await renderer.render('![First](/images/pqc-anthropic-joint-statement.webp)\n\n![Second](/images/pqc-musk-nsa-advisory.webp)');
  const images = [...code.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]);
  assert.equal(images.length, 2);
  for (const image of images) {
    assert.match(image, /width="[1-9]\d*"/);
    assert.match(image, /height="[1-9]\d*"/);
    assert.match(image, /decoding="async"/);
  }
  assert.match(images[0], /loading="eager"/);
  assert.match(images[1], /loading="lazy"/);
});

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
