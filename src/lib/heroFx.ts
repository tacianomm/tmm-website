/**
 * The part of the home hero that CSS cannot do (src/styles/hero.css does the turning and the floating):
 *  - particles: one small canvas, about 30 pictures a second, resting while the hero is off screen
 *  - pointer: the body leans, photos near the pointer light up and fetch their colour version, an opened photo stays inside the hero
 *  - the fractal: started here, drawn in a worker (public/w/fractal.js)
 * Nothing on this thread runs per frame except the particles.
 */
type Dot = { x: number; y: number; r: number; o: number; c: string; a: number; s: number; p: number; up: number };
const INK = ['#9FE5CC', '#9FE5CC', '#ECE8DC', '#7DB8E6'];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Puts the colour photo of a tile in place; until then the tile shows the small tinted one. */
export function fillTile(tile: Element | null) {
  const img = tile?.querySelector<HTMLImageElement>('img[data-srcset]');
  if (img) { img.srcset = img.dataset.srcset!; img.removeAttribute('data-srcset'); }
}

// centre of the cloud, its half width and height, half width of the fractal: the same numbers as KINDS in scripts/hero.mjs
const SHAPE = { wide: { cx: 0.645, cy: 0.46, rx: 0.32, ry: 0.37, fr: 0.36 }, phone: { cx: 0.5, cy: 0.28, rx: 0.37, ry: 0.2, fr: 0.72 } };
type Fractal = { post: (m: unknown) => void; stop: () => void };

/** Starts the worker that draws the fractal. live: it keeps slowly changing shape; otherwise it is drawn once and the worker closes. */
export function drawFractal(top: HTMLElement, live: boolean): Fractal | null {
  const box = top.querySelector<HTMLElement>('.hf');
  if (!box || !top.offsetWidth || typeof Worker === 'undefined' || !('transferControlToOffscreen' in HTMLCanvasElement.prototype)) return null;
  const wide = top.id === 'top', k = SHAPE[wide ? 'wide' : 'phone'], cv = document.createElement('canvas'), size = wide ? 960 : 720;
  cv.className = 'fx'; cv.width = cv.height = size; box.append(cv);
  let lines: number[][] | null = null;
  if (wide) {                                                // each photo to its nearest neighbour, its fourth, and now and then its seventh
    const at = [...top.querySelectorAll<HTMLElement>('.ft')].map((e) => [0.5 + (parseFloat(e.style.left) / 100 - k.cx) / (2 * k.fr), 0.5 + ((parseFloat(e.style.top) / 100 - k.cy) * k.rx) / k.ry / (2 * k.fr)]);
    lines = at.flatMap((a, i) => at.map((b) => [Math.hypot(a[0] - b[0], a[1] - b[1]), b[0], b[1]]).sort((p, q) => p[0] - q[0]).filter((_, n) => n === 1 || n === 4 || (n === 7 && i % 3 === 0)).map((b) => [a[0], a[1], b[1], b[2]]));
  }
  const w = new Worker('/w/fractal.js'), off = cv.transferControlToOffscreen();
  w.onmessage = () => cv.classList.add('on');
  w.postMessage({ canvas: off, size, lines, live }, [off]);
  return { post: (m) => w.postMessage(m), stop: () => { w.terminate(); cv.remove(); } };
}

export function heroFx(top: HTMLElement, fine: boolean, fractal: Fractal | null): () => void {
  const wide = top.id === 'top', cl = top.querySelector<HTMLElement>('.cl'), hf = top.querySelector<HTMLElement>('.hf');
  if (!cl || !hf || !top.offsetWidth) return () => {};
  const undo: (() => void)[] = [];

  /* ---------- Particles ---------- */
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.className = 'hp'; cv.setAttribute('aria-hidden', 'true');
  cl.before(cv);
  const R = Math.random, dots: Dot[] = [];
  const add = (n: number, x0: number, x1: number, y0: number, y1: number, up: number) => {
    for (let i = 0; i < n; i++) dots.push({ x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0), r: (R() < 0.14 ? 2.3 : 0.8 + R() * 0.8) + up * 0.3, o: 0.35 + R() * 0.65, c: INK[(R() * 4) | 0], a: 0.004 + R() * 0.012, s: 0.15 + R() * 0.35, p: R() * 6.28, up });
  };
  if (wide) { add(80, 0.28, 1, 0.06, 0.9, 0); add(76, 0.005, 0.3, 0.08, 0.5, 1); } else add(40, 0, 1, 0.08, 0.55, 0);   // the second group floats up over the title
  let w = 0, h = 0, q = 1, raf = 0, last = 0, seen = false;
  const size = () => {
    const r = top.getBoundingClientRect();
    w = r.width; h = r.height; q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (w * h || 1)));   // never more than 2.6 million pixels
    cv.width = w * q; cv.height = h * q;
  };
  const draw = (now: number) => {
    raf = seen && !document.hidden ? requestAnimationFrame(draw) : 0;
    if (!g || now - last < 32) return;
    last = now; g.clearRect(0, 0, cv.width, cv.height);
    const t = now / 1000;
    for (const d of dots) {
      let y = d.y + Math.cos(t * d.s * 0.8 + d.p) * d.a, o = d.o * (0.7 + 0.3 * Math.sin(t * d.s * 1.7 + d.p * 3));
      if (d.up) { const u = (d.p / 6.28 + t * d.s * 0.028) % 1; y = 0.52 - u * 0.46 + Math.cos(t * d.s + d.p) * 0.006; o *= Math.min(1, u * 6, (1 - u) * 5); }
      g.globalAlpha = o; g.fillStyle = d.c;
      g.beginPath(); g.arc((d.x + Math.sin(t * d.s + d.p) * d.a) * cv.width, y * cv.height, d.r * q, 0, 6.283); g.fill();
    }
  };
  const go = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(draw); };
  size();
  const awake = () => { fractal?.post({ run: seen && !document.hidden }); go(); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; awake(); });
  io.observe(top); window.addEventListener('resize', size, { passive: true }); document.addEventListener('visibilitychange', awake);
  undo.push(() => { io.disconnect(); cancelAnimationFrame(raf); seen = false; window.removeEventListener('resize', size); document.removeEventListener('visibilitychange', awake); cv.remove(); });

  /* ---------- An opened photo grows from its middle, unless that would push it out of the hero ---------- */
  // how dark the shade behind the words is at a point of the hero, 0 to 1: the same shape as .hv in styles/hero.css
  const shade = (x: number, y: number) => {
    if (!wide) return clamp((y - 0.4) / 0.14, 0, 1);
    const d = Math.hypot((x - 0.14) / 0.62, (y - 0.92) / 0.58);
    return d < 0.34 ? 1 : d < 0.58 ? 1 - ((d - 0.34) / 0.24) * 0.18 : d < 1 ? 0.82 * (1 - (d - 0.58) / 0.42) : 0;
  };
  const open = (e: Event) => {
    const t = (e.target as Element).closest?.<HTMLElement>('.ft');
    if (!t || t.contains((e as PointerEvent).relatedTarget as Node | null)) return;
    const b = top.getBoundingClientRect(), r = t.getBoundingClientRect(), cap = t.querySelector('.cp') ? b.width * (wide ? 0.045 : 0.12) : 0;
    const x = r.left + r.width / 2 - b.left, y = r.top + r.height / 2 - b.top;
    const gw = (b.width * (parseFloat(t.style.getPropertyValue('--hw')) || 17)) / 100, gh = (gw * r.height) / r.width + cap, m = 10, z = b.width / top.offsetWidth;   // z: the hero's own zoom on wide, short screens
    const nav = top.querySelector('nav'), over = nav ? nav.getBoundingClientRect().bottom - b.top + m : wide ? m : 72;   // stay below the menu
    t.style.setProperty('--ax', `${((clamp(0.5, 1 - (b.width - m - x) / gw, (x - m) / gw) * gw) / z).toFixed(1)}px`);
    t.style.setProperty('--ay', `${((clamp(0.5, 1 - (b.height - m - y) / gh, (y - over) / gh) * gh) / z).toFixed(1)}px`);
    // Behind the words, the cloud comes in front of them so that the open photo is not covered. Its other photos then lose the shade that lay
    // over them, so each one is dimmed by as much instead: nothing else changes on screen.
    const up = shade((x - gw / 2) / b.width, (y + gh / 2) / b.height) > 0.02;
    if (up) for (const o of cl.querySelectorAll<HTMLElement>('.ft')) { const q = o.getBoundingClientRect(); o.style.setProperty('--dim', (0.42 * (1 - shade((q.left + q.width / 2 - b.left) / b.width, (q.top + q.height / 2 - b.top) / b.height))).toFixed(2)); }
    cl.classList.toggle('up', up);
  };
  const shut = (e: Event) => {
    const t = (e.target as Element).closest?.<HTMLElement>('.ft');
    if (t && !t.contains((e as PointerEvent).relatedTarget as Node | null)) { t.style.removeProperty('--ax'); t.style.removeProperty('--ay'); cl.classList.remove('up'); }
  };
  const ON = fine ? ['pointerover', 'focusin'] : ['pointerdown', 'focusin'], OFF = fine ? ['pointerout', 'focusout'] : ['focusout'];
  ON.forEach((n) => cl.addEventListener(n, open, { passive: true })); OFF.forEach((n) => cl.addEventListener(n, shut, { passive: true }));
  undo.push(() => { ON.forEach((n) => cl.removeEventListener(n, open)); OFF.forEach((n) => cl.removeEventListener(n, shut)); });

  /* ---------- Pointer: lean, light, fetch ---------- */
  if (fine && wide) {
    const { cx, cy } = SHAPE.wide;
    const tiles = [...cl.querySelectorAll<HTMLElement>('.ft')].map((el) => ({ el, u: parseFloat(el.style.left) / 100 - cx, v: parseFloat(el.style.top) / 100 - cy, g: 0 }));
    const spin = cl.getAnimations().find((a) => (a as CSSAnimation).animationName === 'h-cloud');
    let mx = 0, my = 0, queued = false;
    const paint = () => {
      queued = false;
      const b = top.getBoundingClientRect(), x = (mx - b.left) / b.width, y = (my - b.top) / b.height;
      if (y > 1.2) return;
      const nx = clamp(x - 0.5, -0.5, 0.5), ny = clamp(y - 0.5, -0.5, 0.5);
      hf.style.translate = cl.style.translate = `${(nx * -18).toFixed(1)}px ${(ny * -13).toFixed(1)}px`;
      fractal?.post({ ptr: [nx, ny] });                        // the pointer also bends the figure a little
      cv.style.translate = `${(nx * 34).toFixed(1)}px ${(ny * 24).toFixed(1)}px`;
      // where each photo is now, from the turn alone: no layout is read
      const e = spin?.effect?.getComputedTiming().progress ?? 0, a = -e * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
      const k = parseFloat(getComputedStyle(top).getPropertyValue('--k')) || 1.4, q2 = b.height / b.width;
      for (const t of tiles) {
        const X = t.u, Y = t.v * q2 * k, d = Math.hypot(cx + X * c - Y * s - x, cy * q2 + (X * s + Y * c) / k - y * q2);
        const n = d < 0.15 ? Math.round((1 - d / 0.15) ** 2 * 20) / 20 : 0;
        if (n > 0.1) fillTile(t.el);
        if (n !== t.g) { t.g = n; t.el.style.setProperty('--g', String(n)); }
      }
    };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; if (!queued) { queued = true; requestAnimationFrame(paint); } };
    top.addEventListener('pointermove', move, { passive: true });
    undo.push(() => top.removeEventListener('pointermove', move));
  }
  return () => undo.forEach((f) => f());
}
