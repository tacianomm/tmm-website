// Home hero: everything the spinning cloud needs, at the size it is shown. Run after the tile list in content/boards/{main,phone}.html changes:
//   node scripts/hero.mjs
// Writes, to public/img/hero/: one sheet of small tinted photos per screen kind, and the colour photo each tile opens to;
// and content/hero.json: each tile's place in the round cloud and on the sheet. src/lib/hero.ts puts them in the page.
import sharp from 'sharp'; import fs from 'node:fs';
const OUT = 'public/img/hero'; fs.mkdirSync(OUT, { recursive: true });
const manifest = JSON.parse(fs.readFileSync('content/img-manifest.json'));
const TINT = [10, 52, 64], GAP = 1;                      // #0A3440, the lightest shade the dark parts of a small photo may drop to
// cx, cy: centre of the cloud; rx, ry: its half width and height, as shares of the hero's box; fr: half width of the fractal
const KINDS = {
  main: { cx: .645, cy: .46, rx: .32, ry: .37, fr: .36, size: .8, cols: 9, sheets: [112, 200], box: [1440, 900], hole: .18 },
  phone: { cx: .5, cy: .28, rx: .37, ry: .2, fr: .72, size: .78, cols: 4, sheets: [168], box: [390, 844], hole: 0 },
};
const src = (s) => `public/img/${s}-${manifest[s].widths.at(-1)}.webp`;
const noise = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const crop = (slug, w, h, pos) => sharp(src(slug)).resize({ width: w, height: h, fit: 'cover', position: /top/.test(pos) ? 'left top' : 'centre' });

async function small(slug, w, h, pos) {                  // the look the page used to make with filters and blending while running
  const { data, info } = await crop(slug, w, h, pos).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += info.channels) {
    const g = Math.max(0, Math.min(255, (data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722 - 127.5) * 1.12 + 127.5));
    PAPER.forEach((p, c) => { data[i + c] = Math.max(TINT[c], (g * p) / 255); });
  }
  return sharp(data, { raw: info }).extend({ top: GAP, bottom: GAP, left: GAP, right: GAP, extendWith: 'copy' }).png().toBuffer();
}
const PAPER = [220, 238, 228];                           // the paper colour under the small photos (.im in the board's styles)

const result = {}, opened = new Map();
for (const [name, K] of Object.entries(KINDS)) {
  const html = fs.readFileSync(`content/boards/${name}.html`, 'utf8');
  const tiles = [...html.matchAll(/<a class="ft"[\s\S]*?<\/a>/g)].map(([t]) => {
    const ratio = /aspect-ratio: (\d+) \/ (\d+)/.exec(t), hw = /--hw: ([\d.]+)cqw/.exec(t);
    return { slug: /img:([\w-]+)/.exec(t)[1], rw: +ratio[1], rh: +ratio[2], w: +/--w: ([\d.]+)cqw/.exec(t)[1], hw: hw ? +hw[1] : 17, pos: /object-position: ([^";]+)/.exec(t)[1] };
  });
  const n = tiles.length;
  // Even, round spread: each next tile a golden angle further on, area growing by the same amount each time; a hole is kept over the bright core
  const p = tiles.map((_, i) => { const r = Math.sqrt(.035 + .965 * ((i + .5) / n)), a = i * 2.399963 + (noise(i, 1) - .5) * .05; return [r * Math.cos(a), r * Math.sin(a)]; });
  // then push apart whatever would touch at some point of the turn: each photo is a disc a little wider than its longer side (for the corners), plus its frame and its float
  const s = tiles.map((t) => { const px = (t.w * K.size * K.box[0]) / 100; return 1.16 * Math.max((px + 16) / (K.rx * K.box[0]), ((px * t.rh) / t.rw + 16) / (K.ry * K.box[1])); });
  for (let k = 0; k < 3000; k++) {
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], d = Math.hypot(dx, dy) || 1e-6, need = (s[i] + s[j]) / 2;
      if (d < need) { const m = ((need - d) / d) * .25; p[i][0] += dx * m; p[i][1] += dy * m; p[j][0] -= dx * m; p[j][1] -= dy * m; }
    }
    for (const q of p) { const r = Math.hypot(q[0], q[1]) || 1e-6, to = Math.min(1, Math.max(K.hole, r)) / r; q[0] *= to; q[1] *= to; }
  }
  // Sheets: columns of equal width, photos stacked by height
  const place = (cw) => { const y = Array(K.cols).fill(0); const at = tiles.map((t) => { const h = Math.round((cw * t.rh) / t.rw), c = y.indexOf(Math.min(...y)); const o = { x: c * (cw + 2 * GAP) + GAP, y: y[c] + GAP, w: cw, h }; y[c] += h + 2 * GAP; return o; }); return { at, W: K.cols * (cw + 2 * GAP), H: Math.max(...y) }; };
  for (const cw of K.sheets) {
    const { at, W, H } = place(cw);
    const parts = await Promise.all(tiles.map(async (t, i) => ({ input: await small(t.slug, at[i].w, at[i].h, t.pos), left: at[i].x - GAP, top: at[i].y - GAP })));
    await sharp({ create: { width: W, height: H, channels: 3, background: '#0A3440' } }).composite(parts).avif({ quality: 44, effort: 6 }).toFile(`${OUT}/sheet-${name}-${cw}.avif`);
  }
  const { at, W, H } = place(1000), pc = (v) => +(v * 100).toFixed(2);
  result[name] = tiles.map((t, i) => {
    const w = t.hw < 12 ? [240, 460] : [300, 560, 880], max = manifest[t.slug].w;
    const prev = opened.get(t.slug); opened.set(t.slug, { t, widths: [...new Set([...(prev?.widths ?? []), ...w.map((x) => Math.min(x, max))])].sort((a, b) => a - b) });
    return { slug: t.slug, x: pc(K.cx + p[i][0] * K.rx), y: pc(K.cy + p[i][1] * K.ry), w: +(t.w * K.size).toFixed(2),
      bg: `${pc(W / at[i].w)}% auto`, bp: `${pc(at[i].x / (W - at[i].w))}% ${pc(at[i].y / (H - at[i].h))}%` };
  });
}
for (const [slug, { t, widths }] of opened) for (const w of widths) {   // an existing file is kept: delete it to make it again
  const f = `${OUT}/${slug}-${w}.avif`; if (!fs.existsSync(f)) await crop(slug, w, Math.round((w * t.rh) / t.rw), t.pos).avif({ quality: 50, effort: 5 }).toFile(f);
}
for (const list of Object.values(result)) for (const t of list) t.widths = opened.get(t.slug).widths;
fs.writeFileSync('content/hero.json', `{\n${Object.entries(result).map(([k, l]) => `"${k}": [\n${l.map((t) => JSON.stringify(t)).join(',\n')}\n]`).join(',\n')}\n}\n`);
console.log(Object.entries(result).map(([k, l]) => `${k}: ${l.length} tiles`).join(', '));
