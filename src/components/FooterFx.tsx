'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Footer effects, on every page (styles in src/styles/footerfx.css):
 *  - the 'tacianomm' wordmark is redrawn as a fine grid of dots on a canvas. Every dot has a small life of its own,
 *    a slow light wanders through the word, and near the pointer the dots move aside and brighten, then ease back.
 *  - the larger background dots wander, each on its own slow path, at a steady brightness, and fade out softly upward:
 *    no straight edge, nothing switches on or off.
 *  - a hand-drawn line under 'riskiest product assumption.' draws itself when the heading scrolls into view (once).
 * The real text stays in the page. Without JavaScript the board's own static dots show (with a soft top edge, from the CSS).
 * Under reduced motion there is no canvas and the underline is simply there.
 * Nothing runs before the page has loaded; the canvas is built only when the footer comes near the screen and its loop stops off screen.
 */
export default function FooterFx() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const undo: (() => void)[] = [];
    let dead = false;

    const start = () => {
      if (dead) return;
      document.querySelectorAll<HTMLElement>('footer').forEach((footer) => {
        underline(footer);
        if (!reduce) dots(footer);
      });
    };

    /* ---------- The drawn underline ---------- */
    function underline(footer: HTMLElement) {
      const h2 = footer.querySelector<HTMLElement>('h2');
      const s = h2?.querySelector<HTMLElement>('.s');
      if (!h2 || !s) return;
      const NS = 'http://www.w3.org/2000/svg';
      let svgs: SVGSVGElement[] = [];
      let drawn = false;
      let lastW = -1;

      // one stroke, a little uneven, like a line drawn by hand from left to right with a small lift at the end
      const path = (w: number, h: number, seed: number) => {
        const pts: [number, number][] = [[0.006, 0.62], [0.16, 0.42], [0.37, 0.58], [0.6, 0.36], [0.82, 0.5], [0.994, 0.26]];
        const P = pts.map(([x, y], i) => [x * w, (y + Math.sin(seed * 7.3 + i * 2.1) * 0.07) * h] as [number, number]);
        let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
        for (let i = 0; i < P.length - 1; i++) {                 // Catmull-Rom through the points, written as cubic curves
          const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
          d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
        }
        return d;
      };

      const build = () => {
        if (dead) return;
        if (h2.offsetParent === null) { svgs.forEach((x) => x.remove()); svgs = []; lastW = -1; return; }
        const hb = h2.getBoundingClientRect();
        if (Math.abs(hb.width - lastW) < 0.5 && svgs.length) return;   // same width: the lines still fit
        lastW = hb.width;
        svgs.forEach((x) => x.remove()); svgs = [];
        const fs = parseFloat(getComputedStyle(s).fontSize) || 16;
        // one box per line of the phrase (it wraps on phones); boxes on the same line are joined
        const lines: { l: number; r: number; b: number }[] = [];
        for (const r of Array.from(s.getClientRects())) {
          if (r.width < 2) continue;
          const last = lines[lines.length - 1];
          if (last && Math.abs(last.b - r.bottom) < fs * 0.4) { last.l = Math.min(last.l, r.left); last.r = Math.max(last.r, r.right); }
          else lines.push({ l: r.left, r: r.right, b: r.bottom });
        }
        lines.forEach((ln, i) => {
          const w = ln.r - ln.l, h = fs * 0.2;
          const svg = document.createElementNS(NS, 'svg');
          svg.setAttribute('class', 'ful' + (drawn ? ' on now' : ''));
          svg.setAttribute('aria-hidden', 'true');
          svg.setAttribute('focusable', 'false');
          svg.setAttribute('width', w.toFixed(1)); svg.setAttribute('height', h.toFixed(1));
          svg.setAttribute('viewBox', `0 0 ${w.toFixed(1)} ${h.toFixed(1)}`);
          svg.style.left = `${(ln.l - hb.left).toFixed(1)}px`;
          svg.style.top = `${(ln.b - hb.top - fs * 0.225).toFixed(1)}px`;
          svg.style.setProperty('--d', `${(0.3 + i * 0.6).toFixed(2)}s`);
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', path(w, h, i + 1));
          p.setAttribute('pathLength', '1');
          p.setAttribute('stroke-width', Math.max(1.6, fs * 0.042).toFixed(2));
          svg.appendChild(p);
          h2.appendChild(svg);
          svgs.push(svg);
        });
      };

      const show = () => { drawn = true; svgs.forEach((x) => x.classList.add('on')); };
      // nothing is measured until the footer is a screen away: measuring at load would force a layout of the whole page for something far below
      let ro: ResizeObserver | null = null, io: IntersectionObserver | null = null;
      const near = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting || dead) return;
        near.disconnect();
        build();
        ro = new ResizeObserver(() => build());
        ro.observe(h2);
        document.fonts?.ready.then(() => { lastW = -1; build(); });
        if (reduce) show();
        else {
          io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { show(); io?.disconnect(); } }, { threshold: 0.6 });
          io.observe(h2);
        }
      }, { rootMargin: '700px 0px' });
      near.observe(h2);
      undo.push(() => { near.disconnect(); io?.disconnect(); ro?.disconnect(); svgs.forEach((x) => x.remove()); svgs = []; });
    }

    /* ---------- The wordmark and the background dots, on one canvas ---------- */
    function dots(footer: HTMLElement) {
      const mark = footer.querySelector<HTMLElement>('.mxp');
      const panel = mark?.parentElement;
      if (!mark || !panel) return;

      const cv = document.createElement('canvas');
      cv.className = 'fdc';
      cv.setAttribute('aria-hidden', 'true');
      let ctx: CanvasRenderingContext2D | null = null;           // asked for only when the footer comes near

      const COL = ['#9FE5CC', '#7DB8E6', '#ECE8DC'];
      const LV = 6;                                              // brightness steps per colour (dots are drawn in batches)
      // word dots
      let n = 0, hx = new Float32Array(0), hy = hx, ox = hx, oy = hx, ee = hx, ph = hx, rf = hx, cl = new Uint8Array(0);
      let dx_ = hx, dy_ = hx, dr_ = hx, db_ = cl;                // this frame: place, radius, batch
      // background dots
      let m = 0, bx = hx, by = hx, bo = hx, bp = hx, ba = hx, bw1 = hx, bw2 = hx, bp1 = hx, bp2 = hx, bp3 = hx, bp4 = hx, br = hx, bc = cl;
      let fx = hx, fy = hx, fb = cl;
      let W = 0, H = 0, cw = 0, ch = 0, ext = 0, offX = 0, g = 4, r0 = 1.2, sc = 1, cq = 14, R = 110;
      let built = false, building = false, visible = false, raf = 0, tick = 0, lastMove = -1e9;
      let spW: HTMLCanvasElement[] = [], spB: HTMLCanvasElement[] = [];
      const spK = 1.12;                                          // the circle fills the picture up to a thin clear rim
      const sprite = (c: string, px: number) => {
        const d = Math.max(8, Math.ceil(px)), el = document.createElement('canvas');
        el.width = el.height = d;
        const x = el.getContext('2d');
        if (x) { x.fillStyle = c; x.beginPath(); x.arc(d / 2, d / 2, d / 2 / spK, 0, 6.283); x.fill(); }
        return el;
      };
      let px = 0, py = 0, has = false, mx = 0, my = 0;
      const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

      const build = async () => {
        if (dead || building) return;
        if (mark.offsetParent === null) { built = false; mark.classList.remove('fx-on'); return; }
        building = true;
        try {
          ctx = ctx || cv.getContext('2d');
          if (!ctx) return;
          const cs = getComputedStyle(mark);
          const fs = parseFloat(cs.fontSize) || 100;
          await document.fonts?.ready;
          try { await document.fonts.load(`900 condensed ${Math.round(fs)}px Archivo`, 'tacianomm'); } catch { /* the fallback face still draws a word */ }
          if (dead) return;
          const mr = mark.getBoundingClientRect(), pr = panel.getBoundingClientRect();
          W = mr.width; H = mr.height;
          if (W < 20 || H < 10) return;
          ext = Math.round(H * 0.38);                            // the dot field reaches this far above the word and fades out there
          offX = mr.left - pr.left;                              // the word inside the canvas (the canvas spans the whole panel)
          cw = Math.ceil(pr.width); ch = Math.ceil(H + ext);
          cq = pr.width / 100;
          sc = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(3.2e6 / (cw * ch)));   // sharp on phones, capped on very large screens
          cv.width = Math.round(cw * sc); cv.height = Math.round(ch * sc);
          cv.style.left = `${(-offX).toFixed(1)}px`; cv.style.top = `${-ext}px`;
          cv.style.width = `${cw}px`; cv.style.height = `${ch}px`;
          R = Math.max(70, W * 0.085);

          // 1) the word's shape: draw it once off screen with the page's own font, then read which grid cells it covers
          const ss = W < 900 ? 2 : 1;                            // small screens: sample at double size
          const oc = document.createElement('canvas');
          oc.width = Math.ceil(W * ss); oc.height = Math.ceil(H * ss);
          const o = oc.getContext('2d', { willReadFrequently: true });
          if (!o) return;
          o.font = `900 condensed ${fs * ss}px Archivo, sans-serif`;
          const ls = parseFloat(cs.letterSpacing) || 0;
          try { (o as unknown as { letterSpacing: string }).letterSpacing = `${ls * ss}px`; } catch { /* older browsers: no letter spacing */ }
          const txt = (mark.textContent || 'tacianomm').trim().toLowerCase();
          const tm = o.measureText(txt);
          const A = tm.fontBoundingBoxAscent || fs * ss * 0.88, D = tm.fontBoundingBoxDescent || fs * ss * 0.21;
          const base = (H * ss - (A + D)) / 2 + A;               // where the baseline sits in a line box of this height
          const tw = tm.width + ls * ss;                         // the page sets the word at 80% width, the canvas can only ask for 75%: stretch to fit
          o.setTransform((W * ss) / Math.max(1, tw), 0, 0, 1, 0, 0);
          o.fillStyle = '#fff'; o.textBaseline = 'alphabetic';
          o.fillText(txt, 0, base);
          o.setTransform(1, 0, 0, 1, 0, 0);
          const img = o.getImageData(0, 0, oc.width, oc.height).data;
          const al = (x: number, y: number) => {
            const xi = Math.round(x * ss), yi = Math.round(y * ss);
            return xi < 0 || yi < 0 || xi >= oc.width || yi >= oc.height ? 0 : img[(yi * oc.width + xi) * 4 + 3] / 255;
          };
          g = Math.max(2.6, W * 0.0036);                         // grid pitch: 5.2 px at 1440 wide (the board's grid was 11.2 px)
          r0 = Math.max(0.8, g * 0.3);
          const cols = Math.ceil(W / g), rows = Math.ceil(H / g), q = g * 0.27;
          const X: number[] = [], Y: number[] = [], F: number[] = [];
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
            const x = (i + 0.5) * g, y = (j + 0.5) * g;
            const c = (al(x, y) * 2 + al(x - q, y - q) + al(x + q, y - q) + al(x - q, y + q) + al(x + q, y + q)) / 6;
            // about four cells in ten are left empty, so the word is a little harder to read (Taciano, 26 Dec 02:30: 'a little more sparse')
            if (c > 0.3 && rnd(j * cols + i, 21) < 0.6) { X.push(x + offX); Y.push(y + ext); F.push(0.5 + 0.5 * c); }   // edge cells get a smaller dot, so the letters keep their outline
          }
          n = X.length;
          hx = Float32Array.from(X); hy = Float32Array.from(Y); rf = Float32Array.from(F);
          ox = new Float32Array(n); oy = new Float32Array(n); ee = new Float32Array(n); ph = new Float32Array(n); cl = new Uint8Array(n);
          dx_ = new Float32Array(n); dy_ = new Float32Array(n); dr_ = new Float32Array(n); db_ = new Uint8Array(n);
          for (let i = 0; i < n; i++) { ph[i] = rnd(i, 1) * 6.283; const c = rnd(i, 2); cl[i] = c < 0.72 ? 0 : c < 0.93 ? 1 : 2; }

          // 2) the background dots: three kinds as on the board (mint, blue, small cream), scattered, each with its own slow path
          const kinds = [{ p: 3.1, r: 0.2, c: 0 }, { p: 4.3, r: 0.22, c: 1 }, { p: 1.9, r: 0.085, c: 2 }];
          const BX: number[] = [], BY: number[] = [], BR: number[] = [], BC: number[] = [], BA: number[] = [];
          let s = 0;
          for (const k of kinds) {
            const pit = Math.max(k.p * cq, k.c === 2 ? 9 : 16);
            for (let y = -pit; y < ch + pit; y += pit) for (let x = -pit; x < cw + pit; x += pit) {
              s++;
              BX.push(x + (rnd(s, 3) - 0.5) * pit * 0.9); BY.push(y + (rnd(s, 4) - 0.5) * pit * 0.9);
              BR.push(Math.max(0.7, k.r * cq * (0.75 + rnd(s, 5) * 0.5))); BC.push(k.c); BA.push(pit * (0.35 + rnd(s, 6) * 0.45));
            }
          }
          m = BX.length;
          bx = Float32Array.from(BX); by = Float32Array.from(BY); br = Float32Array.from(BR); bc = Uint8Array.from(BC); ba = Float32Array.from(BA);
          bo = new Float32Array(m); bp = new Float32Array(m);
          bw1 = new Float32Array(m); bw2 = new Float32Array(m); bp1 = new Float32Array(m); bp2 = new Float32Array(m); bp3 = new Float32Array(m); bp4 = new Float32Array(m);
          fx = new Float32Array(m); fy = new Float32Array(m); fb = new Uint8Array(m);
          for (let i = 0; i < m; i++) {
            bw1[i] = 0.1 + rnd(i, 7) * 0.2; bw2[i] = 0.27 + rnd(i, 8) * 0.36;   // one lap in 21 to 63 s, with a faster, smaller wobble on top
            bp1[i] = rnd(i, 9) * 6.283; bp2[i] = rnd(i, 10) * 6.283; bp3[i] = rnd(i, 11) * 6.283; bp4[i] = rnd(i, 12) * 6.283;
          }

          spW = COL.map((c) => sprite(c, r0 * 1.5 * 2 * spK * sc));
          spB = COL.map((c) => sprite(c, 0.28 * cq * 2 * spK * sc));
          if (!cv.isConnected) mark.appendChild(cv);
          built = true;
          frame(performance.now(), true);                        // one frame is on the canvas before it shows
          mark.classList.add('fx-on');
          run();
        } finally { building = false; }
      };

      const sstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

      let last = 0;
      const frame = (now: number, force = false) => {
        raf = 0;
        if (dead || !built || !ctx || (!visible && !force)) return;
        const active = now - lastMove < 1600;
        tick++;
        if (!force && !active && tick % 2) { raf = requestAnimationFrame(frame); return; }   // slow drift: every second frame is plenty; full rate while the pointer is at work
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
        const t = now / 1000, k = 1 - Math.exp(-dt * 7), kb = 1 - Math.exp(-dt * 3.2);
        if (has) { const r = cv.getBoundingClientRect(); mx = px - r.left; my = py - r.top; }
        const R2 = R * R, PUSH = g * 1.5, kx = 6.283 / (W * 0.46), ky = 6.283 / (H * 1.7);

        for (let i = 0; i < n; i++) {
          let tx = 0, ty = 0, e = 0;
          if (has) {
            const dx = hx[i] - mx, dy = hy[i] - my, d2 = dx * dx + dy * dy;
            if (d2 < R2) { const d = Math.sqrt(d2) || 1, u = 1 - d / R, f = u * u * PUSH; tx = (dx / d) * f; ty = (dy / d) * f; e = u * u; }
          }
          ox[i] += (tx - ox[i]) * k; oy[i] += (ty - oy[i]) * k; ee[i] += (e - ee[i]) * k;
          const p = ph[i], x = hx[i], y = hy[i];
          // a slow light that wanders through the word: never dark, so no dot ever switches off
          const w = 0.5 + 0.5 * Math.sin(x * kx + t * 0.33 + 1.7 * Math.sin(y * ky - t * 0.21 + x * kx * 0.41));
          const a = Math.min(1, 0.52 + 0.38 * w + 0.5 * ee[i]);
          dx_[i] = x + ox[i] + Math.sin(t * 0.62 + p) * g * 0.17;
          dy_[i] = y + oy[i] + Math.cos(t * 0.49 + p * 1.7) * g * 0.17;
          dr_[i] = r0 * rf[i] * (0.86 + 0.2 * w + 0.42 * ee[i]);
          db_[i] = (ee[i] > 0.62 ? 2 : cl[i]) * LV + Math.min(LV - 1, Math.floor(((a - 0.4) / 0.6) * LV));
        }
        const fadeTo = ext + H * 0.28;
        for (let i = 0; i < m; i++) {
          const A = ba[i];
          let x = bx[i] + A * (Math.sin(t * bw1[i] + bp1[i]) + 0.45 * Math.sin(t * bw2[i] + bp2[i]));
          let y = by[i] + A * (Math.cos(t * bw1[i] * 0.83 + bp3[i]) + 0.45 * Math.sin(t * bw2[i] * 1.13 + bp4[i]));
          let tx = 0, ty = 0;
          if (has) {
            const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy, RR = R * 1.25;
            if (d2 < RR * RR) { const d = Math.sqrt(d2) || 1, u = 1 - d / RR, f = u * u * R * 0.2; tx = (dx / d) * f; ty = (dy / d) * f; }
          }
          bo[i] += (tx - bo[i]) * kb; bp[i] += (ty - bp[i]) * kb;
          x += bo[i]; y += bp[i];
          fx[i] = x; fy[i] = y;
          const env = sstep(ext * 0.04, fadeTo, y);              // brightness depends only on height: full over the word, nothing at the top
          fb[i] = env < 0.03 ? 255 : bc[i] * LV + Math.min(LV - 1, Math.floor(env * LV));
        }

        // every dot is a small ready-made picture of a circle (one per colour): thousands of those per frame are cheap, thousands of drawn arcs are not
        ctx.setTransform(sc, 0, 0, sc, 0, 0);
        ctx.clearRect(0, 0, cw, ch);
        for (let b = 0; b < 3 * LV; b++) {
          const sp = spW[Math.floor(b / LV)];
          ctx.globalAlpha = 0.4 + 0.6 * ((b % LV) + 0.5) / LV;
          for (let i = 0; i < n; i++) if (db_[i] === b) { const d = dr_[i] * spK; ctx.drawImage(sp, dx_[i] - d, dy_[i] - d, d * 2, d * 2); }
        }
        for (let b = 0; b < 3 * LV; b++) {
          const sp = spB[Math.floor(b / LV)];
          ctx.globalAlpha = 0.4 * ((b % LV) + 0.5) / LV;
          for (let i = 0; i < m; i++) if (fb[i] === b) { const d = br[i] * spK; ctx.drawImage(sp, fx[i] - d, fy[i] - d, d * 2, d * 2); }
        }
        ctx.globalAlpha = 1;
        if (!force) raf = requestAnimationFrame(frame);
      };
      const run = () => { if (!raf && visible && built && !dead) { last = 0; raf = requestAnimationFrame(frame); } };

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !built) build(); else run();
      }, { rootMargin: '300px 0px' });
      io.observe(panel);

      const onMove = (e: PointerEvent) => { if (e.pointerType === 'touch') return; px = e.clientX; py = e.clientY; has = true; lastMove = performance.now(); };
      const onLeave = () => { has = false; lastMove = performance.now(); };
      if (fine) { footer.addEventListener('pointermove', onMove, { passive: true }); footer.addEventListener('pointerleave', onLeave); }

      let rt = 0, rw = -1;
      const ro = new ResizeObserver(() => {
        const w = mark.getBoundingClientRect().width;
        if (rw < 0) { rw = w; return; }                          // the first call is the observer reporting the size it starts with
        if (Math.abs(w - rw) < 1) return;
        rw = w;
        clearTimeout(rt);
        rt = window.setTimeout(() => { if (visible || built) build(); }, 180);
      });
      ro.observe(mark);

      undo.push(() => {
        io.disconnect(); ro.disconnect(); clearTimeout(rt); cancelAnimationFrame(raf);
        footer.removeEventListener('pointermove', onMove); footer.removeEventListener('pointerleave', onLeave);
        mark.classList.remove('fx-on'); cv.remove();
      });
    }

    // after the load event, in a quiet moment: none of this may hold up the first paint
    let idleId = 0, viaIdle = false;
    const idle = () => {
      if (typeof requestIdleCallback === 'function') { viaIdle = true; idleId = requestIdleCallback(start, { timeout: 1500 }); }
      else idleId = setTimeout(start, 250) as unknown as number;
    };
    if (document.readyState === 'complete') idle();
    else { window.addEventListener('load', idle, { once: true }); undo.push(() => window.removeEventListener('load', idle)); }

    return () => {
      dead = true;
      if (viaIdle) cancelIdleCallback(idleId); else clearTimeout(idleId);
      undo.reverse().forEach((f) => f());
    };
  }, [pathname]);

  return null;
}
