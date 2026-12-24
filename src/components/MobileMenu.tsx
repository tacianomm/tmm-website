'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [['/', 'Home'], ['/about', 'About'], ['/#how', 'How I work'], ['/work', 'Work'], ['/education', 'Education'], ['/awards', 'Teaching'], ['/timeline', 'Timeline'], ['/contact', "Let's talk"]] as const;

/** Phone and tablet menu: a button fixed at the top right and a full-screen list. Also opens from the hero's own "Menu" link. */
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
  return (
    <div className={`mm${open ? ' on' : ''}`}>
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
