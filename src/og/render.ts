// Renders 1200x630 link-preview (Open Graph) images as PNG at build time.
// Uses the bundled font files so output is identical locally and on Vercel.
import { Resvg } from '@resvg/resvg-js';
import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';

const W = 1200;
const H = 630;
const PAD = 80;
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

const badge = `
  <rect x="${W - PAD - 72}" y="${PAD - 18}" width="72" height="72" rx="12" fill="#000"/>
  <text x="${W - PAD - 36}" y="${PAD + 34}" text-anchor="middle" font-family="Fira Code" font-weight="700" font-size="44" letter-spacing="-6" fill="#fff">!?</text>`;

const dashed = (y: number) =>
  `<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="#000" stroke-width="2" stroke-dasharray="8 8"/>`;

function png(svg: string): Buffer {
  const r = new Resvg(svg, {
    fitTo: { mode: 'width', value: W },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Fira Code' },
  });
  return r.render().asPng();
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
    out += `<circle cx="${x}" cy="${cy}" r="${R}" fill="#fff" stroke="#000" stroke-width="2"/>
      <text x="${x}" y="${cy + 7}" text-anchor="middle" font-family="Fira Code" font-weight="700" font-size="19" fill="#000">+${more}</text>`;
    x -= STEP;
  }
  for (let i = icons.length - 1; i >= 0; i--, x -= STEP) {
    out += `<circle cx="${x}" cy="${cy}" r="${R}" fill="#fff" stroke="#000" stroke-width="2"/>
      <image href="${icons[i]}" x="${x - ICON / 2}" y="${cy - ICON / 2}" width="${ICON}" height="${ICON}"/>`;
  }
  const n = sources.length;
  const tx = PAD + R * 2 + STEP * (count - 1) + 18;
  out += `<text x="${tx}" y="${cy + 9}" font-family="Fira Code" font-size="26" fill="#000" text-decoration="underline">${n} ${n === 1 ? 'source' : 'sources'}</text>`;
  return out;
}

// official logo of the post's subject, drawn in a framed box on the right of the title
type Subject = { name: string; wordmark: string; icon?: string };
const LOGO_W = 250;
async function dataUri(publicPath: string, height: number): Promise<{ uri: string; w: number; h: number }> {
  const file = path.join(process.cwd(), 'public', publicPath);
  const buf = await sharp(file, { density: 300 }).resize({ height }).png().toBuffer();
  const meta = await sharp(buf).metadata();
  return { uri: `data:image/png;base64,${buf.toString('base64')}`, w: meta.width!, h: meta.height! };
}
async function subjectLogo(subject: Subject, top: number, bottom: number): Promise<string> {
  const x = W - PAD - LOGO_W;
  const box = `<rect x="${x}" y="${top}" width="${LOGO_W}" height="${bottom - top}" fill="#fff" stroke="#000" stroke-width="2"/>`;
  const word = await dataUri(subject.wordmark, 52);
  const ww = Math.min(word.w, LOGO_W - 40);
  const wh = Math.round(word.h * (ww / word.w));
  let out = `<rect x="${x + 8}" y="${top + 8}" width="${LOGO_W}" height="${bottom - top}" fill="#000"/>${box}`;
  let wy = top + (bottom - top - wh) / 2;
  if (subject.icon) {
    const icon = await dataUri(subject.icon, 120);
    const gap = 16;
    const total = icon.h + gap + wh;
    const iy = top + (bottom - top - total) / 2;
    out += `<image href="${icon.uri}" x="${x + (LOGO_W - icon.w) / 2}" y="${iy}" width="${icon.w}" height="${icon.h}"/>`;
    wy = iy + icon.h + gap;
  }
  out += `<image href="${word.uri}" x="${x + (LOGO_W - ww) / 2}" y="${wy}" width="${ww}" height="${wh}"/>`;
  return out;
}

export async function postImage(title: string, date: string, sources: { url: string }[] = [], subject?: Subject): Promise<Buffer> {
  const stack = await sourceStack(sources, H - 152);
  const maxLines = stack ? 3 : 4;
  // pick the largest size that fits
  const usable = W - PAD * 2 - (subject ? LOGO_W + 40 : 0);
  let size = 64;
  let lines = wrap(title, Math.floor(usable / (size * 0.6)));
  while (lines.length > maxLines && size > 36) {
    size -= 4;
    lines = wrap(title, Math.floor(usable / (size * 0.6)));
  }
  const lh = Math.round(size * 1.25);
  const top = (stack ? 186 : 200) + size;
  const titleSvg = lines
    .map((l, i) => `<text x="${PAD}" y="${top + i * lh}" font-family="Fira Code" font-weight="700" font-size="${size}" fill="#000">${esc(l)}</text>`)
    .join('');

  return png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#fff"/>
  <text x="${PAD}" y="${PAD + 40}" font-family="VT323" font-size="72" fill="#000">what i think_</text>
  ${badge}
  ${dashed(160)}
  ${titleSvg}
  ${subject ? await subjectLogo(subject, 196, stack ? 440 : 470) : ''}
  ${stack}
  ${dashed(H - 110)}
  <text x="${PAD}" y="${H - 55}" font-family="Fira Code" font-size="28" fill="#000">[${esc(date)}] · by Dhruv Pradeep</text>
  <text x="${W - PAD}" y="${H - 55}" text-anchor="end" font-family="Fira Code" font-size="28" fill="#000">whatithink.blog</text>
</svg>`);
}

export function homeImage(): Buffer {
  return png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#fff"/>
  ${badge}
  <text x="${PAD}" y="330" font-family="VT323" font-size="180" fill="#000">what i think_</text>
  <text x="${PAD}" y="400" font-family="Fira Code" font-size="31" fill="#000">quick takes on whatever the world is talking about.</text>
  ${dashed(H - 110)}
  <text x="${PAD}" y="${H - 55}" font-family="Fira Code" font-size="28" fill="#000">written by Dhruv Pradeep</text>
  <text x="${W - PAD}" y="${H - 55}" text-anchor="end" font-family="Fira Code" font-size="28" fill="#000">whatithink.blog</text>
</svg>`);
}
