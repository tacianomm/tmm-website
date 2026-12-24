// Build responsive AVIF and WebP sets from assets-src/ into public/img/, strip metadata, write content/img-manifest.json.
import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'); const out = path.join(root, 'public/img'); fs.mkdirSync(out, { recursive: true });
const map = JSON.parse(fs.readFileSync(path.join(root, 'content/blob-map.json'))); const slugs = new Set(Object.values(map));
const extra = fs.existsSync(path.join(root, 'content/extra-images.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'content/extra-images.json'))) : [];
extra.forEach((s) => slugs.add(s));
const find = (slug) => { for (const [dir, name] of [['canvas', slug.replace('screen-', 'rc-').replace('fractal-', 'at-')], ['photos', slug], ['screens', slug]]) for (const ext of ['jpg', 'png', 'webp']) { const p = path.join(root, 'assets-src', dir, `${name}.${ext}`); if (fs.existsSync(p)) return p; } };
const manifest = {};
for (const slug of [...slugs].sort()) {
  const src = find(slug); if (!src) throw new Error('no source for ' + slug);
  const img = sharp(src).rotate(); const { width, height } = await img.metadata();
  const widths = [...new Set([180, 360, 720, 1280, 2400].map((w) => Math.min(w, width)))];
  for (const w of widths) for (const fmt of ['avif', 'webp']) {
    const f = path.join(out, `${slug}-${w}.${fmt}`); if (fs.existsSync(f)) continue;
    await sharp(src).rotate().resize({ width: w }).toColorspace('srgb')[fmt](fmt === 'avif' ? { quality: 52, effort: 3 } : { quality: 80 }).toFile(f);
  }
  manifest[slug] = { w: width, h: height, widths };
}
fs.writeFileSync(path.join(root, 'content/img-manifest.json'), JSON.stringify(manifest, null, 1));
console.log(Object.keys(manifest).length, 'images built');
