// Renders 1200x630 link-preview (Open Graph) images as PNG at build time.
// Uses the bundled font files so output is identical locally and on Vercel.
import { Resvg } from '@resvg/resvg-js';
import path from 'node:path';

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

export function postImage(title: string, date: string): Buffer {
  // pick the largest size that fits in 4 lines
  const usable = W - PAD * 2;
  let size = 64;
  let lines = wrap(title, Math.floor(usable / (size * 0.6)));
  while (lines.length > 4 && size > 40) {
    size -= 4;
    lines = wrap(title, Math.floor(usable / (size * 0.6)));
  }
  const lh = Math.round(size * 1.25);
  const top = 200 + size;
  const titleSvg = lines
    .map((l, i) => `<text x="${PAD}" y="${top + i * lh}" font-family="Fira Code" font-weight="700" font-size="${size}" fill="#000">${esc(l)}</text>`)
    .join('');

  return png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#fff"/>
  <text x="${PAD}" y="${PAD + 40}" font-family="VT323" font-size="72" fill="#000">what i think_</text>
  ${badge}
  ${dashed(160)}
  ${titleSvg}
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
