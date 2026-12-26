'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const links = [['/', 'Home'], ['/about', 'About'], ['/how-i-work', 'How I work'], ['/work', 'Work'], ['/education', 'Education'], ['/awards', 'Teaching'], ['/timeline', 'Timeline'], ['/contact', "Let's talk"]] as const;

/** Menu: a button fixed at the top right and a full-screen list. Always there on phones and tablets; on desktop it appears after the first screen. Also opens from the phone hero's own "Menu" link.
 *  Its links are plain links: <Links /> moves between pages, and the list stays open until the sheet has covered it. All motion is in src/styles/menu.css. */
export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);      // a new page came: the list is gone at once, under the sheet
  const panel = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const here = Math.max(0, links.findIndex(([href]) => (href === '/' ? pathname === '/' : pathname.startsWith(href))));
  const isHere = here > 0 || pathname === '/';
  useEffect(() => { setCut(true); setOpen(false); }, [pathname]);
  useEffect(() => {
    const show = () => { setCut(false); setOpen(true); };
    const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a[href="#menu"]')) { e.preventDefault(); show(); } };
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
  const turn = (n: number) => panel.current?.style.setProperty('--n', String(n));   // the big number rolls to the link pointed at
  return (
    <div className={`mm${open ? ' on' : ''}${past ? ' past' : ''}${cut ? ' cut' : ''}`}>
      <button type="button" className="mm-btn" aria-label={open ? 'Close menu' : 'Menu'} aria-expanded={open} aria-controls="mm-panel" onClick={() => { setCut(false); setOpen(!open); }}>
        <span className="rw"><span className="rt" data-t="Close">Menu</span></span><i aria-hidden="true" />
      </button>
      <nav id="mm-panel" ref={panel} className="mm-panel" aria-label="Site" aria-hidden={!open} style={{ '--n': here } as React.CSSProperties} onPointerLeave={() => turn(here)}>
        {links.map(([href, label], i) => (
          <a key={href} href={href} tabIndex={open ? 0 : -1} aria-current={isHere && i === here ? (pathname === href ? 'page' : 'true') : undefined} style={{ '--i': i } as React.CSSProperties}
            onPointerEnter={() => turn(i)} onFocus={() => turn(i)} onClick={() => { if (pathname === href) setOpen(false); }}>
            <span className="mi">{String(i + 1).padStart(2, '0')}</span><span className="rw"><span className="rt" data-t={label}>{label}</span></span>
          </a>
        ))}
        <p>tacianomm@gmail.com</p>
        <div className="mo" aria-hidden="true"><i /></div>
      </nav>
    </div>
  );
}
