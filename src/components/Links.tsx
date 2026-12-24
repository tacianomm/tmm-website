'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Internal links inside the static board HTML: move between pages without a full reload, and fetch the next page on hover or touch. */
export default function Links() {
  const router = useRouter();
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
      router.push(a.pathname + a.search + a.hash);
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
