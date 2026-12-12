// Makes smaller WebP copies of every article image so phones and laptops only
// download the size they show: public/_img/<name>-<width>.webp. The article
// column is 680px, so 1360px covers 2x screens. Skips copies that are up to date.
import { readdir, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const WIDTHS = [480, 720, 1080, 1360];
const SRC = 'public/images';
const OUT = 'public/_img';
await mkdir(OUT, { recursive: true });

let made = 0;
for (const file of await readdir(SRC)) {
  if (!/\.(webp|png|jpe?g)$/i.test(file)) continue;
  const src = path.join(SRC, file);
  const { width } = await sharp(src).metadata();
  const base = file.replace(/\.[^.]+$/, '');
  const mtime = (await stat(src)).mtimeMs;
  for (const w of WIDTHS) {
    if (w >= width) continue;
    const out = path.join(OUT, `${base}-${w}.webp`);
    try { if ((await stat(out)).mtimeMs >= mtime) continue; } catch {}
    await sharp(src).resize({ width: w }).webp({ quality: 78, effort: 6 }).toFile(out);
    made++;
  }
}
console.log(`images: ${made} resized copies written to ${OUT}`);
