import type { Metadata } from 'next';
import Link from 'next/link';
import * as Icons from 'lucide-react';
import { Pic, readBoard, renderHtml } from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import HowPointer from '@/components/HowPointer';
import { GrowChart, STAGE_CHART, TeamChart } from '@/components/HowCharts';
import { BrazilKey, BrazilMap, WorldMap } from '@/components/HowMaps';
import { pageMeta } from '@/lib/seo';
import '@/styles/boards/project.css';
import '@/styles/how.css';

export const metadata: Metadata = pageMeta('/how');

const Ico = ({ name }: { name: string }) => {
  const C = (Icons as unknown as Record<string, React.ComponentType<{ 'aria-hidden'?: boolean }>>)[name] ?? Icons.Circle;
  return <C aria-hidden />;
};

/** The product loop. Every figure already stands on a project page or in the resume; each stage is proven by a different piece of work. */
const STAGES = [
  { key: 'frame', name: 'Frame', title: 'Frame the bet', icon: 'FlaskConical', does: ['Hypotheses', 'Market sizing', 'Stakeholders'],
    text: 'What has to be true for this to work, who needs to agree, and what would make us stop? At FutureSight Ventures I asked that of eleven ideas. Five were dropped.',
    value: '5 of 11', label: 'Venture ideas dropped', href: '/work/venture-studio-toolkit', link: 'Venture studio toolkit' },
  { key: 'discover', name: 'Discover', title: 'Talk to the people', icon: 'MessagesSquare', does: ['Customer interviews', 'Personas', 'Competitive analysis'],
    text: 'Before building, I listen. At FutureSight Ventures that meant 87 customer interviews: 39 with buyers, to understand the problem, and 48 to test the solution.',
    value: '87', label: 'Customer interviews, across 11 venture ideas', href: '/work/voice-agents', link: 'Three voice agents, to live pilots' },
  { key: 'decide', name: 'Decide', title: 'Decide what comes first', icon: 'Signpost', does: ['Scope', 'Prioritization', 'Roadmap'],
    text: 'At Staircase I built dashboards with the VP of Finance to rank initiatives by financial impact. They showed a cloud-cost problem, and I led the task force that fixed it.',
    value: 'US$500K', label: 'Saved a year in cloud costs', href: '/work/mortgage-api', link: 'One mortgage API' },
  { key: 'design', name: 'Design', title: 'Draw it, then watch people use it', icon: 'PencilRuler', does: ['User flows', 'Prototypes', 'Usability tests'],
    text: 'Flows and wireframes first, then a prototype in front of real users. At Edoo I partnered with designers and UX researchers on that program, on web and mobile.',
    value: '3.8 → 4.7', label: 'App rating after the UX program', href: '/work/ai-for-1-2m-users', link: 'AI features for 1.2M users' },
  { key: 'deliver', name: 'Deliver', title: 'Deliver in small steps', icon: 'PackageCheck', does: ['PRDs and acceptance criteria', 'Scrum', 'Documentation'],
    text: 'At Arteria.AI I wrote the PRDs, ran planning, standups and retrospectives with engineering and QA, and launched with Sales. Contract negotiations at the banks got shorter.',
    value: '70 → 30', label: 'Days to negotiate a contract', href: '/work/global-banks', link: 'AI agents for global banks' },
  { key: 'measure', name: 'Measure', title: 'Measure, then go round again', icon: 'Gauge', does: ['OKRs', 'KPIs', 'A/B tests'],
    text: 'For a product with 1.2M users at Edoo, I set OKRs and KPIs with the executives and used metric reviews to raise the adoption of AI features by 27%.',
    value: '89%', label: 'Of the planned results achieved', href: '/work/ai-for-1-2m-users', link: 'AI features for 1.2M users' },
];

const SPRINT = [
  { name: 'Map', icon: 'Map', text: 'Agree on the problem and the one question to answer.' },
  { name: 'Sketch', icon: 'Pencil', text: 'Everyone draws, alone first. Titles stay outside.' },
  { name: 'Decide', icon: 'Vote', text: 'One idea wins. The others are written down.' },
  { name: 'Prototype', icon: 'Smartphone', text: 'Just real enough to be believed.' },
  { name: 'Test', icon: 'Ear', text: 'Put it in front of users and listen.' },
];


/** From the folder of methods Taciano has used in his career (26 Dec 2026). */
const METHODS: [string, string][] = [['Design thinking', 'Lightbulb'], ['Google Design Sprint', 'Timer'], ['Lean Startup', 'RefreshCw'], ['Dual-track agile', 'GitFork'], ['Opportunity solution tree', 'Network'], ['Jobs to be done', 'Hammer'], ['Buyer personas', 'UserRound'], ['Customer journey map', 'Route'], ['Product canvas', 'LayoutGrid'], ['Team canvas', 'Heart'], ['OKRs', 'Target'], ['Scrum', 'Repeat'], ['Kanban', 'SquareKanban'], ['Planning poker', 'Spade'], ['Lightning Decision Jam', 'Zap'], ['Six thinking hats', 'GraduationCap'], ['UX metrics', 'ChartLine']];

// The loop, in the diagram's own 1400 x 620 grid: a lying eight, walked in the order of the stages. Cards are centred on it (how.css).
const LOOP = 'M700 310 C 590 90, 115 20, 115 310 C 115 600, 590 530, 700 310 C 810 90, 1285 20, 1285 310 C 1285 600, 810 530, 700 310';

export default function Page() {
  return (<>
    <JsonLd path="/how" />
    <div className="board b-project b-how">
      <div className="pg" style={{ containerType: 'inline-size', background: '#06111C', color: '#ECE8DC', fontFamily: "'Archivo', sans-serif", minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {renderHtml(readBoard('_nav'))}
        <section className="hw-top">
          <p className="m" style={{ color: '#9FE5CC' }}>( How I work ) · Eleven years in product</p>
          <h1 className="k">Less guessing, <span className="s" style={{ fontSize: '1.04em' }}>more learning.</span></h1>
          <p className="b hw-lede">Whatever the product, I run the same loop with the team: frame it, talk to people, decide, design, deliver, measure. Then again, with better questions.</p>
        </section>

        <section className="hw-sec" aria-labelledby="hw-h">
          <h2 id="hw-h" className="m hw-h2">The loop in one picture</h2>
          <div className="hw" data-how>
            <svg className="hw-routes" viewBox="0 0 1400 620" aria-hidden="true" focusable="false">
              <path className="ln" d={LOOP} />
              <path className="pl" d={LOOP} pathLength={100} />
              <path className="pl" d={LOOP} pathLength={100} style={{ animationDelay: '-7.36s' }} />
            </svg>
            <p className="s hw-lobe hw-l1">Find the<br />right thing</p>
            <p className="s hw-lobe hw-l2">Build the<br />thing right</p>
            <div className="hw-gate" aria-hidden="true">
              <div className="hw-g3">
                <i /><i /><i /><i />
                <div className="hw-face"><Ico name="Users" /><p className="k">The team</p></div>
              </div>
            </div>
            <ol className="hw-nodes">
              {STAGES.map((s, i) => (
                <li key={s.key} className={`hw-n hw-${s.key}`}>
                  <a href={`#${s.key}`}>
                    <span className="hw-ic"><Ico name={s.icon} /></span>
                    <span><b><i className="m">{String(i + 1).padStart(2, '0')}</i>{s.name}</b>{s.does.map((d) => <span className="m" key={d}>{d}</span>)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="hw-sec hw-list">
          <h2 className="k rv">Six stages, <span className="s" style={{ fontSize: '1.04em' }}>and where I ran them.</span></h2>
          {STAGES.map((s, i) => (
            <div key={s.key} id={s.key} className="blk rv">
              <div className="hw-side">
                <span className="hw-ic"><Ico name={s.icon} /></span>
                <p className="m"><b className="k">{String(i + 1).padStart(2, '0')}</b>{s.name}</p>
              </div>
              <div className="hw-step">
                <div>
                  <h3 className="k">{s.title}</h3>
                  <p className="b">{s.text}</p>
                  <ul className="hw-does">{s.does.map((d) => <li key={d}>{d}</li>)}</ul>
                  <Link className="m go" href={s.href}>{s.link} ↗</Link>
                </div>
                <div className="hw-proof">
                  {(() => { const Chart = STAGE_CHART[s.key]; return <Chart />; })()}
                  <div className="k">{s.value}</div>
                  <p className="m">{s.label}</p>
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="hw-sec hw-sprint" data-bg="green" aria-labelledby="hw-sp">
          <p className="m rv" style={{ color: '#9FE5CC' }}>( Google Design Sprint )</p>
          <h2 id="hw-sp" className="k rv">When the team is stuck, <span className="s" style={{ fontSize: '1.04em' }}>a few days in one room.</span></h2>
          <div className="hw-sg">
            <div className="rv">
              <p className="b">I have facilitated Design Sprints in six states of Brazil for SESI Go Lab, a nationwide innovation project, with teams from a water utility to a cellulose plant. I ran them on my own product too, at Edoo, and took the results to the board.</p>
              <blockquote>
                <p className="s">“In these three days we produced the equivalent of three months of work.”</p>
                <cite className="m">My note after a sprint, March 2018 · Translated from Portuguese</cite>
              </blockquote>
              <Link className="m go" href="/highlights">Sprints, talks and teaching ↗</Link>
            </div>
            <div className="hw-ph rv">
              <span className="dg"><Pic slug="design-sprint-aguas-cuiaba" alt="A Design Sprint at Águas Cuiabá" sizes="(max-width: 860px) 80vw, 30vw" /></span>
              <span className="dg"><Pic slug="sesi-go-lab-sprint-brasilia" alt="SESI Go Lab design sprint in Brasília" sizes="(max-width: 860px) 60vw, 22vw" /></span>
            </div>
          </div>
          <ol className="hw-days">
            {SPRINT.map((d, i) => <li key={d.name} className="rv"><span className="hw-ic"><Ico name={d.icon} /></span><h3 className="k"><span className="m">{String(i + 1).padStart(2, '0')}</span>{d.name}</h3><p className="b">{d.text}</p></li>)}
          </ol>
          <div className="hw-where">
            <div className="rv"><h3 className="m">SESI Go Lab, state by state</h3><BrazilMap /></div>
            <div className="rv"><BrazilKey /><span className="dg"><Pic slug="design-sprint-aguas-cuiaba-group" alt="The Design Sprint group at Águas Cuiabá" sizes="(max-width: 860px) 90vw, 42vw" /></span></div>
          </div>
        </section>

        <section className="hw-sec hw-lead" aria-labelledby="hw-ld">
          <h2 id="hw-ld" className="k rv">The team ships it. <span className="s" style={{ fontSize: '1.04em' }}>I clear the way.</span></h2>
          <div className="hw-lg">
            <div className="hw-lc w2 rv"><h3><Ico name="Users" /> Any size of team</h3><p className="b">From pods of 5 to 7 at Arteria.AI and Staircase to 19 people at Edoo.</p><TeamChart /></div>
            <div className="hw-lc rv"><h3><Ico name="Sprout" /> People grow</h3><p className="b">I coached an engineer at Edoo for six months, into the Tech Lead role.</p><GrowChart /></div>
            <div className="hw-lc rv"><h3><Ico name="Wallet" /> The money too</h3><p className="b">At Edoo I managed the product budget and set the pricing of a new product for small businesses.</p><div className="hw-money" aria-hidden="true"><span className="hw-ic"><Ico name="PiggyBank" /></span><i /><span className="hw-ic"><Ico name="Tags" /></span><p className="m">Budget</p><p className="m">Pricing</p></div></div>
            <div className="hw-lc w2 rv"><h3><Ico name="Globe" /> Across time zones</h3><p className="b">Teams in Brazil, India, the United States, Europe, the Middle East and Canada.</p><WorldMap /></div>
          </div>
          <div className="hw-strip rv">
            {[['edoo-india-team-farewell', 'The Edoo engineering team in India'], ['edoo-workshop', 'A workshop with the Edoo team'], ['enap-immersion', 'A planning and innovation immersion in Brazil'], ['futuresight-offsite-shore', 'At the lake during a FutureSight offsite']].map(([slug, alt]) => <span className="dg" key={slug}><Pic slug={slug} alt={alt} sizes="(max-width: 860px) 44vw, 23vw" /></span>)}
          </div>
          <h2 className="m hw-h2 rv">Methods I have used along the way</h2>
          <ul className="hw-does hw-kit rv">{METHODS.map(([t, icon]) => <li key={t}><Ico name={icon} />{t}</li>)}</ul>
          <div className="hw-end rv">
            <Link className="k" href="/work">All the work, in detail ↗</Link>
            <Link className="pill on" href="/connect">Let&apos;s talk ↗</Link>
          </div>
        </section>
        {renderHtml(readBoard('_footer'))}
      </div>
    </div>
    <HowPointer />
  </>);
}
