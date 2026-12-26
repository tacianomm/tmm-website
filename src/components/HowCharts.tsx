/** Charts for the How page, drawn as SVG. Every figure stands on a project page or in the resume. Shapes with class "gx" or "gy" grow when their block is revealed (how.css). */
const M = '#9FE5CC', B = '#ECE8DC', D = 'rgba(236,232,220,.22)', T = '#A9C4BF';
const Box = ({ label, h = 220, children }: { label: string; h?: number; children: React.ReactNode }) => (
  <svg className="hc" viewBox={`0 0 440 ${h}`} role="img" aria-label={label}>{children}</svg>
);
const Txt = ({ x, y, children, c = T, a = 'start', s = 14 }: { x: number; y: number; children: React.ReactNode; c?: string; a?: 'start' | 'middle' | 'end'; s?: number }) => (
  <text x={x} y={y} fill={c} fontSize={s} textAnchor={a}>{children}</text>
);

/** Eleven ideas, five crossed out. */
const Ideas = () => (
  <Box label="Eleven venture ideas tested, five dropped" h={190}>
    {Array.from({ length: 11 }, (_, i) => {
      const x = 34 + (i % 6) * 74, y = 40 + Math.floor(i / 6) * 74, out = i >= 6;
      return <g key={i} className="gp" style={{ '--i': i } as React.CSSProperties}>
        <circle cx={x} cy={y} r={26} fill={out ? 'none' : M} stroke={out ? D : M} strokeWidth={2} strokeDasharray={out ? '4 6' : undefined} />
        {out ? <path d={`M${x - 9} ${y - 9}l18 18m0-18l-18 18`} stroke={T} strokeWidth={2.4} strokeLinecap="round" /> : null}
      </g>;
    })}
    <Txt x={8} y={180} c={M}>11 tested</Txt><Txt x={432} y={180} a="end">5 dropped</Txt>
  </Box>
);

/** The 87 interviews, one speech bubble each: 39 with buyers, 48 on the solution. */
const Interviews = () => (
  <Box label="87 customer interviews: 39 with buyers about the problem, 48 to test the solution" h={226}>
    {Array.from({ length: 87 }, (_, i) => { const c = i < 39 ? M : '#7DB8E6'; return <path key={i} className="gp" style={{ '--i': i / 5 } as React.CSSProperties} fill={c} transform={`translate(${8 + (i % 13) * 33} ${4 + Math.floor(i / 13) * 25})`} d="M4 0h18a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H11l-5 5v-5H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z" />; })}
    <circle cx={14} cy={207} r={6} fill={M} /><Txt x={27} y={212} c={B}>39 with buyers</Txt><circle cx={232} cy={207} r={6} fill="#7DB8E6" /><Txt x={245} y={212} c={B}>48 on the solution</Txt>
  </Box>
);

/** US$500K as ten coins of US$50K. */
const Coins = () => (
  <Box label="US$500K saved a year, shown as ten coins of US$50K" h={190}>
    {Array.from({ length: 10 }, (_, i) => {
      const x = 46 + (i % 5) * 87, y = 42 + Math.floor(i / 5) * 76;
      return <g key={i} className="gp" style={{ '--i': i } as React.CSSProperties}><circle cx={x} cy={y} r={31} fill="rgba(159,229,204,.14)" stroke={M} strokeWidth={2.4} /><circle cx={x} cy={y} r={24} fill="none" stroke={M} strokeOpacity={.4} strokeDasharray="2 5" /><Txt x={x} y={y + 5} a="middle" c={B} s={15}>50K</Txt></g>;
    })}
    <Txt x={15} y={184}>Each coin is US$50K a year</Txt>
  </Box>
);

/** App rating on the whole 1 to 5 scale. */
const Rating = () => {
  const X = (v: number) => 24 + (v - 1) * 98;
  return <Box label="App rating from 3.8 to 4.7 on a scale of 1 to 5" h={180}>
    <line x1={X(1)} x2={X(5)} y1={92} y2={92} stroke={D} strokeWidth={10} strokeLinecap="round" />
    <rect className="gx" x={X(3.8)} y={87} width={X(4.7) - X(3.8)} height={10} fill={M} />
    {[1, 2, 3, 4, 5].map((v) => <g key={v}><path d="M0-11l3.2 7 7.6.8-5.7 5.1 1.6 7.5L0 5.6l-6.7 3.8 1.6-7.5-5.7-5.1 7.6-.8z" transform={`translate(${X(v)} 134)`} fill={v <= 4 ? M : 'rgba(159,229,204,.55)'} /><Txt x={X(v)} y={172} a="middle">{v}</Txt></g>)}
    <circle cx={X(3.8)} cy={92} r={12} fill="#06111C" stroke={B} strokeWidth={3} /><circle cx={X(4.7)} cy={92} r={15} fill={M} />
    <Txt x={X(3.8)} y={62} a="middle" c={B} s={20}>3.8</Txt><Txt x={X(4.7)} y={58} a="middle" c={M} s={26}>4.7</Txt>
    <Txt x={X(3.8)} y={32} a="middle">Before</Txt><Txt x={X(4.7)} y={26} a="middle">After</Txt>
  </Box>;
};

/** Days to negotiate a contract, about 70 to about 30. */
const Days = () => (
  <Box label="Days to negotiate a contract, from about 70 to about 30" h={190}>
    <Txt x={8} y={22}>Before</Txt><rect className="gx" x={8} y={34} width={420} height={40} rx={8} fill="rgba(236,232,220,.3)" /><Txt x={416} y={60} c={B} a="end" s={18}>70 days</Txt>
    <Txt x={8} y={110}>After</Txt><rect className="gx" x={8} y={122} width={180} height={40} rx={8} fill={M} style={{ '--d': '.4s' } as React.CSSProperties} /><Txt x={176} y={148} c="#06111C" a="end" s={18}>30 days</Txt>
    <path d="M200 142H424" stroke={T} strokeDasharray="3 6" /><Txt x={424} y={134} a="end" c={M}>40 days back</Txt>
  </Box>
);

/** 89% of planned results as a half dial. */
const Dial = () => (
  <Box label="89 percent of the planned OKR results achieved" h={210}>
    <path d="M70 180A150 150 0 0 1 370 180" fill="none" stroke={D} strokeWidth={24} strokeLinecap="round" />
    <path className="ga" d="M70 180A150 150 0 0 1 370 180" pathLength={100} fill="none" stroke={M} strokeWidth={24} strokeLinecap="round" strokeDasharray="89 200" />
    {Array.from({ length: 11 }, (_, i) => { const t = Math.PI * (1 - i / 10), c = Math.cos(t), d = Math.sin(t); return <line key={i} x1={(220 + c * 118).toFixed(1)} y1={(180 - d * 118).toFixed(1)} x2={(220 + c * 126).toFixed(1)} y2={(180 - d * 126).toFixed(1)} stroke={T} strokeWidth={2} />; })}
    <path d="M220 180L317.9 144.8" stroke={B} strokeWidth={4} strokeLinecap="round" /><circle cx={220} cy={180} r={10} fill={B} />
    <Txt x={70} y={208} a="middle">0</Txt><Txt x={370} y={208} a="middle">100%</Txt>
  </Box>
);

export const STAGE_CHART: Record<string, () => React.ReactElement> = { frame: Ideas, discover: Interviews, decide: Coins, design: Rating, deliver: Days, measure: Dial };

/** Team sizes only, one figure per person: a pod of 5 to 7 and a team of 19. No split by role (Taciano, 26 Dec 2026). */
const TEAM = 'Team sizes: pods of 5 to 7 people at Arteria.AI and Staircase, 19 people at Edoo';
const Person = ({ c, i, x, y, maybe }: { c: string; i: number; x: number; y: number; maybe?: boolean }) => <g className="gp" style={{ '--i': i } as React.CSSProperties} transform={`translate(${x} ${y})`} fill={maybe ? 'none' : c} stroke={c} strokeWidth={maybe ? 1.6 : 0} strokeDasharray={maybe ? '3 3' : undefined}><circle cx={14} cy={8} r={8} /><path d="M0 36a14 16 0 0 1 28 0z" /></g>;
const Crowd = ({ n, sure = n, per, x, y, dx, c }: { n: number; sure?: number; per: number; x: number; y: number; dx: number; c: string }) => <>{Array.from({ length: n }, (_, i) => <Person key={i} c={c} i={i} maybe={i >= sure} x={x + (i % per) * dx} y={y + Math.floor(i / per) * 50} />)}</>;
export const TeamChart = () => (<>
  <svg className="hc hc-w" viewBox="0 0 720 210" role="img" aria-label={TEAM}>
    <Txt x={0} y={36} s={30} c="#7DB8E6">5 to 7</Txt><Txt x={0} y={60} s={15}>Arteria.AI, Staircase</Txt><Crowd n={7} sure={5} per={10} x={230} y={18} dx={49} c="#7DB8E6" />
    <line x1={0} x2={720} y1={84} y2={84} stroke={D} />
    <Txt x={0} y={144} s={40} c={M}>19</Txt><Txt x={0} y={170} s={15}>Edoo</Txt><Crowd n={19} per={10} x={230} y={106} dx={49} c={M} />
  </svg>
  <svg className="hc hc-n" viewBox="0 0 320 300" role="img" aria-label={TEAM}>
    <Txt x={0} y={24} s={26} c="#7DB8E6">5 to 7</Txt><Txt x={320} y={22} a="end">Arteria.AI, Staircase</Txt><Crowd n={7} sure={5} per={7} x={0} y={40} dx={44} c="#7DB8E6" />
    <line x1={0} x2={320} y1={98} y2={98} stroke={D} />
    <Txt x={0} y={134} s={30} c={M}>19</Txt><Txt x={320} y={132} a="end">Edoo</Txt><Crowd n={19} per={7} x={0} y={150} dx={44} c={M} />
  </svg>
</>);

/** Six months from engineer to Tech Lead. */
export const GrowChart = () => (
  <Box label="Six months of coaching, from engineer to Tech Lead" h={250}>
    {Array.from({ length: 6 }, (_, i) => <rect key={i} className="gy" x={10 + i * 71} y={190 - i * 28} width={56} height={26 + i * 28} rx={6} fill={i === 5 ? M : `rgba(159,229,204,${.16 + i * .09})`} style={{ '--d': `${i * .1}s` } as React.CSSProperties} />)}
    {Array.from({ length: 6 }, (_, i) => <Txt key={i} x={38 + i * 71} y={240} a="middle">{i + 1}</Txt>)}
    <Txt x={10} y={176} c={B} s={16}>Engineer</Txt><Txt x={421} y={36} a="end" c={M} s={18}>Tech Lead</Txt>
  </Box>
);
