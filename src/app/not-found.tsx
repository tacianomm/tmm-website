import type { Metadata } from 'next';
import Link from 'next/link';
import { readBoard, renderHtml } from '@/components/Board';
import LoopVideo from '@/components/LoopVideo';
import '@/styles/boards/project.css';
import '@/styles/not-found.css';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } };

/** 404 in the site's own frame: the same nav and footer as a project page, and the three places people usually want. */
export default function NotFound() {
  return (
    <div className="board b-project">
      <div className="pg" style={{ containerType: 'inline-size', background: '#06111C', color: '#ECE8DC', fontFamily: "'Archivo', sans-serif", minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {renderHtml(readBoard('_nav'))}
        <section className="nf">
          <p className="m" style={{ color: '#9FE5CC' }}>( 404 ) Page not found</p>
          <div className="nf-pic">
            <LoopVideo />
            <h1 className="k">This is not the page you&apos;re looking for. <span className="s">Keep browsing.</span></h1>
          </div>
          <div className="nf-go">
            <Link className="pill on" href="/work">See the work</Link>
            <Link className="pill" href="/timeline">Timeline</Link>
            <Link className="pill" href="/connect">Contact</Link>
            <Link className="pill" href="/">Home</Link>
          </div>
        </section>
        {renderHtml(readBoard('_footer'))}
      </div>
    </div>
  );
}
