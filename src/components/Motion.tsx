'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Site motion: smooth scroll, staggered reveals, counters, the timeline line, resting loops off screen, tap to expand on touch.
 * The animation libraries load after the page has painted, so they never hold up the first screen. Until they arrive the page
 * is simply static; when they do, only what starts below the screen is hidden and later revealed.
 */
export default function Motion() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const root = document.documentElement;
    // Page-change animation: only for pages reached by a link, not the one the visitor landed on.
    if (first.current) { first.current = false; document.querySelector('.pt')?.setAttribute('data-first', ''); }
    else root.classList.add('nav');

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const undo: (() => void)[] = [];
    let dead = false;

    // Loops rest off screen
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '200px 0px' });
    document.querySelectorAll('.board section, .board footer, .board > div > div').forEach((s) => io.observe(s));
    undo.push(() => io.disconnect());

    // Hero tiles: the colour layer is fetched when a tile is first pointed at, focused or tapped, and the rest once the page is idle
    const fill = (tile: Element | null) => tile?.querySelectorAll<HTMLElement>('[data-srcset], img[data-src]').forEach((el) => {
      if (el.dataset.srcset) { el.setAttribute('srcset', el.dataset.srcset); el.removeAttribute('data-srcset'); }
      if (el.dataset.src) { el.setAttribute('src', el.dataset.src); el.removeAttribute('data-src'); }
    });
    const onPoint = (ev: Event) => fill((ev.target as HTMLElement).closest?.('.ft') ?? null);
    document.addEventListener('pointerover', onPoint, { passive: true });
    document.addEventListener('focusin', onPoint);
    undo.push(() => { document.removeEventListener('pointerover', onPoint); document.removeEventListener('focusin', onPoint); });
    const warmTiles = () => {
      const tiles = [...document.querySelectorAll('.ft')].filter((t) => (t as HTMLElement).offsetParent !== null);
      let i = 0;
      const step = () => { if (dead || i >= tiles.length) return; fill(tiles[i++]); fill(tiles[i++]); setTimeout(step, 120); };
      step();
    };

    // Touch: first tap opens a tile, second tap follows its link
    const onTap = (ev: Event) => {
      if (fine) return;
      const t = (ev.target as HTMLElement).closest<HTMLElement>('.ft, .pct');
      document.querySelectorAll('.is-on').forEach((o) => { if (o !== t && !o.contains(t)) o.classList.remove('is-on'); });
      if (t && !t.classList.contains('is-on')) { ev.preventDefault(); ev.stopPropagation(); fill(t); t.classList.add('is-on'); t.closest('.cl')?.classList.add('is-on'); }
    };
    document.addEventListener('click', onTap, true);
    undo.push(() => document.removeEventListener('click', onTap, true));

    const start = async () => {
      if (dead) return;
      warmTiles();
      if (reduce) return;
      const [{ default: gsap }, { default: Lenis }] = await Promise.all([import('gsap'), import('lenis')]);
      if (dead) return;
      let lenis: InstanceType<typeof Lenis> | undefined;
      if (fine) {
        lenis = new Lenis({ lerp: 0.1, anchors: true });
        const l = lenis;
        const tick = (t: number) => l.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        undo.push(() => { gsap.ticker.remove(tick); l.destroy(); });
      }
      const ctx = gsap.context(() => {});
      undo.push(() => ctx.revert());
      // Reveals: what is on screen now stays as it is; what starts below is hidden, then rises in as it enters, staggered per group.
      // An IntersectionObserver does the watching: with a few hundred elements on the home page it costs far less than one scroll trigger each.
      const vh = window.innerHeight;
      const below = [...document.querySelectorAll<HTMLElement>('.rv')].filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.96) { el.classList.add('in'); return false; }
        return true;
      });
      ctx.add(() => gsap.set(below, { opacity: 0, y: 34 }));
      const reveal = new IntersectionObserver((entries) => {
        const els = entries.filter((e) => e.isIntersecting || e.boundingClientRect.top < 0).map((e) => e.target as HTMLElement);
        if (!els.length) return;
        els.forEach((e) => reveal.unobserve(e));
        ctx.add(() => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, overwrite: true, onStart: () => els.forEach((e) => e.classList.add('in')), clearProps: 'transform' }));
      }, { rootMargin: '0px 0px -10% 0px' });
      below.forEach((el) => reveal.observe(el));
      undo.push(() => reveal.disconnect());
      // Counters: plain figures count up once, when they come on screen
      const num = /^(\D{0,4})(\d[\d,]*)(\.\d+)?(\D{0,7})$/;
      const runs = new Map<Element, () => void>();
      const count = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { runs.get(e.target)?.(); runs.delete(e.target); count.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
      document.querySelectorAll<HTMLElement>('.k').forEach((el) => {
        if (el.children.length || el.closest('nav,h1,h2,h3,[role=heading]') || el.offsetParent === null) return;
        const text = (el.textContent ?? '').trim();
        const m = num.exec(text);
        if (!m) return;
        const value = parseFloat((m[2] + (m[3] ?? '')).replace(/,/g, ''));
        if (!m[1] && !m[4] && value >= 1900 && value <= 2100) return; // a year is not a quantity
        const decimals = m[3] ? m[3].length - 1 : 0;
        const state = { v: 0 };
        const fmt = (v: number) => m[1] + (m[2].includes(',') ? v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : v.toFixed(decimals)) + m[4];
        el.style.fontVariantNumeric = 'tabular-nums';
        runs.set(el, () => ctx.add(() => gsap.to(state, { v: value, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(state.v); }, onComplete: () => { el.textContent = text; } })));
        count.observe(el);
      });
      undo.push(() => { count.disconnect(); runs.forEach((_, el) => { /* leave the written figure */ void el; }); });
      // Timeline: the winding line draws as the page scrolls (the only scroll-scrubbed effect, so its plugin loads only there)
      const lines = document.querySelectorAll<SVGPathElement>('path.wl');
      if (lines.length) {
        const { ScrollTrigger } = await import('gsap/ScrollTrigger');
        if (dead) return;
        gsap.registerPlugin(ScrollTrigger);
        lenis?.on('scroll', ScrollTrigger.update);
        ctx.add(() => lines.forEach((path) => {
          const len = path.getTotalLength();
          gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: path.closest('section'), start: 'top 70%', end: 'bottom 90%', scrub: 0.6 } });
        }));
        requestAnimationFrame(() => ScrollTrigger.refresh());
        document.fonts?.ready.then(() => { if (!dead) ScrollTrigger.refresh(); });
      }
      // Hero: layers drift a little with the pointer
      const hero = document.querySelector<HTMLElement>('.b-main #top');
      if (hero && fine) {
        const drift = { x: 0, y: 0 };
        const toX = gsap.quickTo(drift, 'x', { duration: 1.2, ease: 'power3.out', onUpdate: () => hero.style.setProperty('--px', drift.x.toFixed(4)) });
        const toY = gsap.quickTo(drift, 'y', { duration: 1.2, ease: 'power3.out', onUpdate: () => hero.style.setProperty('--py', drift.y.toFixed(4)) });
        const onMove = (e: PointerEvent) => { const r = hero.getBoundingClientRect(); if (r.bottom < 0) return; toX((e.clientX - r.left) / r.width - 0.5); toY((e.clientY - r.top) / r.height - 0.5); };
        window.addEventListener('pointermove', onMove, { passive: true });
        undo.push(() => window.removeEventListener('pointermove', onMove));
      }
      root.classList.add('motion-ready');
    };
    // after the first paint and the load event, when the browser has a quiet moment
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(() => void start(), { timeout: 1200 }) : setTimeout(() => void start(), 200));
    if (document.readyState === 'complete') idle();
    else { window.addEventListener('load', idle, { once: true }); undo.push(() => window.removeEventListener('load', idle)); }

    return () => { dead = true; root.classList.remove('motion-ready'); undo.reverse().forEach((f) => f()); };
  }, [pathname]);
  return null;
}
