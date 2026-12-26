'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [['/', 'Home'], ['/about', 'About'], ['/how-i-work', 'How I work'], ['/work', 'Work'], ['/education', 'Education'], ['/awards', 'Teaching'], ['/timeline', 'Timeline'], ['/contact', "Let's talk"]] as const;

/** Menu: a button fixed at the top right and a full-screen list. Always there on phones and tablets; on desktop it appears after the first screen. Also opens from the phone hero's own "Menu" link. */
export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a[href="#menu"]')) { e.preventDefault(); setOpen(true); } };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);
  useEffect(() => { document.documentElement.classList.toggle('menu-open', open); }, [open]);
  // Past the first screen the page's own nav is out of sight: the button takes over on desktop too.
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);
  return (
    <div className={`mm${open ? ' on' : ''}${past ? ' past' : ''}`}>
      <button type="button" className="mm-btn" aria-expanded={open} aria-controls="mm-panel" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="mm-panel" className="mm-panel" aria-label="Site" aria-hidden={!open}>
        {links.map(([href, label], i) => (
          <Link key={href} href={href} tabIndex={open ? 0 : -1} style={{ transitionDelay: `${open ? 60 + i * 45 : 0}ms` }} onClick={() => setOpen(false)}>
            <span>{String(i + 1).padStart(2, '0')}</span>{label}
          </Link>
        ))}
        <p>tacianomm@gmail.com</p>
      </nav>
    </div>
  );
}
