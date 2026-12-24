# tacianomm.com.br (v2)

Portfolio of Taciano Moraes. Next.js (App Router, static export), MDX for the project pages, GSAP and Lenis for motion.

- `content/boards/*.html`: the pages, imported from the approved design canvas by `scripts/import_boards.py`. Copy changes live in that script, each as an exact replacement.
- `content/projects/*.mdx`: the ten project pages. Order in `content/projects/index.ts`.
- `src/styles/boards/*.css`: generated, scoped per page. `src/styles/backdrop.css`, `site.css`: backgrounds, phone and tablet layout, menu.
- `src/components/Motion.tsx`: smooth scroll, reveals, counters, touch behaviour. Everything stops for visitors who ask for reduced motion.
- `public/img/`: AVIF and WebP sets built by `scripts/images.mjs` from sources kept outside this repo.

```
npm install
npm run dev        # local preview
npm run build      # static site in out/
python3 scripts/guard.py   # before every commit
```
