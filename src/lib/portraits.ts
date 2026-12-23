import path from 'node:path';
import sharp from 'sharp';
import type { CollectionEntry } from 'astro:content';

export type Portrait = CollectionEntry<'posts'>['data']['portraits'][number];
export const WIDTH = 187;
export const HEIGHT = 240;

// one black-and-white crop from a picture in public/images/, as set in the post's front matter
export async function portrait({ image, x, y, zoom }: Portrait, scale = 1): Promise<Buffer> {
  const picture = sharp(path.join(process.cwd(), 'public', image));
  const { width, height } = await picture.metadata().catch(() => { throw new Error(`Portrait picture not found: public${image}`); });
  const h = Math.round(Math.min(height * zoom, width * HEIGHT / WIDTH));
  const w = Math.min(width, Math.round(h * WIDTH / HEIGHT));
  const inside = (centre: number, size: number, full: number) => Math.max(0, Math.min(full - size, Math.round(full * centre - size / 2)));
  return picture
    .extract({ left: inside(x, w, width), top: inside(y, h, height), width: w, height: h })
    .resize(WIDTH * scale, HEIGHT * scale, { fit: 'cover' })
    .flatten({ background: '#fff' })
    .grayscale()
    .linear(1.04, -26) // whites stay a shade darker than the page, so every crop keeps its edge
    .webp({ quality: 82 })
    .toBuffer();
}
