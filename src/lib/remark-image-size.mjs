import path from 'node:path';
import sharp from 'sharp';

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
      node.data ??= {};
      node.data.hProperties = { ...node.data.hProperties, width, height, decoding: 'async', loading: index === 0 ? 'eager' : 'lazy' };
    }));
  };
}
