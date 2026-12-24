// Makes every icon file and the brand page's PNG downloads from the two drawings in public/brand.
// Run it by hand after changing a drawing: node scripts/icons.mjs
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const icon = await readFile('public/brand/icon.svg', 'utf8');
const name = await readFile('public/brand/whatithink-blog.svg');
const png = (svg, width, density = 600) => sharp(Buffer.from(svg), { density }).resize({ width }).png().toBuffer();

// browser tabs get the face alone, filling the square on a see-through background
const face = icon.replace('viewBox="0 0 180 180"', 'viewBox="30 30 120 120"').replace(/<rect width="180"[^>]*>/, '');
const tabs = await Promise.all([32, 48].map(async (size) => ({ size, data: await png(face, size) })));
for (const { size, data } of tabs) await writeFile(`public/favicon-${size}.png`, data);

// favicon.ico is a small index followed by the same two PNGs
const head = Buffer.alloc(6 + 16 * tabs.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(tabs.length, 4);
let start = head.length;
tabs.forEach(({ size, data }, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(data.length, at + 8);
  head.writeUInt32LE(start, at + 12);
  start += data.length;
});
await writeFile('public/favicon.ico', Buffer.concat([head, ...tabs.map((tab) => tab.data)]));

await writeFile('public/apple-touch-icon.png', await png(icon, 180));
await writeFile('public/brand/icon.png', await png(icon, 1024));
await writeFile('public/brand/whatithink-blog.png', await png(name, 2400, 72));
