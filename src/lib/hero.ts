import tiles from '../../content/hero.json';

/** The board's hero, made light: one sheet of small photos, no filters, no drawn dots in the markup; the fractal is drawn by code (public/w/fractal.js).
 *  Places and files come from content/hero.json (scripts/hero.mjs); the motion is in src/styles/hero.css. */
type Tile = { slug: string; x: number; y: number; w: number; bg: string; bp: string; widths: number[] };
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const wave = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 9301.31; return v - Math.floor(v); };

export function heroHtml(name: string, html: string) {
  const list = (tiles as Record<string, Tile[]>)[name];
  if (!list) return html;
  let i = 0;
  const once = (s: string, re: RegExp, to: string) => { if (!re.test(s)) throw new Error(`hero: ${re} not found in ${name}`); return s.replace(re, () => to); };
  html = once(html, /<div class="fxw"[\s\S]*?<\/div>/, '<div class="hf" aria-hidden="true"></div>');
  html = once(html, /<svg viewBox="0 0 (?:1440 900|390 844)"[\s\S]*?<\/svg>/, '');       // the drawn dots and lines: dots are now on a canvas (lib/heroFx.ts), lines are drawn with the fractal
  html = html.replace(/<a class="ft"[\s\S]*?<\/a>/g, (tag) => {
    const t = list[i], n = i++, slug = /img:([\w-]+)/.exec(tag)?.[1];
    if (!t || slug !== t.slug) throw new Error(`hero: tile ${n} of ${name} changed (${slug}); run scripts/hero.mjs`);
    const hw = /--hw: ([\d.]+cqw)/.exec(tag)?.[1], small = hw && parseFloat(hw) < 12;
    // its own float: direction, reach, pace and starting point
    const a = wave(n, 1) * 6.283, r = 4 + wave(n, 2) * 5, pace = 7 + wave(n, 3) * 8;
    const [rw, rh] = /aspect-ratio: (\d+) \/ (\d+)/.exec(tag)!.slice(1).map(Number);
    const style = `left:${t.x}%;top:${t.y}%;--w:${t.w}cqw;--q:${+(rh / rw).toFixed(3)};${hw ? `--hw:${hw};` : ''}--fx:${(r * Math.cos(a)).toFixed(1)}px;--fy:${(r * Math.sin(a)).toFixed(1)}px;--ft:${pace.toFixed(1)}s;--fd:-${(wave(n, 4) * pace).toFixed(1)}s;--pd:${(0.1 + n * 0.02).toFixed(2)}s`;
    const alt = /class="rc"[^>]*\balt="([^"]*)"/.exec(tag)?.[1] ?? '';
    const set = t.widths.map((w) => `/img/hero/${t.slug}-${w}.avif ${w}w`).join(', ');
    const sizes = name === 'phone' ? '46vw' : small ? '9vw' : '17vw';
    return `<a class="ft" href="${/href="([^"]+)"/.exec(tag)![1]}" style="${style}"><span class="im" style="aspect-ratio:${rw}/${rh};background-size:${t.bg};background-position:${t.bp}"><img class="rc" src="${BLANK}" data-srcset="${set}" sizes="${sizes}" alt="${alt}" decoding="async"></span>${/<span class="m cp">[\s\S]*?<\/span>/.exec(tag)?.[0] ?? ''}</a>`;
  });
  if (i !== list.length) throw new Error(`hero: ${name} has ${i} tiles, hero.json ${list.length}; run scripts/hero.mjs`);
  // after the tiles: a soft shade over the corner where the words are, so a photo passing there steps back
  return once(html, /(<\/a>\s*<\/div>)(?=\s*<div style="position: absolute; left: (?:2\.2cqw|20px))/, '</a>\n</div>\n<div class="hv" aria-hidden="true"></div>');
}
