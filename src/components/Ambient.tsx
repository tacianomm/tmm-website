'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { drawFractal, heroFx } from '@/lib/heroFx';

/**
 * Ambient motion and pointer play (styles in src/styles/ambient.css):
 *  - home hero: particles, the lean toward the pointer and the light on near photos (lib/heroFx.ts); the turning is CSS (styles/hero.css)
 *  - home timeline teaser: the year marks rise and whiten under the pointer, the year shows above them
 *  - footer wordmark: a spotlight of brighter dots follows the pointer
 * The constant part of each is CSS and needs none of this. Nothing here runs before the page has loaded,
 * nothing runs under reduced motion, and the one animation loop (hero particles) stops while the hero is off screen.
 */
export default function Ambient() {
  const pathname = usePathname();

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const undo: (() => void)[] = [];
    // The hero's fractal starts at once: it is drawn in a worker, so it holds nothing up. Only a wide screen with a mouse keeps it changing shape.
    const heroes = [...document.querySelectorAll<HTMLElement>('.b-main #top, .b-phone > div')].map((top) => ({ top, fractal: drawFractal(top, fine && !still && top.id === 'top') }));
    const end = () => { undo.reverse().forEach((f) => f()); heroes.forEach((h) => h.fractal?.stop()); };
    if (still) return end;
    let dead = false;

    const start = () => {
      if (dead) return;
      hero();
      teaser();
      wordmark();
    };

    /* ---------- Home hero ---------- */
    function hero() {
      heroes.forEach(({ top, fractal }) => undo.push(heroFx(top, fine, fractal)));
    }

    /* ---------- Home: timeline teaser ---------- */
    function teaser() {
      const line = document.querySelector<HTMLElement>('.b-main #line');
      const svg = line?.querySelector<SVGSVGElement>('svg');
      if (!line || !svg) return;
      const marks = [...svg.querySelectorAll<SVGRectElement>('rect')];
      marks.forEach((r, i) => r.style.setProperty('--i', String(i)));
      undo.push(() => marks.forEach((r) => { r.style.removeProperty('--i'); r.style.removeProperty('--p'); }));
      if (!fine || !marks.length) return;
      const years = [...line.querySelectorAll<HTMLElement>('.tp')].map((p) => p.dataset.y ?? '');   // one photo per mark, in order
      const vbw = svg.viewBox.baseVal.width || 1366;
      const xs = marks.map((r) => r.x.baseVal.value + r.width.baseVal.value / 2);
      let box: DOMRect | null = null, lbox: DOMRect | null = null, queued = false, cx = 0;
      const fade = () => { line.style.setProperty('--lo', '0'); marks.forEach((r) => r.style.setProperty('--p', '0')); };
      const paint = () => {
        queued = false;
        if (!box || !lbox) return;
        const x = cx - box.left, reach = Math.max(46, box.width * 0.085);
        if (x < -reach * 0.6 || x > box.width + reach * 0.6) { fade(); return; }   // over the link, but beside the row of marks
        let best = 0, bestD = Infinity;
        marks.forEach((r, i) => {
          const d = Math.abs((xs[i] / vbw) * box!.width - x);
          if (d < bestD) { bestD = d; best = i; }
          const p = Math.max(0, 1 - d / reach);
          r.style.setProperty('--p', (p * p * (3 - 2 * p)).toFixed(3));
        });
        const sx = (xs[best] / vbw) * box.width;
        svg.style.setProperty('--lx', `${x.toFixed(1)}px`);
        line.style.setProperty('--lxa', `${(box.left - lbox.left + sx).toFixed(1)}px`);
        line.style.setProperty('--lo', '1');
        line.dataset.year = years[best] ?? '';
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        if (!box) { box = svg.getBoundingClientRect(); lbox = line.getBoundingClientRect(); }
        cx = e.clientX;
        if (!queued) { queued = true; requestAnimationFrame(paint); }
      };
      const onLeave = () => { box = null; lbox = null; fade(); };
      line.addEventListener('pointermove', onMove, { passive: true });
      line.addEventListener('pointerleave', onLeave);
      undo.push(() => { line.removeEventListener('pointermove', onMove); line.removeEventListener('pointerleave', onLeave); line.style.removeProperty('--lo'); line.style.removeProperty('--lxa'); svg.style.removeProperty('--lx'); delete line.dataset.year; });
    }

    /* ---------- Footer wordmark ---------- */
    function wordmark() {
      // moved: the wordmark, the background dots and the underline now live in FooterFx.tsx (26 Dec 2026)
    }

    // after the load event, when the browser has a quiet moment: none of this may hold up the first paint
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 250));
    if (document.readyState === 'complete') idle();
    else { window.addEventListener('load', idle, { once: true }); undo.push(() => window.removeEventListener('load', idle)); }

    return () => { dead = true; end(); };
  }, [pathname]);

  return null;
}
