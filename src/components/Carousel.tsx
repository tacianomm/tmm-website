'use client';
import { useEffect } from 'react';

/** The testimonials strip on Home. The browser does the sliding (scroll snap); this adds the two arrows, the progress bar and dragging with a mouse. It never moves by itself. */
export default function Carousel() {
  useEffect(() => {
    const box = document.querySelector<HTMLElement>('[data-car]'), strip = box?.querySelector<HTMLElement>('.tmh');
    if (!box || !strip) return;
    const [prev, next] = [...box.querySelectorAll<HTMLButtonElement>('[data-go]')], bar = box.querySelector<HTMLElement>('.tmh-b i')!;
    const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' as const : 'smooth' as const);
    const step = () => { const c = strip.children as HTMLCollectionOf<HTMLElement>; return c[1].offsetLeft - c[0].offsetLeft; };
    const go = (d: number) => { const gap = step() - (strip.children[0] as HTMLElement).offsetWidth, per = Math.max(1, Math.floor((strip.clientWidth + gap + 4) / step())); strip.scrollTo({ left: (Math.round(strip.scrollLeft / step()) + d * per) * step(), behavior: smooth() }); };
    let frame = 0;
    const paint = () => {
      frame = 0;
      const max = strip.scrollWidth - strip.clientWidth, x = strip.scrollLeft, w = strip.clientWidth / strip.scrollWidth;
      bar.style.width = `${w * 100}%`; bar.style.transform = `translateX(${max > 0 ? (x / max) * (1 / w - 1) * 100 : 0}%)`;
      prev.disabled = x < 4; next.disabled = x > max - 4;
    };
    const later = () => { frame ||= requestAnimationFrame(paint); };
    const onPrev = () => go(-1), onNext = () => go(1);
    // mouse drag; touch and trackpads scroll natively
    let from = 0, at = 0, drag = false;
    const down = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.button) return; drag = true; from = e.clientX; at = strip.scrollLeft; };
    const move = (e: PointerEvent) => { if (!drag) return; if (Math.abs(e.clientX - from) > 4) strip.classList.add('drag'); strip.scrollLeft = at - (e.clientX - from); };
    const up = (e: PointerEvent) => { if (!drag) return; drag = false; if (!strip.classList.contains('drag')) return; const by = e.clientX - from, s = step(); const to = (by < 0 ? Math.ceil : Math.floor)((at - by) / s - (by < 0 ? .15 : -.15)) * s; strip.scrollTo({ left: to, behavior: smooth() }); window.setTimeout(() => strip.classList.remove('drag'), 450); };
    prev.addEventListener('click', onPrev); next.addEventListener('click', onNext);
    strip.addEventListener('scroll', later, { passive: true }); strip.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('resize', later);
    paint();
    return () => {
      cancelAnimationFrame(frame); prev.removeEventListener('click', onPrev); next.removeEventListener('click', onNext);
      strip.removeEventListener('scroll', later); strip.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('resize', later);
    };
  }, []);
  return null;
}
