// Lead pictures redrawn as 1-bit dots (ordered dithering), for the printout on /feed/.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { leadImage } from '../../lib/post-image';

const W = 300, H = 150;
const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21],
];

export async function getStaticPaths() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.filter((p) => leadImage(p.body))
    .map((p) => ({ params: { id: p.id }, props: { image: leadImage(p.body)! } }));
}

export const GET: APIRoute = async ({ props }) => {
  const px = await sharp(`public${props.image}`).flatten({ background: '#fff' })
    .resize(W, H, { fit: 'cover', position: 'attention' }).grayscale().normalise().raw().toBuffer();
  const channels = px.length / (W * H);
  const out = Buffer.alloc(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    out[y * W + x] = px[(y * W + x) * channels] > (BAYER[y % 8][x % 8] + 0.5) * 4 ? 255 : 0;
  }
  const png = await sharp(out, { raw: { width: W, height: H, channels: 1 } })
    .png({ palette: true, colours: 2, dither: 0, compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
