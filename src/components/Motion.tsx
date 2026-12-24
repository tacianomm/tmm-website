'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

/** Site motion: smooth scroll, staggered reveals, counters, resting loops off screen, tap to expand on touch. */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    if (reduce) { root.classList.remove('js'); return; }
    gsap.registerPlugin(ScrollTrigger);
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let lenis: Lenis | undefined;
    let tick: ((t: number) => void) | undefined;
    if (fine) {
      lenis = new Lenis({ lerp: 0.1, anchors: true });
      lenis.on('scroll', ScrollTrigger.update);
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    const ctx = gsap.context(() => {
      // Reveals, staggered per batch that enters together
      ScrollTrigger.batch('.rv', {
        start: 'top 90%', once: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 34 }, {
          opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, overwrite: true,
          onStart: () => els.forEach((e) => e.classList.add('in')), clearProps: 'transform',
        }),
      });
      // Counters: plain figures count up once
      const num = /^(\D{0,4})(\d[\d,]*)(\.\d+)?(\D{0,7})$/;
      document.querySelectorAll<HTMLElement>('.k').forEach((el) => {
        if (el.children.length || el.closest('nav,h1,h2,h3')) return;
        const text = (el.textContent ?? '').trim();
        const m = num.exec(text);
        if (!m) return;
        const value = parseFloat((m[2] + (m[3] ?? '')).replace(/,/g, ''));
        if (!m[1] && !m[4] && value >= 1900 && value <= 2100) return; // a year is not a quantity
        const decimals = m[3] ? m[3].length - 1 : 0;
        const state = { v: 0 };
        const fmt = (v: number) => m[1] + (m[2].includes(',') ? v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : v.toFixed(decimals)) + m[4];
        el.style.fontVariantNumeric = 'tabular-nums';
        ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(state, { v: value, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(state.v); }, onComplete: () => { el.textContent = text; } }) });
      });
    });
    // Timeline: the winding line draws as the page scrolls
    const lines = gsap.context(() => {
      document.querySelectorAll<SVGPathElement>('path.wl').forEach((path) => {
        const len = path.getTotalLength();
        gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: path.closest('section'), start: 'top 70%', end: 'bottom 90%', scrub: 0.6 } });
      });
    });
    // Hero: layers drift a little with the pointer
    const hero = document.querySelector<HTMLElement>('.b-main #top');
    const drift = { x: 0, y: 0 };
    const toX = gsap.quickTo(drift, 'x', { duration: 1.2, ease: 'power3.out', onUpdate: () => hero?.style.setProperty('--px', drift.x.toFixed(4)) });
    const toY = gsap.quickTo(drift, 'y', { duration: 1.2, ease: 'power3.out', onUpdate: () => hero?.style.setProperty('--py', drift.y.toFixed(4)) });
    const onMove = (e: PointerEvent) => { if (!hero || !fine) return; const r = hero.getBoundingClientRect(); if (r.bottom < 0) return; toX((e.clientX - r.left) / r.width - 0.5); toY((e.clientY - r.top) / r.height - 0.5); };
    window.addEventListener('pointermove', onMove, { passive: true });
    // Loops rest off screen
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '200px 0px' });
    document.querySelectorAll('.board section, .board footer, .board > div > div').forEach((s) => io.observe(s));
    // Touch: first tap opens a tile, second tap follows its link
    const onTap = (ev: Event) => {
      if (fine) return;
      const t = (ev.target as HTMLElement).closest<HTMLElement>('.ft, .pct');
      document.querySelectorAll('.is-on').forEach((o) => { if (o !== t && !o.contains(t)) o.classList.remove('is-on'); });
      if (t && !t.classList.contains('is-on')) { ev.preventDefault(); t.classList.add('is-on'); t.closest('.cl')?.classList.add('is-on'); }
    };
    document.addEventListener('click', onTap, true);
    root.classList.add('motion-ready');
    requestAnimationFrame(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    document.fonts?.ready.then(onLoad);
    return () => {
      window.removeEventListener('load', onLoad);
      document.removeEventListener('click', onTap, true);
      window.removeEventListener('pointermove', onMove);
      io.disconnect(); ctx.revert(); lines.revert();
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, [pathname]);
  return null;
}
