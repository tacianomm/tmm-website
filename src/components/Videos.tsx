'use client';
import { useEffect } from 'react';

/** Plays the videos of the Me and Highlights pages (links with data-yt) in a dialog. The player is only fetched on click, from YouTube's no-cookie address. Without scripts the links open YouTube. */
export default function Videos() {
  useEffect(() => {
    const box = document.createElement('dialog');
    box.className = 'yvd';
    box.innerHTML = '<button type="button" class="yvd-x" aria-label="Close the video">×</button><div class="yvd-f"></div>';
    document.body.append(box);
    const frame = box.querySelector<HTMLElement>('.yvd-f')!;
    const open = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-yt]');
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !box.showModal) return;
      e.preventDefault();
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
      f.title = a.dataset.title ?? 'Video'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.replaceChildren(f); box.setAttribute('aria-label', f.title); box.showModal();
    };
    const shut = (e: MouseEvent) => { if (e.target === box || (e.target as HTMLElement).closest('.yvd-x')) box.close(); };
    const stop = () => frame.replaceChildren();
    document.addEventListener('click', open); box.addEventListener('click', shut); box.addEventListener('close', stop);
    return () => { document.removeEventListener('click', open); box.remove(); };
  }, []);
  return null;
}
