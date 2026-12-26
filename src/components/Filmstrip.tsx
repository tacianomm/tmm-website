'use client';
import { useEffect } from 'react';

/**
 * TEDx filmstrip on Awards (styles in src/styles/filmstrip.css, markup from scripts/import_boards.py).
 * Without this script the strip is a plain sideways row that swipes and snaps: that is also what phones,
 * touch screens and reduced motion get. With a mouse, a wide screen and motion allowed, the section pins
 * (position: sticky, switched on by the class "fs-on") and the photos travel sideways with the page scroll,
 * one large photo at a time. The script only reads the scroll position and writes one transform on the row,
 * one variable per photo and the counter.
 */
const STEP = 0.45;      // page scroll per photo while pinned, in screen heights
const MIN_H = 560;      // shorter windows keep the swipe row: a pinned photo would be too small

export default function Filmstrip() {
  useEffect(() => {
    const track = document.querySelector<HTMLElement>('.b-awards .fst');
    const pin = track?.querySelector<HTMLElement>('.fsp');
    const wrap = track?.querySelector<HTMLElement>('.fsx');
    const row = wrap?.querySelector<HTMLElement>('.fs');
    if (!track || !pin || !wrap || !row) return;
    const items = [...row.querySelectorAll<HTMLElement>(':scope > .dg')];
    const num = track.querySelector<HTMLElement>('.fsn');
    const n = items.length;
    if (n < 2) return;
    const mq = matchMedia('(min-width: 861px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

    let pinned = false, raf = 0, travel = 0, maxX = 0, lastI = -1, lastX = NaN;
    const paint = (p: number) => {
      const at = p * (n - 1), i = Math.round(at);
      for (let k = 0; k < n; k++) items[k].style.setProperty('--f', Math.max(0, 1 - Math.abs(k - at)).toFixed(3));
      track.style.setProperty('--fp', p.toFixed(4));
      if (i !== lastI && num) { lastI = i; num.textContent = String(i + 1).padStart(2, '0'); }
    };
    const update = () => {
      raf = 0;
      if (pinned) {
        const p = travel > 0 ? Math.min(1, Math.max(0, -track.getBoundingClientRect().top / travel)) : 0;
        const x = Math.round(p * maxX * 10) / 10;
        if (x !== lastX) { lastX = x; row.style.transform = `translate3d(${-x}px,0,0)`; paint(p); }
      } else {
        const room = wrap.scrollWidth - wrap.clientWidth;
        paint(room > 0 ? Math.min(1, Math.max(0, wrap.scrollLeft / room)) : 0);
      }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

    const layout = () => {
      const vh = window.innerHeight, cw = track.clientWidth;
      let want = mq.matches && vh >= MIN_H, w = 0;
      track.classList.toggle('fs-on', want);      // measured in the state it will be shown in
      if (want) {
        // what the pinned box holds besides the photo: heading, text, the gap above the strip, the row's own padding, the counter
        const head = pin.firstElementChild as HTMLElement, counter = track.querySelector<HTMLElement>('.fsc');
        const cs = getComputedStyle(wrap), rs = getComputedStyle(row);
        const rest = head.offsetHeight + parseFloat(cs.marginTop) + parseFloat(rs.paddingTop) + parseFloat(rs.paddingBottom)
          + (counter ? counter.offsetHeight + parseFloat(getComputedStyle(counter).marginTop) : 0);
        const air = Math.max(28, vh * 0.045);
        w = Math.floor(Math.min(cw * 0.56, (vh - rest - 2 * air) * 1.6));
        if (w < cw * 0.3) { want = false; track.classList.remove('fs-on'); }      // not enough height for a large photo: keep the swipe row
      }
      if (want) {
        const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
        maxX = (n - 1) * (w + gap);
        travel = Math.round((n - 1) * STEP * vh);
        track.style.setProperty('--fw', `${w}px`);
        track.style.setProperty('--ft', `${travel}px`);
      } else {
        track.style.removeProperty('--fw'); track.style.removeProperty('--ft');
      }
      if (want !== pinned || !track.dataset.fs) {
        pinned = want; track.dataset.fs = want ? 'pin' : 'swipe';
        row.style.transform = ''; lastX = NaN;
        if (want) { wrap.scrollLeft = 0; wrap.removeAttribute('tabindex'); wrap.removeAttribute('role'); wrap.removeAttribute('aria-label'); }
        else { wrap.tabIndex = 0; wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', 'TEDx photos'); }   // a scrolling row must be reachable by keyboard
      }
      lastX = NaN; update();
    };

    // The photos are lazy. Once the section is within a screen and a half, fetch them all, so none is still blank when it slides in.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      row.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
    }, { rootMargin: '150% 0px' });
    near.observe(track);

    layout();
    window.addEventListener('scroll', queue, { passive: true });
    wrap.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', layout, { passive: true });
    mq.addEventListener('change', layout);
    document.fonts?.ready.then(layout);
    return () => {
      cancelAnimationFrame(raf); near.disconnect();
      window.removeEventListener('scroll', queue); wrap.removeEventListener('scroll', queue);
      window.removeEventListener('resize', layout); mq.removeEventListener('change', layout);
      track.classList.remove('fs-on'); delete track.dataset.fs;
      track.style.removeProperty('--fw'); track.style.removeProperty('--ft'); track.style.removeProperty('--fp');
      row.style.transform = '';
      items.forEach((el) => el.style.removeProperty('--f'));
      wrap.removeAttribute('tabindex'); wrap.removeAttribute('role'); wrap.removeAttribute('aria-label');
    };
  }, []);
  return null;
}
