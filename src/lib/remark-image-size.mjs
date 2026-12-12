import path from 'node:path';
import sharp from 'sharp';
import { existsSync } from 'node:fs';

// must match scripts/images.mjs
const WIDTHS = [480, 720, 1080, 1360];

// Reserve the real space for local article images before they load. The first
// image may be above the fold; defer only subsequent images.
export default function remarkImageSize() {
  return async (tree) => {
    const images = [];
    const visit = (node) => {
      if (node.type === 'image' && node.url.startsWith('/images/')) images.push(node);
      for (const child of node.children ?? []) visit(child);
    };
    visit(tree);
    await Promise.all(images.map(async (node, index) => {
      const root = path.resolve('public');
      const file = path.resolve(root, '.' + decodeURIComponent(new URL(node.url, 'https://whatithink.blog').pathname));
      if (!file.startsWith(root + path.sep)) throw new Error(`Invalid image path: ${node.url}`);
      const { width, height } = await sharp(file).metadata();
      // smaller WebP copies made by scripts/images.mjs, so phones download ~480px, not 2000px
      const base = path.basename(file).replace(/\.[^.]+$/, '');
      const sizes = WIDTHS.filter((w) => w < width && existsSync(path.join(root, '_img', `${base}-${w}.webp`)));
      const srcset = [...sizes.map((w) => `/_img/${base}-${w}.webp ${w}w`), `${node.url} ${width}w`].join(', ');
      node.data ??= {};
      node.data.hProperties = {
        ...node.data.hProperties, width, height, decoding: 'async',
        ...(sizes.length && { srcset, sizes: '(max-width: 720px) calc(100vw - 32px), 680px' }),
        ...(index === 0 ? { loading: 'eager', fetchpriority: 'high' } : { loading: 'lazy' }),
      };
    }));
  };
}
