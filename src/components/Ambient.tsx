'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Ambient motion and pointer play (styles in src/styles/ambient.css):
 *  - home hero: every tile has its own depth, floats, and is nudged away from the pointer; near tiles light up
 *  - home timeline teaser: the year marks rise and whiten under the pointer, the year shows above them
 *  - footer wordmark: a spotlight of brighter dots follows the pointer
 * The constant part of each is CSS and needs none of this. Nothing here runs before the page has loaded,
 * nothing runs under reduced motion, and the one animation loop (hero tiles) stops while the hero is off screen.
 */
export default function Ambient() {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const undo: (() => void)[] = [];
    let dead = false;

    const start = () => {
      if (dead) return;
      hero();
      teaser();
      wordmark();
    };

    /* ---------- Home hero ---------- */
    function hero() {
      const top = document.querySelector<HTMLElement>('.b-main #top');
      if (!top) return;
      const els = [...top.querySelectorAll<HTMLElement>('.ft')];
      if (!els.length) return;
      // a steady pseudo-random number per tile, so every visit moves the same way
      const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
      const tiles = els.map((el, i) => ({
        el, cx: 0, cy: 0,
        depth: -0.35 + rnd(i, 1) * 1.35,                      // below 0: far, drifts with the pointer; up to 1: near, moves against it
        amp: 5 + rnd(i, 2) * 8, w1: 0.38 + rnd(i, 3) * 0.5, w2: 0.3 + rnd(i, 4) * 0.45, p1: rnd(i, 5) * 6.283, p2: rnd(i, 6) * 6.283,
        x: 0, y: 0, g: 0, sx: NaN, sy: NaN, sg: 0,
      }));
      let hx = 0, hy = 0, hw = 1, hh = 1, hz = 1;               // hero box in page coordinates; hz is its CSS zoom (wide, short screens shrink the hero)
      const measure = () => {
        const r = top.getBoundingClientRect();
        // offset* below are in the hero's own (unzoomed) pixels, the pointer is in screen pixels: hz converts one to the other
        hz = top.offsetWidth ? (r.width / top.offsetWidth) || 1 : 1;
        hx = r.left + window.scrollX; hy = r.top + window.scrollY; hw = (r.width || 1) / hz; hh = (r.height || 1) / hz;
        // offset* ignore transforms, so the resting place is read without stopping the motion
        for (const t of tiles) { t.cx = t.el.offsetLeft + t.el.offsetWidth / 2; t.cy = t.el.offsetTop + t.el.offsetHeight / 2; }
      };
      let hovered: Element | null = null;
      let px = 0, py = 0, has = false;                           // pointer in client coordinates
      let nx = 0, ny = 0;                                        // eased pointer across the hero, -0.5 to 0.5
      const onMove = (e: PointerEvent) => { px = e.clientX; py = e.clientY; has = e.pointerType !== 'touch'; };
      const onLeave = () => { has = false; };
      const onOver = (e: Event) => { hovered = (e.target as HTMLElement).closest?.('.ft') ?? null; };
      const onFocus = () => { const a = document.activeElement; hovered = a && a.matches('.ft') && top.contains(a) ? a : hovered && hovered.matches(':hover') ? hovered : null; };
      if (fine) {
        window.addEventListener('pointermove', onMove, { passive: true });
        document.documentElement.addEventListener('pointerleave', onLeave);
        top.addEventListener('pointerover', onOver, { passive: true });
        top.addEventListener('focusin', onFocus);
        top.addEventListener('focusout', onFocus);
        undo.push(() => { window.removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('pointerleave', onLeave); top.removeEventListener('pointerover', onOver); top.removeEventListener('focusin', onFocus); top.removeEventListener('focusout', onFocus); });
      }
      const R = 250, PUSH = 26, PAR = 44;                        // reach of the pointer, strongest push, strongest parallax (px)
      let raf = 0, last = 0, visible = false, shown = top.offsetParent !== null;
      const frame = (now: number) => {
        raf = 0;
        if (dead || !visible || !shown) return;
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
        const t = now / 1000, k = 1 - Math.exp(-dt * 5.5), kp = 1 - Math.exp(-dt * 3);
        const mx = (px + window.scrollX - hx) / hz, my = (py + window.scrollY - hy) / hz;   // pointer inside the hero box, in the hero's own pixels
        const inside = has && my > -R && my < hh + R;
        nx += ((inside ? Math.max(-0.5, Math.min(0.5, mx / hw - 0.5)) : 0) - nx) * kp;
        ny += ((inside ? Math.max(-0.5, Math.min(0.5, my / hh - 0.5)) : 0) - ny) * kp;
        for (const o of tiles) {
          let tx = Math.sin(t * o.w1 + o.p1) * o.amp - nx * o.depth * PAR;
          let ty = Math.cos(t * o.w2 + o.p2) * o.amp * 1.25 - ny * o.depth * PAR * 0.7;
          let g = 0;
          if (o.el === hovered) { tx = o.x; ty = o.y; }           // the tile under the pointer holds still, so it cannot slide out from under it
          else if (inside) {
            const dx = o.cx - mx, dy = o.cy - my, d = Math.hypot(dx, dy);
            if (d < R && d > 0.5) {
              const u = d / R, f = PUSH * 6.75 * u * (1 - u) * (1 - u);       // nothing at the pointer itself, most a third of the way out, nothing at the edge
              tx += (dx / d) * f; ty += (dy / d) * f; g = (1 - u) * (1 - u);
            }
          }
          o.x += (tx - o.x) * k; o.y += (ty - o.y) * k; o.g += (g - o.g) * k;
          if (Math.abs(o.x - o.sx) > 0.08 || Math.abs(o.y - o.sy) > 0.08 || !(o.sx === o.sx)) {
            o.sx = o.x; o.sy = o.y;
            o.el.style.transform = `translate3d(${o.x.toFixed(2)}px,${o.y.toFixed(2)}px,0)`;
          }
          if (Math.abs(o.g - o.sg) > 0.025) { o.sg = o.g; o.el.style.setProperty('--g', o.g < 0.03 ? '0' : o.g.toFixed(2)); }
        }
        raf = requestAnimationFrame(frame);
      };
      const run = () => { if (!raf && visible && shown && !dead) { last = 0; raf = requestAnimationFrame(frame); } };
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { rootMargin: '80px 0px' });
      io.observe(top);
      const onResize = () => { shown = top.offsetParent !== null; if (shown) { measure(); run(); } };
      measure();
      window.addEventListener('resize', onResize, { passive: true });
      document.fonts?.ready.then(() => { if (!dead) measure(); });
      undo.push(() => {
        io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('resize', onResize);
        tiles.forEach((o) => { o.el.style.removeProperty('transform'); o.el.style.removeProperty('--g'); });
      });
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
      const first = 2008, vbw = svg.viewBox.baseVal.width || 1366;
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
        line.dataset.year = String(first + best);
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
      if (!fine) return;
      document.querySelectorAll<HTMLElement>('footer .mxp').forEach((mark) => {
        if (mark.offsetParent === null) return;
        const zone = mark.closest<HTMLElement>('footer') ?? mark;
        let box: DOMRect | null = null, queued = false, x = 0, y = 0;
        const paint = () => {
          queued = false;
          if (!box) return;
          mark.style.setProperty('--mx', `${(x - box.left).toFixed(1)}px`);
          mark.style.setProperty('--my', `${(y - box.top).toFixed(1)}px`);
          // full size over the word, fading out as the pointer moves up and away from it
          const above = Math.max(0, box.top - y), near = Math.max(0, 1 - above / (box.height * 1.4));
          mark.style.setProperty('--mr', (near * Math.max(110, box.width * 0.13)).toFixed(0));
        };
        const onMove = (e: PointerEvent) => {
          if (e.pointerType === 'touch') return;
          box = mark.getBoundingClientRect(); x = e.clientX; y = e.clientY;
          if (!queued) { queued = true; requestAnimationFrame(paint); }
        };
        const onLeave = () => { box = null; mark.style.setProperty('--mr', '0'); };
        zone.addEventListener('pointermove', onMove, { passive: true });
        zone.addEventListener('pointerleave', onLeave);
        undo.push(() => { zone.removeEventListener('pointermove', onMove); zone.removeEventListener('pointerleave', onLeave); mark.style.removeProperty('--mr'); mark.style.removeProperty('--mx'); mark.style.removeProperty('--my'); });
      });
    }

    // after the load event, when the browser has a quiet moment: none of this may hold up the first paint
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 250));
    if (document.readyState === 'complete') idle();
    else { window.addEventListener('load', idle, { once: true }); undo.push(() => window.removeEventListener('load', idle)); }

    return () => { dead = true; undo.reverse().forEach((f) => f()); };
  }, [pathname]);

  return null;
}
