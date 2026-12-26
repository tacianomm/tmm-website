'use client';
import { useEffect } from 'react';

/** The evidence gate on the How I work page leans a little toward the pointer. Fine pointers only, and not under reduced motion. */
export default function HowPointer() {
  useEffect(() => {
    const box = document.querySelector<HTMLElement>('[data-how]');
    if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
        box.style.setProperty('--tx', x.toFixed(3));
        box.style.setProperty('--ty', y.toFixed(3));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
