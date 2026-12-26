import type { Metadata } from 'next';
import Link from 'next/link';
import * as Icons from 'lucide-react';
import { readBoard, renderHtml } from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import HowPointer from '@/components/HowPointer';
import { pageMeta } from '@/lib/seo';
import { projects } from '../../../content/projects';
import '@/styles/boards/project.css';
import '@/styles/how.css';

export const metadata: Metadata = pageMeta('/how-i-work');

const Ico = ({ name }: { name: string }) => {
  const C = (Icons as unknown as Record<string, React.ComponentType<{ 'aria-hidden'?: boolean }>>)[name] ?? Icons.Circle;
  return <C aria-hidden />;
};
const context = (slug: string) => projects.find((p) => p.meta.slug === slug)!.meta.context;

/** The four steps of the method. Every sentence and figure is copy that already stands on a project page. */
const STEPS = [
  { key: 's1', verb: 'interview customers', title: 'Interview customers', icon: 'MessagesSquare',
    text: 'Eleven venture ideas, and time to build only a few. Which ones deserved it? 87 customer interviews answered that.',
    value: '87', label: 'Customer interviews', href: '/work/voice-agents', link: 'Three voice agents, to live pilots' },
  { key: 's2', verb: 'size the market', title: 'Size the market', icon: 'ChartPie',
    text: 'Before any build, I size the market: the total, the reachable and the winnable part (TAM, SAM, SOM). At FutureSight that sizing went into each validation report: 6 reports across 11 ventures. I did the same kind of work at Edoo.',
    value: '11', label: 'Ventures tested', href: '/work/venture-studio-toolkit', link: 'Venture studio toolkit' },
  { key: 's3', verb: 'build the first version myself', title: 'Build the first version myself', icon: 'Hammer',
    text: 'I built the first version of each agent, then worked with engineering on the voice stack. The collections app went from a one-day mock to pilot-ready in nine days.',
    value: '9 days', label: 'One-day mock to a pilot-ready app', href: '/work/collections-mvp', link: 'A collections app, mock to pilot-ready in nine days' },
  { key: 's4', verb: 'test before any pilot', title: 'Test before any pilot', icon: 'ShieldCheck',
    text: 'No agent took a real call before it passed its test plan: 273 scenarios across the three. Three agents in live pilots.',
    value: '273', label: 'Test scenarios', href: '/work/voice-agents', link: 'Three voice agents, to live pilots' },
];

/** What came out the other side. Each tile opens its project page; the two tiles of a row share one route. */
const SHIPPED = [
  { slug: 'voice-agents', title: 'Three voice agents', icon: 'Mic', row: 'o1' },
  { slug: 'collections-mvp', title: 'A collections app', icon: 'ReceiptText', row: 'o1' },
  { slug: 'global-banks', title: 'AI agents for global banks', icon: 'Landmark', row: 'o2' },
  { slug: 'ai-for-1-2m-users', title: 'AI features for 1.2M users', icon: 'Users', row: 'o2' },
  { slug: 'joinerii', title: 'Joinerii', icon: 'Handshake', row: 'o3' },
  { slug: 'venture-studio-toolkit', title: 'Venture studio toolkit', icon: 'Bot', row: 'o3' },
];

// Routes, in the diagram's own 1400 x 620 grid. Step rows end at x 360; the gate spans x 580 to 820 around y 290.
// Routes run on under the gate (it is drawn above them), so they meet it wherever its tilted edge sits.
const stepY = [367, 401, 435, 469];
const ROUTES: { id: string; d: string; delay: number }[] = [
  { id: 'in', d: 'M360 285 C 440 285, 520 290, 650 290', delay: 0 },
  ...stepY.map((y, i) => ({ id: `s${i + 1}`, d: `M360 ${y} C 470 ${y}, 490 ${306 + i * 7}, 650 ${300 + i * 6}`, delay: 0.9 + i * 1.3 })),
  { id: 'o1', d: 'M770 282 C 870 282, 846 175, 900 175', delay: 2.2 },
  { id: 'o2', d: 'M770 292 C 850 292, 860 305, 900 305', delay: 3.4 },
  { id: 'o3', d: 'M770 302 C 870 302, 846 435, 900 435', delay: 4.6 },
];
const DROPS = [-52, -26, 0, 26, 52].map((x) => `M${700 + x} 390 C ${700 + x} 470, ${700 + x * 0.45} 480, ${700 + x * 0.45} 534`);

export default function Page() {
  return (<>
    <JsonLd path="/how-i-work" />
    <div className="board b-project b-how">
      <div className="pg" style={{ containerType: 'inline-size', background: '#06111C', color: '#ECE8DC', fontFamily: "'Archivo', sans-serif", minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {renderHtml(readBoard('_nav'))}
        <section className="hw-top">
          <p className="m" style={{ color: '#9FE5CC' }}>( How I work ) · FutureSight Ventures · 2025/26</p>
          <h1 className="k">From risky idea <span className="s" style={{ fontSize: '1.04em' }}>to live pilot.</span></h1>
          <p className="b hw-lede">Eleven venture ideas, and time to build only a few. Which ones deserved it? 87 customer interviews answered that. Five were dropped.</p>
        </section>

        <section className="hw-sec" aria-labelledby="hw-h">
          <h2 id="hw-h" className="m hw-h2">The method in one picture</h2>
          <div className="hw" data-how>
            <svg className="hw-routes" viewBox="0 0 1400 620" aria-hidden="true" focusable="false">
              {ROUTES.map((r) => (
                <g key={r.id} data-route={r.id}>
                  <path className="ln" d={r.d} />
                  <path className="pl" d={r.d} pathLength={100} style={{ animationDelay: `${r.delay}s` }} />
                </g>
              ))}
              <g data-route="drop">{DROPS.map((d, i) => <path key={i} className="dr" d={d} style={{ animationDelay: `${-i * 0.5}s` }} />)}</g>
            </svg>

            <div className="hw-in">
              <p className="m hw-lab">Input</p>
              <div className="hw-card">
                <span className="hw-ic"><Ico name="Lightbulb" /></span>
                <span><b>An untested idea</b><i className="m">agent: taciano</i></span>
              </div>
              <ol className="hw-steps">
                {STEPS.map((s, i) => (
                  <li key={s.key} data-r={s.key} tabIndex={0}>
                    <span className="m">› {s.verb}</span>
                    <span className="hw-tick" style={{ animationDelay: `${0.9 + i * 1.3}s` }}><Ico name="Check" /></span>
                  </li>
                ))}
              </ol>
            </div>
            <p className="m hw-note hw-n1">11 ventures tested</p>
            <span className="hw-vl" aria-hidden="true" />

            <div className="hw-gate" aria-label="The evidence gate: 87 customer interviews">
              <div className="hw-g3">
                <i /><i /><i /><i />
                <div className="hw-face">
                  <div className="k">87</div>
                  <p className="m">interviews</p>
                </div>
              </div>
            </div>
            <p className="m hw-note hw-n2">The evidence gate</p>

            <p className="m hw-drop" data-r="drop"><Ico name="Scissors" /> 5 dropped</p>
            <span className="hw-vl" aria-hidden="true" />

            <div className="hw-out">
              <p className="m hw-lab" style={{ color: '#9FE5CC' }}>Shipped and in use</p>
              <div className="hw-tiles">
                {SHIPPED.map((t) => (
                  <Link key={t.slug} className="hw-tile" href={`/work/${t.slug}`} data-r={t.row}>
                    <span className="hw-ic"><Ico name={t.icon} /></span>
                    <span><b>{t.title}</b><i className="m">{context(t.slug)}</i></span>
                    <span className="hw-go" aria-hidden="true">↗</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="hw-sec hw-list">
          <h2 className="k rv">The four steps</h2>
          {STEPS.map((s, i) => (
            <div key={s.key} className="blk rv">
              <p className="m" style={{ color: '#9FE5CC' }}><Ico name={s.icon} /> {String(i + 1).padStart(2, '0')} · Step</p>
              <div className="hw-step">
                <div>
                  <h3 className="k">{s.title}</h3>
                  <p className="b">{s.text}</p>
                  <Link className="m go" href={s.href}>{s.link} ↗</Link>
                </div>
                <div className="hw-proof">
                  <div className="k">{s.value}</div>
                  <p className="m">{s.label}</p>
                </div>
              </div>
            </div>
          ))}
          <div className="hw-end rv">
            <Link className="k" href="/work">All the work, in detail ↗</Link>
            <Link className="pill on" href="/contact">Let&apos;s talk ↗</Link>
          </div>
        </section>
        {renderHtml(readBoard('_footer'))}
      </div>
    </div>
    <HowPointer />
  </>);
}
