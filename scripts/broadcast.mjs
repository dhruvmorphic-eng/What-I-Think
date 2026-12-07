// Emails subscribers about new posts via a Resend broadcast.
// usage: node scripts/broadcast.mjs src/content/posts/<slug>.md [more.md ...]
// env: RESEND_API_KEY, RESEND_SEGMENT_ID, RESEND_FROM (DRY_RUN=1 to print only)
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const SITE = 'https://whatithink.blog';
const { RESEND_API_KEY, RESEND_SEGMENT_ID, RESEND_FROM, DRY_RUN } = process.env;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unquote = (s = '') => s.trim().replace(/^(["'])(.*)\1$/, '$2');

function readPost(file) {
  const src = readFileSync(file, 'utf8');
  const fm = src.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) throw new Error(`no front matter in ${file}`);
  const field = (k) => unquote((fm[1].match(new RegExp(`^${k}:\\s*(.*)$`, 'm')) || [])[1]);
  return { slug: basename(file, '.md'), title: field('title'), summary: field('summary'), draft: field('draft') === 'true' };
}

async function waitLive(url) {
  for (let i = 0; i < 40; i++) {
    const res = await fetch(url, { method: 'HEAD' }).catch(() => null);
    if (res?.ok) return true;
    await new Promise((r) => setTimeout(r, 15000));
  }
  return false;
}

function email({ title, summary }, url) {
  const html = `<div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;line-height:1.6;color:#000;max-width:560px">
<p style="margin:0 0 16px;font-size:12px;opacity:.6">// new on what i think</p>
<h1 style="font-size:20px;line-height:1.3;margin:0 0 12px">${esc(title)}</h1>
<p style="margin:0 0 20px">${esc(summary)}</p>
<p style="margin:0 0 28px"><a href="${url}" style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:8px 16px">read it &rarr;</a></p>
<hr style="border:0;border-top:1px dashed #000;margin:0 0 12px">
<p style="margin:0;font-size:12px;opacity:.7">you get this because you subscribed on whatithink.blog. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#000">unsubscribe</a></p>
</div>`;
  const text = `${title}\n\n${summary}\n\nread it: ${url}\n\nunsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}`;
  return { html, text };
}

const files = process.argv.slice(2).filter((f) => f.endsWith('.md'));
if (!files.length) { console.log('no new posts, nothing to send'); process.exit(0); }
if (!DRY_RUN && (!RESEND_API_KEY || !RESEND_SEGMENT_ID || !RESEND_FROM)) {
  console.log('resend secrets not set, skipping broadcast'); process.exit(0);
}

let failed = false;
for (const file of files) {
  const post = readPost(file);
  if (post.draft) { console.log(`skip draft: ${post.slug}`); continue; }
  const url = `${SITE}/posts/${post.slug}/`;
  const { html, text } = email(post, url);
  if (DRY_RUN) { console.log(`[dry run] ${post.title}\n${url}\n${text}`); continue; }
  if (!(await waitLive(url))) { console.error(`not live after 10 min: ${url}`); failed = true; continue; }
  const res = await fetch('https://api.resend.com/broadcasts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ segment_id: RESEND_SEGMENT_ID, from: RESEND_FROM, subject: post.title, name: `post: ${post.slug}`, html, text, send: true }),
  });
  const body = await res.text();
  if (!res.ok) { console.error(`broadcast failed for ${post.slug}: ${res.status} ${body}`); failed = true; continue; }
  console.log(`sent broadcast for ${post.slug}: ${body}`);
}
process.exit(failed ? 1 : 0);
