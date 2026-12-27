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

/** Recommendations as they stand on Taciano's LinkedIn profile (read 26 Dec 2026), word for word; the one written in Portuguese is shown in English and marked.
 *  Photos are the authors' LinkedIn photos, added on Taciano's word (26 Dec 01:21). */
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
            <h1 className="k">What people remember <span className="s" style={{ fontSize: '1.04em' }}>after the project ends.</span></h1>
            <p className="b hw-lede">Eight recommendations written on LinkedIn by people I led, worked beside or studied with. Word for word, one translated from Portuguese.</p>
          </section>

          <section className="hw-sec" aria-label="Recommendations">
            <div className="tm">
              {items.map((t) => (
                <figure className="tm-c rv" key={t.name}>
                  <span className="tm-q s" aria-hidden>“</span>
                  {/* where Taciano worked or studied with the author; a name with no logo file stays written */}
                  <span className="tm-at">
                    {t.at.map((o) => 'logo' in o && o.logo
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img key={o.name} className={`tm-l tm-l-${o.logo.split('/')[1].split('.')[0]}`} src={`/img/logos/${o.logo}`} alt={o.name} loading="lazy" decoding="async" />
                      : <span key={o.name} className="tm-ln k">{o.name}</span>)}
                  </span>
                  <blockquote lang={t.lang} cite={LINKEDIN}>
                    {t.text.map((p, i) => <p className="b" key={i}>{p}</p>)}
                  </blockquote>
                  <figcaption>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="tm-i" src={`/img/tm-${t.img}-176.webp`} alt="" width={176} height={176} loading="lazy" decoding="async" />
                    <span className="tm-w">
                      <strong>{t.name}</strong>
                      <span className="m">{t.role}</span>
                      <span className="m tm-r">{t.rel} · {t.date}{'translated' in t && t.translated ? ` · ${t.translated}` : ''}</span>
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
