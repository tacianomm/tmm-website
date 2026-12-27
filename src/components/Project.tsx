import Link from 'next/link';
import * as Icons from 'lucide-react';
import { Pic, readBoard, renderHtml } from './Board';

export type Media = { kind: 'laptop' | 'monitor' | 'phone' | 'frame' | 'slot'; img?: string; alt?: string; label?: string; w?: number; ratio?: string };
export type ProjectMeta = {
  slug: string; title: string; accent: string; context: string; role: string; summary: string;
  caption?: string; media?: Media[]; stats: { value: string; label: string; icon: string }[];
};

const Ico = ({ name }: { name: string }) => {
  const C = (Icons as unknown as Record<string, React.ComponentType<{ 'aria-hidden'?: boolean }>>)[name] ?? Icons.Circle;
  return <C aria-hidden />;
};

export function Device({ kind, img, alt = '', label, w, ratio, lead = false }: Media & { lead?: boolean }) {
  const style = { width: `${w ?? (kind === 'phone' ? 8 : 36)}cqw`, flex: 'none' } as const;
  if (kind === 'slot') return <div className="dg" style={style}><div data-picture-slot className="m" style={{ width: '100%', aspectRatio: ratio ?? '16 / 9', display: 'grid', placeItems: 'center', background: 'rgba(159,229,204,.1)', color: '#9FE5CC' }}>{label}</div></div>;
  const pic = <Pic slug={img!} alt={alt} eager={lead} fetchPriority={lead ? 'high' : undefined} style={kind === 'frame' ? { aspectRatio: ratio ?? '4 / 3', objectPosition: 'center' } : { objectPosition: 'top left' }} />;
  if (kind === 'laptop') return <div className="lap dv" style={style}><div className="scr">{pic}</div><div className="base" /></div>;
  if (kind === 'monitor') return <div className="mon dv" style={style}><div className="scr">{pic}</div><div className="neck" /><div className="foot" /></div>;
  if (kind === 'phone') return <div className="ph dv" style={ratio ? { ...style, aspectRatio: ratio } : style}>{pic}</div>;
  return <span className="dg" style={style}>{pic}</span>;
}

/** One beat of a project story. Used from the MDX files. */
export function Beat({ label, icon = 'CircleDot', children }: { label: string; icon?: string; children: React.ReactNode }) {
  return (
    <div className="blk rv">
      <p className="m" style={{ color: '#9FE5CC' }}><Ico name={icon} /> {label}</p>
      <div>{children}</div>
    </div>
  );
}
export const BeatP = (props: React.HTMLAttributes<HTMLParagraphElement>) => <p className="b" style={{ maxWidth: '50cqw', fontSize: 'clamp(15px, 1.5cqw, 22px)' }} {...props} />;
export const Shot = (props: Media) => <div className="shot" style={{ marginTop: '2.4cqw', display: 'flex', alignItems: 'flex-end', gap: '2cqw', flexWrap: 'wrap' }}><Device {...props} /></div>;

export default function ProjectPage({ meta, index, total, next, children }: { meta: ProjectMeta; index: number; total: number; next: ProjectMeta; children: React.ReactNode }) {
  const n = (i: number) => String(i).padStart(2, '0');
  return (
    <div className="board b-project">
      <div className="pg" style={{ containerType: 'inline-size', background: '#06111C', color: '#ECE8DC', fontFamily: "'Archivo', sans-serif", minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {renderHtml(readBoard('_nav'))}
        <section style={{ padding: '5cqw 2.2cqw 3cqw' }}>
          <p className="m" style={{ color: '#9FE5CC' }}>Project {n(index)} of {n(total)} · {meta.context} · {meta.role}</p>
          <h1 className="k" style={{ fontSize: 'max(9cqw, calc(9 * var(--kmin, 0px)))', marginTop: '1.4cqw' }}>{meta.title} <span className="s" style={{ fontSize: '1.04em' }}>{meta.accent}</span></h1>
          {meta.media?.length ? <div className="pmedia" style={{ display: 'flex', alignItems: 'flex-end', gap: '2cqw', marginTop: '4.4cqw' }}>{meta.media.map((m, i) => <Device key={i} {...m} lead={i === 0} />)}</div> : null}
          {meta.caption ? <p className="m" style={{ marginTop: '1.4cqw', color: '#8FA9A8' }}>{meta.caption}</p> : null}
          <div className="pstats" style={{ display: 'flex', flexWrap: 'wrap', gap: '2cqw 4.4cqw', marginTop: '3.6cqw' }}>
            {meta.stats.map((s) => (
              <div key={s.label}>
                <div className="ni"><span aria-hidden="true"><Ico name={s.icon} /></span><div className="k" style={{ fontSize: 'max(4.4cqw, calc(4.4 * var(--kmin, 0px)))', color: '#9FE5CC' }}>{s.value}</div></div>
                <p className="m" style={{ marginTop: '.4cqw', maxWidth: '13cqw', color: '#A9C4BF' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </section>
        <section style={{ padding: '2cqw 2.2cqw 6cqw' }}>
          {children}
          <Link className="rv" href={`/work/${next.slug}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '2.6cqw 0', borderTop: '1px solid rgba(236,232,220,.2)', borderBottom: '1px solid rgba(236,232,220,.2)' }}>
            <span className="m" style={{ color: '#8FA9A8' }}>Next project</span>
            <span className="k" style={{ fontSize: 'max(3.4cqw, calc(3.4 * var(--kmin, 0px)))' }}>{next.summary} ↗</span>
          </Link>
        </section>
        {renderHtml(readBoard('_footer'))}
      </div>
    </div>
  );
}
