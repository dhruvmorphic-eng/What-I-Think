import path from 'node:path';
import sharp from 'sharp';

// Reserve image space in static HTML; never fetch remote content during builds.
export default function rehypeImageLayout() {
  return async (tree) => {
    const images = [];
    const walk = (node) => {
      if (node.type === 'element' && node.tagName === 'img') images.push(node);
      node.children?.forEach(walk);
    };
    walk(tree);
    const publicRoot = path.resolve('public');
    await Promise.all(images.map(async (node, index) => {
      const props = node.properties;
      if (typeof props.src !== 'string' || !props.src.startsWith('/') || props.src.startsWith('//')) return;
      const file = path.resolve(publicRoot, `.${decodeURIComponent(props.src.split(/[?#]/)[0])}`);
      if (!file.startsWith(publicRoot + path.sep)) throw new Error(`Image escapes public directory: ${props.src}`);
      const { width, height } = await sharp(file).metadata();
      if (!width || !height) throw new Error(`Missing image dimensions: ${props.src}`);
      props.width = width;
      props.height = height;
      props.decoding = 'async';
      // The first image may be above the fold. Defer only subsequent images.
      props.loading ??= index === 0 ? 'eager' : 'lazy';
    }));
  };
}
