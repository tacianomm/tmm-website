/** The two maps on the How page. The land comes from scripts/maps.py (public/img/maps); pins and names are drawn here on the same grid. */
const RED = '#D8493A', GREEN = '#4F7A12', M = '#9FE5CC', B = '#ECE8DC', INK = '#06111C';
const vars = (i: number) => ({ '--i': i } as React.CSSProperties);

/** A map pin with a hole, its tip on (x, y). */
export const Pin = ({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0C-3-8-13-17-13-29a13 13 0 0 1 26 0C13-17 3-8 0 0ZM0-36a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z" fill={c} fillRule="evenodd" stroke={INK} strokeOpacity={.35} strokeWidth={.8} />
);

/** SESI Go Lab: the pins stand where they stand on Taciano's own slide. The six he facilitated in are named and larger. */
const Y18: [number, number][] = [[192, 74], [165, 164], [510, 166], [543, 192], [521, 286], [449, 391], [295, 413], [324, 581]];
const Y19: [number, number][] = [[165, 274], [563, 239], [501, 394], [382, 443], [330, 478]];
const MINE: [string, number, number, string, number, number, 'start' | 'end'][] = [
  ['Amapá', 330, 85, GREEN, 354, 62, 'start'], ['Acre', 40, 223, RED, 64, 200, 'start'], ['Pernambuco', 578, 217, RED, 580, 250, 'start'],
  ['Mato Grosso', 272, 318, GREEN, 246, 296, 'end'], ['Federal District', 393, 331, RED, 418, 320, 'start'], ['Goiás', 359, 350, RED, 334, 344, 'end'],
];
export const BrazilMap = () => (
  <svg className="hc hc-br" viewBox="-14 -8 706 626" role="img" aria-label="Map of Brazil with a pin in each of the 19 states of SESI Go Lab: 12 in 2018 and 7 more in 2019. I facilitated Design Sprints in Acre, Amapá, the Federal District, Goiás, Mato Grosso and Pernambuco.">
    <image href="/img/maps/brazil.svg" width="600" height="610" />
    {[...Y18.map((p) => [...p, RED] as const), ...Y19.map((p) => [...p, GREEN] as const)].map(([x, y, c], i) => <g key={i} className="gp" style={vars(i)}><Pin x={x} y={y} c={c} s={.82} /></g>)}
    {MINE.map(([n, x, y, c], i) => <g key={n} className="pn" style={vars(i)}><Pin x={x} y={y} c={c} s={1.4} /></g>)}
    {MINE.map(([n, , , , lx, ly, a], i) => { const w = n.length * 8 + 22; return <g key={n} className={`gp nm ${a}${n === 'Pernambuco' ? ' low' : ''}`} style={vars(i + 8)}><rect x={a === 'end' ? lx - w : lx} y={ly - 16} width={w} height={28} rx={14} fill={INK} /><text x={a === 'end' ? lx - w / 2 : lx + w / 2} y={ly + 4} textAnchor="middle" fill={B} fontSize={16}>{n}</text></g>; })}
  </svg>
);
export const BrazilKey = () => (
  <ul className="hw-key">
    {([['12', 'states in 2018', RED], ['7', 'more in 2019', GREEN], ['6', 'where I facilitated, named on the map', '']] as const).map(([n, t, c]) => <li key={t}>{c ? <svg viewBox="-15 -44 30 46" aria-hidden="true"><Pin x={0} y={0} c={c} /></svg> : <span aria-hidden="true">Aa</span>}<b className="k">{n}</b><span className="m">{t}</span></li>)}
  </ul>
);

/** Where the teams were. A pin in Europe and one in the Middle East stand for the region, not for a country. */
const SPOTS: [string, number, number, number, number, 'start' | 'middle' | 'end'][] = [
  ['Canada', 137, 84, 126, 62, 'end'], ['United States', 147, 95, 128, 122, 'end'], ['Brazil', 218, 276, 238, 281, 'start'],
  ['Europe', 343, 72, 343, 46, 'middle'], ['Middle East', 446, 137, 440, 170, 'middle'], ['India', 525, 146, 546, 151, 'start'],
];
const World = ({ cls, box, f, r, narrow }: { cls: string; box: string; f: number; r: number; narrow?: boolean }) => (
  <svg className={`hc ${cls}`} viewBox={box} role="img" aria-label="World map with a dot where the teams were: Canada, the United States, Brazil, Europe, the Middle East and India">
    <image href="/img/maps/world.svg" width="720" height="363" />
    {SPOTS.slice(1).map(([n, x, y]) => { const dx = x - 137, dy = y - 84, h = Math.hypot(dx, dy) * .22; return n === 'United States' ? null : <path key={n} className="arc" d={`M137 84Q${137 + dx / 2} ${(84 + dy / 2 - h).toFixed(1)} ${x} ${y}`} pathLength={100} />; })}
    {SPOTS.map(([n, x, y, lx, ly, a], i) => <g key={n} className="gp" style={vars(i * 2)}>
      <circle className="ps" cx={x} cy={y} r={r} style={vars(i)} /><circle cx={x} cy={y} r={r * 1.9} fill={M} opacity={.22} /><circle cx={x} cy={y} r={r} fill={M} stroke={INK} strokeWidth={1.4} />
      <text x={narrow && n === 'United States' ? 26 : lx} y={narrow && n === 'United States' ? 134 : ly} textAnchor={narrow && n === 'United States' ? 'start' : a} fontSize={f} fill={B} stroke={INK} strokeWidth={f * .3} strokeLinejoin="round" paintOrder="stroke">{n}</text></g>)}
  </svg>
);
export const WorldMap = () => (<><World cls="hc-w" box="0 14 720 330" f={15} r={5} /><World cls="hc-n" box="22 22 580 330" f={24} r={8} narrow /></>);
