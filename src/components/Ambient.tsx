'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Ambient motion and pointer play (styles in src/styles/ambient.css):
 *  - home hero: the fractal and all the tiles move as one body, very slowly, and lean with the pointer; near tiles light up;
 *    on wide screens with a mouse the fractal is drawn live by a worker (public/w/herofield.js)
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
    /* Idea 02, with Taciano's change (26 Dec 2026): "very slowly, moving all photos together".
       The tiles no longer float each on its own path. The fractal and the 54 tiles move as one body: one slow drift and one very
       small rotation about the cloud's centre. The body leans a little with the pointer and tiles near the pointer light up.
       On wide screens with a mouse the fractal itself is drawn live in a worker (public/w/herofield.js) and fades in over the poster image. */
    function hero() {
      const top = document.querySelector<HTMLElement>('.b-main #top');
      if (!top) return;
      const els = [...top.querySelectorAll<HTMLElement>('.ft')];
      if (!els.length) return;
      const fxw = top.querySelector<HTMLElement>('.fxw');
      const tiles = els.map((el) => ({ el, cx: 0, cy: 0, x: 0, y: 0, g: 0, sx: NaN, sy: NaN, sg: 0 }));
      // the body's own motion is for wide screens; on phones the CSS in ambient.css keeps the hero moving
      const ORIGIN = [0.69, 0.47];                              // the cloud's centre as a share of .fxw: the same numbers as transform-origin in ambient.css
      const body = matchMedia('(min-width: 861px)').matches && !!fxw;
      let hx = 0, hy = 0, hw = 1, hh = 1, hz = 1;               // hero box in page coordinates; hz is its CSS zoom (wide, short screens shrink the hero)
      let ox = 0, oy = 0;                                        // the cloud's centre, in the hero's own pixels: the point everything turns about
      const measure = () => {
        const r = top.getBoundingClientRect();
        // offset* below are in the hero's own (unzoomed) pixels, the pointer is in screen pixels: hz converts one to the other
        hz = top.offsetWidth ? (r.width / top.offsetWidth) || 1 : 1;
        hx = r.left + window.scrollX; hy = r.top + window.scrollY; hw = (r.width || 1) / hz; hh = (r.height || 1) / hz;
        // offset* ignore transforms, so the resting place is read without stopping the motion
        for (const t of tiles) { t.cx = t.el.offsetLeft + t.el.offsetWidth / 2; t.cy = t.el.offsetTop + t.el.offsetHeight / 2; }
        // the fractal turns about the point CSS names (transform-origin of .fxw); the tiles use the same point, so the two stay in step
        if (fxw) { ox = fxw.offsetLeft + fxw.offsetWidth * ORIGIN[0]; oy = fxw.offsetTop + fxw.offsetHeight * ORIGIN[1]; }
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

      /* The live fractal. The canvas sits over the poster inside .fxw and is painted by the worker; nothing of it runs on this thread. */
      let worker: Worker | null = null, sentX = 0, sentY = 0, live = false, running = false;
      const post = (m: unknown, t?: Transferable[]) => { try { worker?.postMessage(m, t ?? []); } catch { /* the worker is gone */ } };
      const canLive = body && fine && typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype;
      if (canLive && fxw) {
        const cv = document.createElement('canvas');
        cv.className = 'fxc'; cv.width = 1152; cv.height = 720; cv.setAttribute('aria-hidden', 'true');
        let t1 = 0;
        // a moment after the page's own start-up work, so the two do not compete for the processor
        const t0 = window.setTimeout(() => {
          if (dead) return;
          fxw.appendChild(cv);
          try {
            worker = new Worker('/w/herofield.js');
            const off = cv.transferControlToOffscreen();
            worker.onmessage = (e) => {
              if (e.data?.ready && !dead) {
                top.classList.add('live'); live = true;
                t1 = window.setTimeout(() => top.classList.add('live2'), 2800);   // once the canvas covers them, the still images stop crossfading
              }
              if (e.data?.stats) (window as unknown as { __hero?: unknown }).__hero = e.data.stats;
            };
            worker.onerror = () => { worker?.terminate(); worker = null; cv.remove(); };
            post({ init: true, canvas: off, w: cv.width, h: cv.height, debug: /[?&]herostats/.test(location.search) }, [off]);
            if (running) post({ run: true });
          } catch { worker = null; cv.remove(); }
        }, 700);
        undo.push(() => { clearTimeout(t0); clearTimeout(t1); worker?.terminate(); worker = null; cv.remove(); top.classList.remove('live', 'live2'); });
      }

      const R = 250, LEAN = 18;                                  // reach of the pointer's light, and how far the body leans with the pointer (px)
      const TAU = Math.PI * 2;
      let raf = 0, last = 0, clock = 0, visible = false, shown = top.offsetParent !== null;
      const setRun = (v: boolean) => { if (v !== running) { running = v; post({ run: v }); } };
      const frame = (now: number) => {
        raf = 0;
        if (dead || !visible || !shown || document.hidden) { setRun(false); return; }
        setRun(true);
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; clock += dt;
        const k = 1 - Math.exp(-dt * 5.5), kp = 1 - Math.exp(-dt * 3);
        const mx = (px + window.scrollX - hx) / hz, my = (py + window.scrollY - hy) / hz;   // pointer inside the hero box, in the hero's own pixels
        const inside = has && my > -R && my < hh + R;
        nx += ((inside ? Math.max(-0.5, Math.min(0.5, mx / hw - 0.5)) : 0) - nx) * kp;
        ny += ((inside ? Math.max(-0.5, Math.min(0.5, my / hh - 0.5)) : 0) - ny) * kp;
        // the one motion everything shares: under one degree of turn and a few pixels of drift, each over more than a minute, eased in from rest
        const ramp = 1 - Math.exp(-clock / 3);
        const th = body ? 0.014 * Math.sin((TAU * clock) / 97) * ramp : 0;
        const dx = body ? 10 * Math.sin((TAU * clock) / 71) * ramp : 0, dy = body ? 7 * Math.sin((TAU * clock) / 83 + 1.3) * ramp : 0;
        const cs = Math.cos(th) - 1, sn = Math.sin(th);
        const bx = dx - nx * LEAN, by = dy - ny * LEAN * 0.7;
        if (body && fxw) fxw.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) rotate(${th.toFixed(5)}rad) scale(1.09)`;
        for (const o of tiles) {
          const rx = o.cx - ox, ry = o.cy - oy;
          let tx = rx * cs - ry * sn + bx, ty = rx * sn + ry * cs + by, g = 0;
          if (o.el === hovered) { tx = o.x; ty = o.y; }           // the tile under the pointer holds still, so it cannot slide out from under it
          else if (inside) {
            const d = Math.hypot(o.cx + o.x - mx, o.cy + o.y - my);
            if (d < R) { const u = d / R; g = (1 - u) * (1 - u); }
          }
          o.x += (tx - o.x) * k; o.y += (ty - o.y) * k; o.g += (g - o.g) * k;
          if (Math.abs(o.x - o.sx) > 0.04 || Math.abs(o.y - o.sy) > 0.04 || !(o.sx === o.sx)) {
            o.sx = o.x; o.sy = o.y;
            o.el.style.transform = `translate3d(${o.x.toFixed(2)}px,${o.y.toFixed(2)}px,0)`;
          }
          if (Math.abs(o.g - o.sg) > 0.025) { o.sg = o.g; o.el.style.setProperty('--g', o.g < 0.03 ? '0' : o.g.toFixed(2)); }
        }
        // the pointer bends the figure itself too, a little and slowly
        if (live && (Math.abs(nx - sentX) > 0.01 || Math.abs(ny - sentY) > 0.01)) { sentX = nx; sentY = ny; post({ ptr: [nx, ny] }); }
        raf = requestAnimationFrame(frame);
      };
      const run = () => { if (!raf && visible && shown && !dead && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); else setRun(false); }, { rootMargin: '80px 0px' });
      io.observe(top);
      const onResize = () => { shown = top.offsetParent !== null; if (shown) { measure(); run(); } };
      const onVis = () => { if (document.hidden) setRun(false); else run(); };
      measure();
      window.addEventListener('resize', onResize, { passive: true });
      document.addEventListener('visibilitychange', onVis);
      document.fonts?.ready.then(() => { if (!dead) measure(); });
      undo.push(() => {
        io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis);
        tiles.forEach((o) => { o.el.style.removeProperty('transform'); o.el.style.removeProperty('--g'); });
        fxw?.style.removeProperty('transform');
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
      // moved: the wordmark, the background dots and the underline now live in FooterFx.tsx (26 Dec 2026)
    }

    // after the load event, when the browser has a quiet moment: none of this may hold up the first paint
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 250));
    if (document.readyState === 'complete') idle();
    else { window.addEventListener('load', idle, { once: true }); undo.push(() => window.removeEventListener('load', idle)); }

    return () => { dead = true; undo.reverse().forEach((f) => f()); };
  }, [pathname]);

  return null;
}
