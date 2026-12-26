// Check generated output, not just templates. Run after `npm run build`.
import assert from 'node:assert/strict';
import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const root = path.resolve('dist');
const site = 'https://whatithink.blog';
const walk = async (directory) => (await Promise.all((await readdir(directory, { withFileTypes: true })).map((entry) => entry.isDirectory() ? walk(path.join(directory, entry.name)) : path.join(directory, entry.name)))).flat();
const files = await walk(root);
const pages = files.filter((file) => file.endsWith('.html'));
const decode = (text) => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], decode(match[2])]));
const content = new Map(await Promise.all(pages.map(async (file) => [file, await readFile(file, 'utf8')])));
const canonicalPages = new Set();
const titles = new Set();
const descriptions = new Set();
const navigation = new Map();
const modifiedPosts = new Map();
let internalLinks = 0;
let newest = [];
let lastPublished = 0;
for (const [file, html] of content) {
  const route = '/' + path.relative(root, file).replace(/index\.html$/, '').replaceAll(path.sep, '/');
  const url = site + route;
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map((match) => attrs(match[0]));
  const meta = [...html.matchAll(/<meta\b[^>]*>/g)].map((match) => attrs(match[0]));
  assert.equal(links.filter((link) => link.rel === 'canonical').length, 1, `${route}: one canonical`);
  assert.equal(links.find((link) => link.rel === 'canonical').href, url, `${route}: canonical matches built route`);
  // only a topic page listing a single post may (and must) ask search engines to skip it
  const skipped = meta.find((item) => item.name === 'robots')?.content.includes('noindex');
  const listed = html.match(/class="post"/g)?.length ?? 0;
  assert.equal(skipped, route.startsWith('/tags/') && listed < 2, `${route}: indexable`);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${route}: one H1`);
  assert.match(html, /<main\b[^>]*id="main-content"/, `${route}: accessible main landmark`);
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '');
  const description = meta.find((item) => item.name === 'description')?.content;
  assert.ok(title && !titles.has(title), `${route}: unique title`);
  assert.ok(description && !descriptions.has(description), `${route}: unique description`);
  titles.add(title); descriptions.add(description);
  if (!skipped) canonicalPages.add(url);
  const scripts = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1, `${route}: one schema graph`);
  const graph = JSON.parse(scripts[0][1])['@graph'];
  assert.ok(html.includes('<a href="/">What I Think Blog</a>'), route + ': branded link home');
  if (route === '/') {
    assert.match(html, /<h1[^>]*>What I Think Blog/);
    const posts = graph.find(node => node['@type'] === 'Blog').blogPost;
    newest = posts.slice(0, 2).map(post => post.url);
    lastPublished = Math.max(...posts.map(post => Date.parse(post.datePublished)));
    assert.equal(Date.parse(posts[0].datePublished), lastPublished);
    const firstLink = html.split(/<main\b[^>]*>/)[1].match(/<a\b[^>]*href="([^"]+)"/);
    assert.equal(site + firstLink[1], newest[0], 'latest article leads homepage navigation');
  }
  const brand = 'What I Think Blog';
  assert.equal(title.split(brand).length, 2, route + ': brand appears exactly once in title');
  assert.ok(route === '/' ? title.startsWith(brand) : title.endsWith(' | ' + brand), route + ': title order');
  assert.equal(graph.find(node => node['@type'] === 'WebSite')?.name, brand);
  assert.equal(meta.find(item => item.property === 'og:site_name')?.content, brand);
  assert.equal(meta.find(item => item.property === 'og:title')?.content, title);
  assert.equal(meta.find(item => item.name === 'twitter:title')?.content, title);
  for (const link of html.matchAll(/<a\b[^>]*href="\/posts\/[^"#]+\/"[^>]*>([^<]+)<\/a>/g)) {
    assert.ok(link[1].trim() && !link[1].includes(brand), route + ': use specific article link text');
  }
  const author = graph.find((node) => node['@type'] === 'Person');
  assert.ok(author, `${route}: author entity`);
  assert.equal(author.name, 'Dhruv Pradeep');
  assert.equal(author.url, `${site}/dhruv-pradeep/`, `${route}: author points to local profile`);
  if (route === '/dhruv-pradeep/') {
    const profile = graph.find((node) => node['@type'] === 'ProfilePage');
    assert.equal(profile?.mainEntity['@id'], author['@id'], 'profile identifies the article author');
    assert.match(html, /<h1\b[^>]*>Dhruv Pradeep<\/h1>/, 'profile has a visible author heading');
    assert.ok(profile.hasPart.every((post) => post.author['@id'] === author['@id']), 'profile links the author’s writing');
  }
  if (route.startsWith('/posts/')) {
    const article = graph.find((node) => node['@type'] === 'BlogPosting');
    assert.equal(article.url, url);
    modifiedPosts.set(url, Date.parse(article.dateModified));
    const sections = article.hasPart ?? [];
    const body = html.split('class="post-body"')[1].split('</article>')[0];
    const headings = [...body.matchAll(/<h2\b[^>]*>/g)].map(match => attrs(match[0]).id).filter(Boolean);
    assert.deepEqual(sections.map(section => section.url), headings.map(id => url + '#' + id), route + ': structured sections match visible headings');
    assert.ok(sections.every(section => section.name?.trim()), route + ': section names');
    assert.equal(html.match(/class="post-summary"/g)?.length, 1, route + ': single article summary');
    assert.equal(article.isAccessibleForFree, true);
    assert.ok(article.about.length > 0 && article.about.every((topic) => topic.name && topic.url.startsWith(`${site}/tags/`)), `${route}: named topic entities`);
    const markdown = links.find((link) => link.type === 'text/markdown');
    assert.ok(markdown, `${route}: discoverable Markdown alternative`);
    const markdownBody = await readFile(path.join(root, markdown.href), 'utf8');
    assert.ok(markdownBody.includes(url) && markdownBody.includes('Dhruv Pradeep'), `${route}: Markdown canonical attribution`);
    for (const imageTag of html.matchAll(/<img\b[^>]*>/g)) {
      const image = attrs(imageTag[0]);
      if (!image.src?.startsWith('/images/')) continue;
      assert.ok(Number(image.width) > 0 && Number(image.height) > 0, `${route}: image dimensions prevent layout shift`);
      assert.ok(image.alt?.trim(), `${route}: article image has descriptive alternative text`);
    }
    assert.ok(new Date(article.dateModified) >= new Date(article.datePublished));
    assert.ok(graph.some((node) => node['@type'] === 'BreadcrumbList'));
    assert.ok(!html.includes('js-loading'), `${route}: no delayed content visibility`);
    assert.match(html, /class="post-summary"/);
    assert.ok((html.match(/class="post-body"[\s\S]*?<\/div>/)?.[0].length ?? 0) > 200, `${route}: article in static HTML`);
  }
  if (route.startsWith('/tags/') || route === '/topics/') {
    assert.ok(graph.some((node) => node['@type'] === 'CollectionPage' && node.mainEntity['@type'] === 'ItemList'));
  }
  const destinations = [...html.matchAll(/<a\b[^>]*>/g)].map(match => attrs(match[0]).href)
    .filter(Boolean).map(href => new URL(href, url)).filter(target => target.origin === site)
    .map(target => site + target.pathname);
  navigation.set(url, destinations);
  const trail = graph.find(node => node['@type'] === 'BreadcrumbList')?.itemListElement ?? [];
  for (const crumb of trail.slice(0, -1)) {
    assert.ok(destinations.includes(crumb.item), `${route}: breadcrumb parent must be linked`);
  }
  const references = [...html.matchAll(/<(?:a|img|script|link)\b[^>]*>/g)].flatMap((match) => {
    const attributes = attrs(match[0]);
    return [attributes.href, attributes.src].filter(Boolean);
  });
  references.push(meta.find((item) => item.property === 'og:image')?.content);
  for (const reference of references.filter(Boolean)) {
    const target = new URL(reference, url);
    if (target.origin !== site) continue;
    const targetPath = path.join(root, decodeURIComponent(target.pathname), target.pathname.endsWith('/') ? 'index.html' : '');
    await access(targetPath).catch(() => assert.fail(`${route}: missing local target ${reference}`));
    if (target.hash && content.has(targetPath)) {
      const ids = [...content.get(targetPath).matchAll(/\bid="([^"]+)"/g)].map((match) => decode(match[1]));
      assert.ok(ids.includes(decodeURIComponent(target.hash.slice(1))), `${route}: missing anchor ${reference}`);
    }
    internalLinks++;
  }
}
// every page has a real 1200x630 link preview, and every homepage portrait is a small upright picture
for (const [file, html] of content) {
  const preview = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]).pathname;
  const { width, height } = await sharp(path.join(root, preview)).metadata();
  assert.deepEqual([width, height], [1200, 630], `${file}: link preview size`);
  const slug = path.relative(root, file).match(/^posts\/([^/]+)\/index\.html$/)?.[1];
  if (slug) assert.equal(preview, `/og/${slug}.png`, `${slug}: has its own link preview`);
}
for (const [, src] of content.get(path.join(root, 'index.html')).matchAll(/src="(\/portraits\/[^"]+)"/g)) {
  const { width, height } = await sharp(path.join(root, src)).metadata();
  assert.deepEqual([width, height], [187, 240], `${src}: portrait size`);
}
const sitemap = await readFile(path.join(root, 'sitemap-0.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => decode(match[1]));
assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, 'sitemap has no duplicate URLs');
assert.deepEqual(new Set(sitemapUrls), canonicalPages, 'sitemap covers exactly the canonical HTML pages');
const changes = new Map([...sitemap.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>(.*?)<\/lastmod>/g)]
  .map(([, url, date]) => [decode(url), Date.parse(date)]));
for (const [url, modified] of modifiedPosts) {
  assert.equal(changes.get(url), modified, url + ': sitemap must match the article revision');
}
for (const url of canonicalPages) {
  if (url === site + '/' || url === site + '/topics/' || url.startsWith(site + '/tags/')) {
    assert.ok(changes.get(url) >= lastPublished, url + ': sitemap reflects latest publication');
  }
}
// A sitemap entry alone cannot substitute for crawlable navigation.
const reachable = new Set([site + '/']);
for (const page of reachable) {
  for (const target of navigation.get(page) ?? []) {
    if (canonicalPages.has(target)) reachable.add(target);
  }
}
assert.ok(newest.length > 0);
for (const [url, links] of navigation) {
  if (url === site + '/' || url.startsWith(site + '/tags/')) {
    for (const post of newest) {
      assert.ok(links.includes(post), url + ': missing recent post ' + post);
      if (canonicalPages.has(url)) assert.ok(changes.get(url) >= modifiedPosts.get(post), url + ': stale recent article listing');
    }
  }
}
assert.deepEqual(reachable, canonicalPages, 'every canonical page is linked from the homepage or a reachable page');
const redirects = (await readFile(path.join(root, '_redirects'), 'utf8')).split(/\r?\n/);
assert.ok(redirects.includes('/sitemap.xml /sitemap-index.xml 301'), 'usual sitemap address works');
for (const alias of ['/feed', '/feed/']) {
  assert.ok(redirects.includes(alias + ' /rss.xml 301'), alias + ': feed alias must redirect to RSS');
}
const icon = await readFile(path.join(root, 'favicon.ico'));
assert.equal(icon.readUInt16LE(2), 1, 'valid ICO image type');
assert.equal(icon.readUInt16LE(4), 2, 'ICO includes both favicon sizes');
for (const [i, size] of [32, 48].entries()) {
  const entry = 6 + 16 * i;
  const start = icon.readUInt32LE(entry + 12);
  const png = await readFile(path.join(root, 'favicon-' + size + '.png'));
  assert.ok(icon.subarray(start, start + icon.readUInt32LE(entry + 8)).equals(png), 'ICO matches ' + size + 'px icon');
}
const rss = await readFile(path.join(root, 'rss.xml'), 'utf8');
// References inside article bodies can mask a missing or malformed RSS item.
const feedLinks = [...rss.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
  const link = item.match(/<link>([^<]+)<\/link>/)?.[1];
  assert.ok(link && link.endsWith('/'), 'RSS item needs a canonical post URL');
  assert.equal(item.match(/<guid[^>]*>([^<]+)<\/guid>/)?.[1], link, 'RSS guid must match link');
  return decode(link);
});
assert.equal(new Set(feedLinks).size, feedLinks.length, 'unique RSS items');
assert.deepEqual(new Set(feedLinks), new Set([...canonicalPages].filter(url => url.startsWith(site + '/posts/'))));
assert.equal(feedLinks[0], newest[0], 'RSS leads with the newest canonical article');
const llms = await readFile(path.join(root, 'llms.txt'), 'utf8');
const full = await readFile(path.join(root, 'llms-full.txt'), 'utf8');
for (const url of canonicalPages) {
  if (url.includes('/tags/')) assert.ok(llms.includes(url), `${url}: topic map coverage`);
  if (url.includes('/posts/')) {
    assert.ok(rss.includes(url), `${url}: RSS coverage`);
    assert.ok(llms.includes(url), `${url}: llms.txt coverage`);
    assert.ok(full.includes(url), `${url}: full-text coverage`);
  }
}
assert.match(await readFile(path.join(root, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/whatithink\.blog\/sitemap-index\.xml/);
assert.match(await readFile(path.join(root, 'sitemap-index.xml'), 'utf8'), /<loc>https:\/\/whatithink\.blog\/sitemap-0\.xml<\/loc>/);
for (const url of canonicalPages) {
  if (!url.startsWith(site + '/posts/')) continue;
  const md = url.slice(0, -1) + '.md';
  assert.ok(llms.includes('](' + md + ')'), 'direct link to ' + md);
  const body = await readFile(path.join(root, new URL(md).pathname), 'utf8');
  assert.ok(body.includes('[Dhruv Pradeep](' + site + '/dhruv-pradeep/)'), md + ': author link');
  assert.doesNotMatch(body, /<button|<figure|<span id=|<div class="yt"|\]\(\//, md);
}
console.log(`SEO checks passed: ${pages.length} HTML pages, ${sitemapUrls.length} sitemap URLs, ${internalLinks} local links/assets/anchors, valid JSON-LD and feed coverage.`);
