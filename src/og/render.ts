// Renders 1200x630 link-preview (Open Graph) images as PNG at build time.
// Each one is a sentence off the homepage: "I think ...", with the living dot on the "i".
// Uses the bundled font files so output is identical on every machine.
import { Resvg } from '@resvg/resvg-js';
import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';

const W = 1200;
const H = 630;
const PAD = 72;
const BG = '#f6f6f5';
const FG = '#262626';
const SOFT = '#696967';
const LINE = '#dededc';
const fontFiles = ['Regular', 'Medium'].map((n) => path.join(process.cwd(), 'src/og/fonts', `SchibstedGrotesk-${n}.ttf`));
const font = { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Schibsted Grotesk' };

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const type = (x: number, y: number, size: number, fill: string, words: string, extra = '') =>
  `<text x="${x}" y="${y}" font-family="Schibsted Grotesk" font-size="${size}" fill="${fill}" ${extra}>${esc(words)}</text>`;

// advance width at 1px, measured between two full stops so spaces count too
const widths = new Map<string, number>();
const ink = (words: string) => {
  const box = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="9000" height="300">${type(100, 200, 100, '#000', words, 'font-weight="500"')}</svg>`, { font }).getBBox();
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

// "I think" with a dotless i, and the mascot sitting where the dot was
function iThink(x: number, y: number, size: number): string {
  const r = size * .25;
  const cx = x + (width('I th') + width('\u0131') / 2) * size;
  const cy = y - size * .57 - r;
  const eye = (dx: number) => `<rect x="${cx + r * dx}" y="${cy - r * .4}" width="${r * .4}" height="${r * .7}" rx="${r * .2}" fill="${BG}"/>`;
  return `${type(x, y, size, FG, 'I th\u0131nk', 'font-weight="500"')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${FG}"/>${eye(-.2)}${eye(.38)}`;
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
      <text x="${x}" y="${cy + 7}" text-anchor="middle" font-family="Schibsted Grotesk" font-weight="500" font-size="19" fill="${FG}">+${more}</text>`;
    x -= STEP;
  }
  for (let i = icons.length - 1; i >= 0; i--, x -= STEP) {
    out += `<circle cx="${x}" cy="${cy}" r="${R}" fill="#fff" stroke="${BG}" stroke-width="2"/>
      <image href="${icons[i]}" x="${x - ICON / 2}" y="${cy - ICON / 2}" width="${ICON}" height="${ICON}"/>`;
  }
  const n = sources.length;
  const tx = PAD + R * 2 + STEP * (count - 1) + 18;
  out += `<text x="${tx}" y="${cy + 9}" font-family="Schibsted Grotesk" font-size="27" fill="${SOFT}">${n} ${n === 1 ? 'source' : 'sources'}</text>`;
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

export async function postImage(think: string, date: string, sources: { url: string }[] = [], subject?: Subject): Promise<Buffer> {
  const stack = await sourceStack(sources, H - 66);
  // the biggest size that fits between the top and the line above the sources
  const room = H - 132 - 52;
  let size = 124;
  let lines: string[];
  do {
    size -= 2;
    lines = wrap(think, (W - PAD * 2) / size);
  } while (size > 52 && ((lines.length + 1) * size * 1.14 + size * .1 > room || lines.length > 3 || lines.some((l) => width(l) * size > W - PAD * 2)));
  // even out the lines so no word is left alone at the end
  for (let max = Math.max(...lines.map(width)); max > 2; max -= .1) {
    const tighter = wrap(think, max);
    if (tighter.length > lines.length || tighter.some((l) => width(l) > max)) break;
    lines = tighter;
  }
  const lh = size * 1.14;
  const top = 52 + (room - (lines.length + 1) * lh) / 2 + size * .95;
  return png(`${iThink(PAD, top, size)}
  ${lines.map((l, i) => type(PAD, top + (i + 1) * lh, size, FG, l, 'font-weight="500"')).join('')}
  <rect x="${PAD}" y="${H - 122}" width="${W - PAD * 2}" height="2" fill="${LINE}"/>
  ${stack || type(PAD, H - 57, 27, SOFT, date)}
  ${type(W - PAD, H - 57, 27, SOFT, `${stack ? `${date}  \u00b7  ` : ''}whatithink.blog`, 'text-anchor="end"')}
  ${subject ? await subjectLogo(subject) : ''}`);
}

export async function homeImage(): Promise<Buffer> {
  const size = 270;
  return png(`${iThink((W - width('I th\u0131nk') * size) / 2, 370, size)}
  ${type(W / 2, 478, 36, SOFT, 'Dhruv Pradeep, thinking out loud on AI, startups and work', 'text-anchor="middle"')}
  ${type(W / 2, 548, 36, FG, 'whatithink.blog', 'text-anchor="middle" font-weight="500"')}`);
}
