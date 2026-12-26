#!/usr/bin/env python3
"""Layout parity: every element should sit in the same place with motion on (after scrolling the page through) as with reduced motion.
Catches motion-only layout breaks that a reduced-motion screenshot hides.   parity.py [routes...]"""
import sys, re, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from shot import serve, ROOT
OUTD = ROOT / 'out'
routes = [a for a in sys.argv[1:]] or ['/'] + sorted('/' + str(p.relative_to(OUTD))[:-5] for p in OUTD.rglob('*.html') if p.name not in ('index.html', '404.html', '_not-found.html'))
JS = r"""() => { const o = []; const all = document.querySelectorAll('.board *:not(canvas.fdc)'); let i = 0;
  const anim = new Set(document.getAnimations().filter(x => x.playState === 'running').map(x => x.effect && x.effect.target).filter(Boolean));
  for (const e of all) { i++; if (e.closest('svg') && e.tagName !== 'svg') continue; let q = e, moving = false; while (q && q !== document.body) { if (anim.has(q)) { moving = true; break } q = q.parentElement } if (moving) continue; const r = e.getBoundingClientRect(); if (!r.width && !r.height) continue;
    o.push([i, e.tagName + '.' + String(e.className.baseVal ?? e.className).slice(0, 22), Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]) }
  return o }"""
if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    port = serve(); total = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for route in routes:
            for w, h in ((1440, 900), (390, 844)):
                snaps = []
                for reduce in (True, False):
                    pg = b.new_page(viewport={'width': w, 'height': h}, reduced_motion='reduce' if reduce else 'no-preference')
                    pg.route(re.compile(r'https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
                    pg.goto(f'http://127.0.0.1:{port}{route}', wait_until='load'); pg.wait_for_timeout(900)
                    H = pg.evaluate('document.documentElement.scrollHeight')
                    for y in range(0, H, 600): pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(70)
                    pg.wait_for_timeout(2200); pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(1500)
                    snaps.append({r[0]: r for r in pg.evaluate(JS)}); pg.close()
                a, m = snaps; diff = []
                for k, r in a.items():
                    q = m.get(k)
                    if not q: continue   # animated just now: skipped
                    d = max(abs(r[2] - q[2]), abs(r[3] - q[3]), abs(r[4] - q[4]), abs(r[5] - q[5]))
                    if d > 14: diff.append((r[1], r[2:], q[2:]))
                total += len(diff)
                print(f"{route:28} {w:5} elements {len(a):5} moved {len(diff):4} {diff[:3] if diff else ''}")
        b.close()
    print('elements out of place with motion on:', total)
