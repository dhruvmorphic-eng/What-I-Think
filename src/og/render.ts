// Renders 1200x630 link-preview (Open Graph) images as PNG at build time.
// Uses the bundled font files so output is identical locally and on Vercel.
import { Resvg } from '@resvg/resvg-js';
import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';
import { pixelWords, sunPath, moonPath } from '../lib/pixel';

const W = 1200;
const H = 630;
const HORIZON = Math.round(H * 0.372);
// the dark page the words sit on, running off the bottom edge like on the site
const CARD = { x: 44, y: 44, w: 924 };
const PAD = CARD.x + 48;
const RIGHT = CARD.x + CARD.w - 48;
const SKY_X = (CARD.x + CARD.w + W) / 2; // middle of the open sea on the right
const INK = '#f0f0f0';
const PAPER = '#1a1b1f';
const FONTS = path.join(process.cwd(), 'src/og/fonts');
const fontFiles = ['FiraCode-Regular.ttf', 'FiraCode-Bold.ttf', 'VT323-Regular.ttf'].map((f) => path.join(FONTS, f));

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Fira Code is monospace: every glyph is 0.6em wide, so we can wrap by character count.
function wrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function pixelText(text: string, x: number, y: number, unit: number, fill: string): string {
  return pixelWords(text).map((word) => {
    const out = `<path transform="translate(${x} ${y}) scale(${unit})" d="${word.d}" fill="${fill}"/>`;
    x += (word.width + 3) * unit;
    return out;
  }).join('');
}

const body = (d: string, x: number, y: number, size: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${size * 1.1}" fill="url(#glow)" opacity=".5"/>
  <path transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 9})" d="${d}" fill="${fill}"/>`;

// broken strips of light on the water
const glint = (x: number, fill: string) => Array.from({ length: 17 }, (_, i) => {
  const w = 130 - i * 5;
  return `<rect x="${x - w / 2}" y="${HORIZON + 5 + i * 13}" width="${w}" height="4" fill="${fill}" opacity="${(0.75 * (1 - i / 17)).toFixed(2)}"/>`;
}).join('');

const glow = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;

async function sea(time: 'day' | 'night'): Promise<Buffer> {
  const file = path.join(process.cwd(), 'src/assets', `sea-${time}.webp`);
  const full = 800; // photo height at 1200 wide; crop so the horizon lands on HORIZON
  return sharp(file).resize(W, full).extract({ left: 0, top: Math.round(full * 0.372) - HORIZON, width: W, height: H }).blur(0.6).png().toBuffer();
}

function png(svg: string): Buffer {
  const r = new Resvg(svg, {
    fitTo: { mode: 'width', value: W },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Fira Code' },
  });
  return r.render().asPng();
}

// a limited palette keeps the files small enough for every app to show them
async function paint(back: Buffer, svg: string): Promise<Buffer> {
  return sharp(back).composite([{ input: png(svg) }]).png({ palette: true, colours: 160, quality: 90, dither: 0.6, effort: 8 }).toBuffer();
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
    out += `<circle cx="${x}" cy="${cy}" r="${R}" fill="#fff" stroke="${PAPER}" stroke-width="2"/>
      <text x="${x}" y="${cy + 7}" text-anchor="middle" font-family="Fira Code" font-weight="700" font-size="19" fill="#000">+${more}</text>`;
    x -= STEP;
  }
  for (let i = icons.length - 1; i >= 0; i--, x -= STEP) {
    out += `<circle cx="${x}" cy="${cy}" r="${R}" fill="#fff" stroke="${PAPER}" stroke-width="2"/>
      <image href="${icons[i]}" x="${x - ICON / 2}" y="${cy - ICON / 2}" width="${ICON}" height="${ICON}"/>`;
  }
  const n = sources.length;
  const tx = PAD + R * 2 + STEP * (count - 1) + 18;
  out += `<text x="${tx}" y="${cy + 9}" font-family="Fira Code" font-size="26" fill="${INK}" text-decoration="underline">${n} ${n === 1 ? 'source' : 'sources'}</text>`;
  return out;
}

// official logo of the post's subject, on a white tag over the water
type Subject = { name: string; wordmark: string; icon?: string };
async function dataUri(publicPath: string, height: number): Promise<{ uri: string; w: number; h: number }> {
  const file = path.join(process.cwd(), 'public', publicPath);
  const buf = await sharp(file, { density: 300 }).resize({ height }).png().toBuffer();
  const meta = await sharp(buf).metadata();
  return { uri: `data:image/png;base64,${buf.toString('base64')}`, w: meta.width!, h: meta.height! };
}
async function subjectLogo(subject: Subject): Promise<string> {
  const w = 176, h = 190, x = SKY_X - w / 2, y = 330;
  const word = await dataUri(subject.wordmark, 52);
  const ww = Math.min(word.w, w - 32);
  const wh = Math.round(word.h * (ww / word.w));
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff"/>`;
  let wy = y + (h - wh) / 2;
  if (subject.icon) {
    const icon = await dataUri(subject.icon, 96);
    const iy = y + (h - icon.h - 14 - wh) / 2;
    out += `<image href="${icon.uri}" x="${SKY_X - icon.w / 2}" y="${iy}" width="${icon.w}" height="${icon.h}"/>`;
    wy = iy + icon.h + 14;
  }
  return out + `<image href="${word.uri}" x="${SKY_X - ww / 2}" y="${wy}" width="${ww}" height="${wh}"/>`;
}

export async function postImage(title: string, date: string, sources: { url: string }[] = [], subject?: Subject): Promise<Buffer> {
  const stack = await sourceStack(sources, H - 122);
  // pick the largest size that fits between the name and the sources
  const room = (stack ? H - 170 : H - 110) - 164;
  let size = 68;
  let lines: string[];
  do {
    size -= 2;
    lines = wrap(title, Math.floor((RIGHT - PAD) / (size * 0.6)));
  } while (size > 34 && (lines.length * size * 1.2 > room || lines.some((l) => l.length * size * 0.6 > RIGHT - PAD)));
  // even out the lines so no word is left alone at the end
  for (let max = Math.max(...lines.map((l) => l.length)) - 1; max > 8; max--) {
    const tighter = wrap(title, max);
    if (tighter.length > lines.length || tighter.some((l) => l.length > max)) break;
    lines = tighter;
  }
  const lh = Math.round(size * 1.2);
  const top = 164 + (room - lines.length * lh) / 2 + size * 0.92;
  const titleSvg = lines
    .map((l, i) => `<text x="${PAD}" y="${top + i * lh}" font-family="Fira Code" font-weight="700" font-size="${size}" letter-spacing="-.5" fill="#fff">${esc(l)}</text>`)
    .join('');

  return paint(await sea('night'), `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${glow}
  ${subject ? '' : glint(SKY_X, '#e9eefc')}
  ${body(moonPath, SKY_X, 130, 96, '#f3f1e4')}
  <rect x="${CARD.x}" y="${CARD.y}" width="${CARD.w}" height="${H}" rx="14" fill="${PAPER}" stroke="#fff" stroke-opacity=".2" stroke-width="2"/>
  ${pixelText('what i think', PAD, 88, 6, INK)}
  ${titleSvg}
  ${stack}
  ${subject ? await subjectLogo(subject) : ''}
  <text x="${PAD}" y="${H - 46}" font-family="Fira Code" font-size="26" fill="${INK}">[${esc(date)}] by Dhruv Pradeep</text>
  <text x="${RIGHT}" y="${H - 46}" text-anchor="end" font-family="Fira Code" font-size="26" fill="${INK}">whatithink.blog</text>
</svg>`);
}

// the blog itself: one sea, half day and half night
export async function homeImage(): Promise<Buffer> {
  const half = W / 2;
  const night = await sharp(await sea('night')).extract({ left: half, top: 0, width: half, height: H }).toBuffer();
  const back = await sharp(await sea('day')).composite([{ input: night, left: half, top: 0 }]).png().toBuffer();
  const unit = 15;
  const words = pixelWords('what i think');
  const width = (words.reduce((sum, w) => sum + w.width, 0) + 3 * (words.length - 1)) * unit;
  const x = (W - width) / 2;
  const y = 330;
  const side = (from: number, paper: string, ink: string, id: string) => `<clipPath id="${id}"><rect x="${from}" y="0" width="${half}" height="${H}"/></clipPath>
  <g clip-path="url(#${id})">
    <rect x="90" y="270" width="${W - 180}" height="${H}" rx="14" fill="${paper}"/>
    ${pixelText('what i think', x, y, unit, ink)}
    <text x="${half}" y="494" text-anchor="middle" font-family="Fira Code" font-size="29" fill="${ink}">AI, startups and work, by Dhruv Pradeep</text>
    <text x="${half}" y="560" text-anchor="middle" font-family="Fira Code" font-weight="700" font-size="29" fill="${ink}">whatithink.blog</text>
  </g>`;
  return paint(back, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${glow}
  ${body(sunPath, 300, 130, 118, '#ffb81f')}
  ${body(moonPath, 900, 130, 118, '#f3f1e4')}
  ${side(0, '#f6f4ef', '#141414', 'day')}
  ${side(half, PAPER, INK, 'night')}
</svg>`);
}
