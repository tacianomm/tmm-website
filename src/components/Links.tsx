'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/** Internal links inside the static board HTML: move between pages without a full reload, and fetch the next page on hover or touch.
 *  A move to another page is carried by a green sheet (Ideas board, no. 8): it slides up over the page being left, the new page loads
 *  under it, and it leaves upward. Back and Forward, reduced motion and same-page links skip the sheet. */
const SHEET_IN = 560, SHEET_OUT = 720;
/** The sheet has two colours, picked by the page it brings: navy for a page that opens on green, green for all the others, so it never melts into the page under it. */
const OPENS_GREEN = ['/education'];
const clean = (p: string) => p.replace(/\/$/, '') || '/';
let sheetBusy = false, sheetTimer = 0;
const sheetEl = () => {
  let s = document.getElementById('sheet');
  if (!s) { s = document.createElement('div'); s.id = 'sheet'; s.setAttribute('aria-hidden', 'true'); document.body.append(s); }
  return s;
};
const sheetReset = () => { window.clearTimeout(sheetTimer); const s = document.getElementById('sheet'); if (s) s.className = ''; document.documentElement.classList.remove('via-sheet'); document.querySelectorAll('.is-going').forEach((a) => a.classList.remove('is-going')); sheetBusy = false; };

export default function Links() {
  const router = useRouter();
  const pathname = usePathname();
  // the top menu marks the page it is on (a project page counts as Work)
  useEffect(() => {
    const here = clean(pathname);
    document.querySelectorAll<HTMLAnchorElement>('.board nav a.nl').forEach((a) => { const p = a.getAttribute('href')!.replace('#', '/'); if (p === here || here.startsWith(p + '/')) a.setAttribute('aria-current', p === here ? 'page' : 'true'); });
  }, [pathname]);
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
      const same = clean(a.pathname) === clean(location.pathname);
      if (same || matchMedia('(prefers-reduced-motion: reduce)').matches) { router.push(url); return; }
      if (sheetBusy) return;
      sheetBusy = true;
      router.prefetch(a.pathname);
      a.classList.add('is-going');              // the link's own click animation (src/styles/menu.css)
      const s = sheetEl();
      s.dataset.c = OPENS_GREEN.includes(clean(a.pathname)) ? 'navy' : 'green';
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
