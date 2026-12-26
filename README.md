# tacianomm.com.br (v2)

Portfolio of Taciano Moraes. Next.js (App Router, static export), MDX for the project pages, GSAP and Lenis for motion.

- `content/boards/*.html`: the pages. Edit them here. They first came from the design canvas through `scripts/import_boards.py`, which is retired: it would undo later edits. The testimonials on Home are built from `content/testimonials.json` (`src/lib/said.ts`).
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

## Checks

Run these on a fresh build (`npm run build`) before every push. They need Python with Playwright (`pip3 install playwright`) and Chrome, on Linux or a Mac; Lighthouse and `serve` come from npm. `interact.py scroll` and `interact.py desktop phone` can run at the same time.

| Script | What it checks |
|---|---|
| `scripts/guard.py` | Nothing private is about to be committed |
| `scripts/audit.py` | Sideways overflow, console errors, broken links and images, hidden content under reduced motion, at 390, 768, 1024 and 1440 px |
| `scripts/interact.py` | Wheel scroll, reveals, counters, hero tiles (8 of them; all 54 with `--all-tiles`), photos in shape and off the text, page change colours, menus, links, the timeline line, keyboard focus, on desktop and phone |
| `scripts/parity.py` | Every element sits in the same place with motion on as with reduced motion |
| `scripts/seo_check.py` | Title, description, canonical, share card, one h1, structured data, sitemap, robots and llms.txt on every page |
| `scripts/lh.sh <tag>` | Lighthouse, phone and desktop |

Other scripts: `images.mjs` builds the image sizes, `og.py` draws the share card.
