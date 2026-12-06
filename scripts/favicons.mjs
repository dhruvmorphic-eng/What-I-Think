// Grabs a small favicon for every source domain used in posts and saves it as
// public/favicons/<hostname>.webp. Skips ones that already exist. Never fails the build.
import { readdir, readFile, access, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const POSTS = 'src/content/posts';
const OUT = 'public/favicons';
await mkdir(OUT, { recursive: true });
const SIZE = 32; // stored at 2x, shown at 16px

const files = (await readdir(POSTS)).filter((f) => f.endsWith('.md'));
const hosts = new Set();
for (const f of files) {
  const text = await readFile(path.join(POSTS, f), 'utf8');
  for (const m of text.matchAll(/^\s*url:\s*(\S+)/gm)) {
    try { hosts.add(new URL(m[1].replace(/^["']|["']$/g, '')).hostname.replace(/^www\./, '')); } catch {}
  }
}

const exists = (p) => access(p).then(() => true, () => false);

for (const host of hosts) {
  const out = path.join(OUT, `${host}.webp`);
  if (await exists(out)) continue;
  try {
    const res = await fetch(`https://www.google.com/s2/favicons?domain=${host}&sz=64`, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await sharp(buf).resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90 }).toFile(out);
    console.log(`favicon: ${host}`);
  } catch (e) {
    console.warn(`favicon: skipped ${host} (${e.message})`);
  }
}
