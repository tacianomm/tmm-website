import type { Metadata } from 'next';
import Link from 'next/link';
import { readBoard, renderHtml } from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/seo';
import items from '../../../content/testimonials.json';
import '@/styles/boards/project.css';
import '@/styles/how.css';
import '@/styles/testimonials.css';

export const metadata: Metadata = pageMeta('/testimonials');

/** Recommendations as they stand on Taciano's LinkedIn profile (read 26 Dec 2026), word for word.
 *  No photos of the authors: initials only, until each person agrees to a photo. */
const LINKEDIN = 'https://www.linkedin.com/in/tacianomm/details/recommendations/';

export default function Page() {
  return (
    <>
      <JsonLd path="/testimonials" />
      <div className="board b-project b-how b-tm">
        <div className="pg" style={{ containerType: 'inline-size', background: '#06111C', color: '#ECE8DC', fontFamily: "'Archivo', sans-serif", minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          {renderHtml(readBoard('_nav'))}
          <section className="hw-top">
            <p className="m" style={{ color: '#9FE5CC' }}>( Testimonials ) · From LinkedIn · 2016/26</p>
            <h1 className="k">Working with me, <span className="s" style={{ fontSize: '1.04em' }}>in their words.</span></h1>
            <p className="b hw-lede">Eight recommendations written on LinkedIn by people I led, worked beside, studied with or built for. Word for word.</p>
          </section>

          <section className="hw-sec" aria-label="Recommendations">
            <div className="tm">
              {items.map((t) => (
                <figure className="tm-c rv" key={t.name}>
                  <span className="tm-q s" aria-hidden>“</span>
                  <blockquote lang={t.lang} cite={LINKEDIN}>
                    {t.text.map((p, i) => <p className="b" key={i}>{p}</p>)}
                  </blockquote>
                  <figcaption>
                    <span className="tm-i k" aria-hidden>{t.ini}</span>
                    <span className="tm-w">
                      <strong>{t.name}</strong>
                      <span className="m">{t.role}</span>
                      <span className="m tm-r">{t.rel} · {t.date}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="hw-end rv">
              <a className="k" href={LINKEDIN} target="_blank" rel="noopener noreferrer">Read them on LinkedIn ↗</a>
              <Link className="pill on" href="/contact">Let&apos;s talk ↗</Link>
            </div>
          </section>
          {renderHtml(readBoard('_footer'))}
        </div>
      </div>
    </>
  );
}
