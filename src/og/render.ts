// Renders 1200x630 link-preview (Open Graph) images as PNG at build time.
// Each one is a line of the homepage poem: "I think", then the post's claim stepping to the right,
// with the post's portraits. Colours and typeface match src/styles/global.css; when the look
// changes, bump ?v= in src/layouts/Base.astro so X and LinkedIn fetch the new picture.
import { Resvg } from '@resvg/resvg-js';
import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';
import { portrait, type Portrait } from '../lib/portraits';

const W = 1200;
const H = 630;
const PAD = 72;
const BG = '#fbf7f4';
const FG = '#1d1a18';
const SOFT = '#6d6763';
const LINE = '#e3dcd7';
const FACE = 'EB Garamond';
const TRACK = -0.03;
const font = { fontFiles: [path.join(process.cwd(), 'src/og/fonts/EBGaramond-Regular.ttf')], loadSystemFonts: false, defaultFontFamily: FACE };

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const type = (x: number, y: number, size: number, fill: string, words: string, extra = '') =>
  `<text x="${x}" y="${y}" font-family="${FACE}" font-size="${size}" fill="${fill}" ${extra}>${esc(words)}</text>`;

const tight = (size: number) => `letter-spacing="${size * TRACK}"`;

// advance width at 1px, measured between two full stops so spaces count too
const widths = new Map<string, number>();
const ink = (words: string) => {
  const box = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="9000" height="300">${type(100, 200, 100, '#000', words, tight(100))}</svg>`, { font }).getBBox();
  return (box?.width ?? 0) / 100;
};
function width(words: string): number {
  if (!widths.has(words)) widths.set(words, ink(`.${words}.`) - ink('..'));
  return widths.get(words)!;
}

function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(next) > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

function png(svg: string): Promise<Buffer> {
  const image = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${svg}</svg>`, { font }).render().asPng();
  return sharp(image).png({ palette: true, colours: 200, quality: 95, effort: 8 }).toBuffer();
}

// same overlapping favicon stack as the post list, drawn into the image
const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');
async function sourceStack(sources: { url: string }[], cy: number): Promise<string> {
  const hosts = [...new Set(sources.map((s) => host(s.url)))];
  if (!hosts.length) return '';
  const MAX = 8, R = 22, STEP = 34, ICON = 26;
  const icons: string[] = [];
  for (const h of hosts.slice(0, MAX)) {
    const file = path.join(process.cwd(), 'public/favicons', `${h}.webp`);
    if (!fs.existsSync(file)) continue;
    const png = await sharp(file).resize(64, 64).png().toBuffer();
    icons.push(`data:image/png;base64,${png.toString('base64')}`);
  }
  const more = hosts.length - Math.min(hosts.length, MAX);
  const count = icons.length + (more > 0 ? 1 : 0);
  let x = PAD + R + STEP * (count - 1);
  let out = '';
  // draw right to left so the first icon sits on top
  if (more > 0) {
    out += `<circle cx="${x}" cy="${cy}" r="${R}" fill="#fff" stroke="${BG}" stroke-width="2"/>
      <text x="${x}" y="${cy + 7}" text-anchor="middle" font-family="${FACE}" font-size="19" fill="${FG}">+${more}</text>`;
    x -= STEP;
  }
  for (let i = icons.length - 1; i >= 0; i--, x -= STEP) {
    out += `<circle cx="${x}" cy="${cy}" r="${R}" fill="#fff" stroke="${BG}" stroke-width="2"/>
      <image href="${icons[i]}" x="${x - ICON / 2}" y="${cy - ICON / 2}" width="${ICON}" height="${ICON}"/>`;
  }
  const n = sources.length;
  const tx = PAD + R * 2 + STEP * (count - 1) + 18;
  out += `<text x="${tx}" y="${cy + 9}" font-family="${FACE}" font-size="31" fill="${SOFT}">${n} ${n === 1 ? 'source' : 'sources'}</text>`;
  return out;
}

// official logo of the post's subject, top right
type Subject = { name: string; wordmark: string; icon?: string };
async function dataUri(publicPath: string, height: number): Promise<{ uri: string; w: number; h: number }> {
  const file = path.join(process.cwd(), 'public', publicPath);
  const buf = await sharp(file, { density: 300 }).resize({ height }).png().toBuffer();
  const meta = await sharp(buf).metadata();
  return { uri: `data:image/png;base64,${buf.toString('base64')}`, w: meta.width!, h: meta.height! };
}
async function subjectLogo(subject: Subject): Promise<string> {
  const word = await dataUri(subject.wordmark, 50);
  let x = W - PAD - word.w;
  let out = `<image href="${word.uri}" x="${x}" y="72" width="${word.w}" height="${word.h}"/>`;
  if (subject.icon) {
    const icon = await dataUri(subject.icon, 76);
    x -= icon.w + 18;
    out += `<image href="${icon.uri}" x="${x}" y="58" width="${icon.w}" height="${icon.h}"/>`;
  }
  return out;
}

async function portraitRow(portraits: Portrait[]): Promise<string> {
  const h = 176, w = Math.round(h * 187 / 240), gap = 14;
  const left = W - PAD - portraits.length * w - (portraits.length - 1) * gap;
  const pictures = await Promise.all(portraits.map(async (p) => (await sharp(await portrait(p, 2)).png().toBuffer()).toString('base64')));
  return pictures.map((data, i) => `<image href="data:image/png;base64,${data}" x="${left + i * (w + gap)}" y="56" width="${w}" height="${h}"/>`).join('');
}

type Card = { think: string; date: string; sources?: { url: string }[]; subject?: Subject; portraits?: Portrait[] };
export async function postImage({ think, date, sources = [], subject, portraits = [] }: Card): Promise<Buffer> {
  const stack = await sourceStack(sources, H - 66);
  // the company logo or the portraits sit top right, level with "I think"
  const corner = subject ? await subjectLogo(subject) : portraits.length ? await portraitRow(portraits) : '';
  const floor = H - 122;
  const start = corner ? 240 : 56;
  // the biggest size whose stepped lines fit the width and the height
  let size = 122;
  let lines: string[] = [];
  const step = () => size * .55;
  const fits = () => lines.length <= 3 && lines.every((l, i) => width(l) * size + i * step() <= W - PAD * 2)
    && (corner ? start + lines.length * size * 1.08 : start + (lines.length + 1) * size * 1.08) <= floor - 28;
  do {
    size -= 2;
    // every line has to clear the deepest step, so the text keeps its shape
    lines = wrap(think, (W - PAD * 2 - step() * 1.5) / size);
  } while (size > 50 && !fits());
  // even out the lines so no word is left alone at the end
  for (let max = Math.max(...lines.map(width)); max > 2; max -= .1) {
    const tighter = wrap(think, max);
    if (tighter.length > lines.length || tighter.some((l) => width(l) > max)) break;
    lines = tighter;
  }
  const lh = size * 1.08;
  const block = (lines.length + (corner ? 0 : 1)) * lh;
  const first = start + (floor - start - block) / 2 + size * .82;
  const says = corner ? type(PAD, 56 + size * .82, size, SOFT, 'I think', tight(size)) : type(PAD, first, size, SOFT, 'I think', tight(size));
  return png(`${corner}${says}
  ${lines.map((l, i) => type(PAD + i * step(), first + (i + (corner ? 0 : 1)) * lh, size, FG, l, tight(size))).join('')}
  <rect x="${PAD}" y="${floor}" width="${W - PAD * 2}" height="2" fill="${LINE}"/>
  ${stack || type(PAD, H - 56, 31, SOFT, date)}
  ${type(W - PAD, H - 56, 31, SOFT, `${stack ? `${date}  \u00b7  ` : ''}whatithink.blog`, 'text-anchor="end"')}`);
}

export async function homeImage(portraits: Portrait[]): Promise<Buffer> {
  return png(`${await portraitRow(portraits)}
  ${type(PAD - 8, 424, 250, FG, 'I think', tight(250))}
  <rect x="${PAD}" y="${H - 122}" width="${W - PAD * 2}" height="2" fill="${LINE}"/>
  ${type(PAD, H - 56, 34, SOFT, 'Dhruv Pradeep, thinking out loud')}
  ${type(W - PAD, H - 56, 34, FG, 'whatithink.blog', 'text-anchor="end"')}`);
}

// the author's page: "I am Dhruv Pradeep" beside his photo, which fills the right edge
export async function personImage(): Promise<Buffer> {
  const wide = 504, size = 128, x = PAD, room = W - wide;
  const photo = await sharp(path.join(process.cwd(), 'public/images/dhruv-pradeep-960.webp')).resize(wide, H).toBuffer();
  const words = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>
  ${type(x, 56 + size * .82, size, SOFT, 'I am', tight(size))}
  ${type(x, 312, size, FG, 'Dhruv', tight(size))}
  ${type(x + size * .55, 312 + size * 1.08, size, FG, 'Pradeep', tight(size))}
  <rect x="${x}" y="${H - 122}" width="${room - PAD * 2}" height="2" fill="${LINE}"/>
  ${type(x, H - 56, 31, SOFT, 'Author of What I Think Blog')}</svg>`, { font }).render().asPng();
  return sharp(words).composite([{ input: photo, left: room, top: 0 }]).flatten({ background: BG }).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
}
