import type { Metadata } from 'next';
import Link from 'next/link';
import { readBoard, renderHtml } from '@/components/Board';
import '@/styles/boards/project.css';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } };

/** 404 in the site's own frame: the same nav and footer as a project page, and the three places people usually want. */
export default function NotFound() {
  return (
    <div className="board b-project">
      <div className="pg" style={{ containerType: 'inline-size', background: '#06111C', color: '#ECE8DC', fontFamily: "'Archivo', sans-serif", minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {renderHtml(readBoard('_nav'))}
        <section style={{ padding: '7cqw 2.2cqw 9cqw' }}>
          <p className="m" style={{ color: '#9FE5CC' }}>( 404 ) Page not found</p>
          <h1 className="k" style={{ fontSize: 'max(9cqw, calc(9 * var(--kmin, 0px)))', marginTop: '1.4cqw' }}>This page <span className="s" style={{ fontSize: '1.04em' }}>is not here.</span></h1>
          <p className="b" style={{ maxWidth: '46cqw', marginTop: '2cqw', fontSize: 'clamp(15px, 1.5cqw, 22px)' }}>The link may be old, or the page has moved. The work, the timeline and the contact page are where they have always been.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1cqw', marginTop: '3cqw' }}>
            <Link className="pill on" href="/work">See the work</Link>
            <Link className="pill" href="/timeline">Timeline</Link>
            <Link className="pill" href="/contact">Contact</Link>
            <Link className="pill" href="/">Home</Link>
          </div>
        </section>
        {renderHtml(readBoard('_footer'))}
      </div>
    </div>
  );
}
