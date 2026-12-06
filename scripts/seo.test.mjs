import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeJsonLd, breadcrumbs, escapeXml } from '../src/lib/seo.ts';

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
