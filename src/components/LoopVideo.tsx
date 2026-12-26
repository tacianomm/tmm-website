'use client';
import { useEffect, useRef } from 'react';

/** The 404 page's silent loop. It plays unless the visitor asks for reduced motion; until it can play, the poster shows. */
export default function LoopVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const set = () => { v.muted = true; if (still.matches) v.pause(); else v.play().catch(() => {}); };   // browsers start only muted videos by themselves
    set();
    still.addEventListener('change', set);
    return () => still.removeEventListener('change', set);
  }, []);
  return (
    <video ref={ref} muted loop playsInline preload="auto" width={320} height={146} poster="/img/404-light-poster.webp" aria-hidden="true">
      <source src="/video/404-light.webm" type="video/webm" />
      <source src="/video/404-light.mp4" type="video/mp4" />
    </video>
  );
}
