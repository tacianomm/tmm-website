'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/** Internal links inside the static board HTML: move between pages without a full reload, and fetch the next page on hover or touch.
 *  A move to another page is carried by a green sheet (Ideas board, no. 8): it slides up over the page being left, the new page loads
 *  under it, and it leaves upward. Back and Forward, reduced motion and same-page links skip the sheet. */
const SHEET_IN = 560, SHEET_OUT = 720;
let sheetBusy = false, sheetTimer = 0;
const sheetEl = () => {
  let s = document.getElementById('sheet');
  if (!s) { s = document.createElement('div'); s.id = 'sheet'; s.setAttribute('aria-hidden', 'true'); document.body.append(s); }
  return s;
};
const sheetReset = () => { window.clearTimeout(sheetTimer); const s = document.getElementById('sheet'); if (s) s.className = ''; document.documentElement.classList.remove('via-sheet'); sheetBusy = false; };

export default function Links() {
  const router = useRouter();
  const pathname = usePathname();
  // the new page has arrived under the sheet: let it rise and take the sheet away
  useEffect(() => {
    const s = document.getElementById('sheet');
    if (!s || !s.classList.contains('up')) return;
    window.clearTimeout(sheetTimer);
    document.documentElement.classList.add('via-sheet');
    requestAnimationFrame(() => requestAnimationFrame(() => { s.className = 'out'; sheetTimer = window.setTimeout(sheetReset, SHEET_OUT + 80); }));
  }, [pathname]);
  useEffect(() => {
    const internal = (t: EventTarget | null) => {
      const a = (t as HTMLElement | null)?.closest?.<HTMLAnchorElement>('a[href^="/"]');
      return a && !a.target && !a.hasAttribute('download') && a.origin === location.origin ? a : null;
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = internal(e.target);
      if (!a) return;
      e.preventDefault();
      const url = a.pathname + a.search + a.hash;
      const same = a.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '');
      if (same || matchMedia('(prefers-reduced-motion: reduce)').matches) { router.push(url); return; }
      if (sheetBusy) return;
      sheetBusy = true;
      router.prefetch(a.pathname);
      const s = sheetEl();
      void s.offsetWidth;                       // the sheet's resting place is painted before it starts to move
      s.className = 'up';
      window.setTimeout(() => router.push(url), SHEET_IN);
      sheetTimer = window.setTimeout(sheetReset, SHEET_IN + 6000);   // the page never came: give the old one back
    };
    const seen = new Set<string>();
    const warm = (e: Event) => { const a = internal(e.target); if (a && !seen.has(a.pathname)) { seen.add(a.pathname); router.prefetch(a.pathname); } };
    document.addEventListener('click', onClick);
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('pointerover', warm); document.removeEventListener('touchstart', warm); };
  }, [router]);
  return null;
}
