'use client';
import { useEffect } from 'react';

/** The testimonials strip on Home. The browser does the sliding (scroll snap); this adds the two arrows, the progress bar and dragging with a mouse, and moves it on by itself, one card at a time, back to the start after the last.
 *  It waits while the visitor is on it (mouse over, finger down, keyboard focus), off screen or in a hidden tab, and stays still for reduced motion. */
const EVERY = 4500;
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
    // by itself: any touch of the strip starts the wait again
    let timer = 0, over = false, held = false, seen = false;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const wait = () => { window.clearTimeout(timer); timer = window.setTimeout(tick, EVERY); };
    const tick = () => {
      if (seen && !over && !held && !drag && !still.matches && !document.hidden && !box.querySelector(':focus-visible')) {
        const end = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4;
        strip.scrollTo({ left: end ? 0 : (Math.round(strip.scrollLeft / step()) + 1) * step(), behavior: 'smooth' });
      }
      wait();
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') over = true; };
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse') { over = false; wait(); } };
    const hold = () => { held = true; }, release = () => { held = false; wait(); };
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wait(); }, { threshold: .5 });
    watch.observe(strip);
    box.addEventListener('pointerenter', enter); box.addEventListener('pointerleave', leave);
    box.addEventListener('touchstart', hold, { passive: true }); box.addEventListener('touchend', release); box.addEventListener('touchcancel', release);
    box.addEventListener('click', wait);
    prev.addEventListener('click', onPrev); next.addEventListener('click', onNext);
    strip.addEventListener('scroll', later, { passive: true }); strip.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('resize', later);
    paint();
    return () => {
      window.clearTimeout(timer); watch.disconnect();
      box.removeEventListener('pointerenter', enter); box.removeEventListener('pointerleave', leave);
      box.removeEventListener('touchstart', hold); box.removeEventListener('touchend', release); box.removeEventListener('touchcancel', release);
      box.removeEventListener('click', wait);
      cancelAnimationFrame(frame); prev.removeEventListener('click', onPrev); next.removeEventListener('click', onNext);
      strip.removeEventListener('scroll', later); strip.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('resize', later);
    };
  }, []);
  return null;
}
