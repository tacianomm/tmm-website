#!/usr/bin/env python3
"""Checks on the built site (out/): sideways overflow and console errors at four widths,
hidden content under reduced motion, internal links, and text set too small on phones.
  audit.py            all routes          audit.py /highlights /connect   some routes"""
import sys, re, json, pathlib, os
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from shot import serve, ROOT
OUTD = ROOT / 'out'
routes = sys.argv[1:] or ['/'] + sorted('/' + str(p.relative_to(OUTD))[:-5] for p in OUTD.rglob('*.html')
                                         if p.name not in ('index.html', '404.html', '_not-found.html'))
WIDTHS = [390, 768, 1024, 1440]
JS = r"""() => {
  const vw = document.documentElement.clientWidth, out = [];
  for (const el of document.querySelectorAll('main *, footer *, nav *')) {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el); if (cs.position === 'fixed') continue;
    if (r.right > vw + 2 || r.left < -2) {
      let p = el.parentElement, clipped = false;
      while (p && p !== document.body) { const o = getComputedStyle(p); if (/hidden|clip|auto|scroll/.test(o.overflowX)) { clipped = true; break } p = p.parentElement }
      if (!clipped) out.push((el.className && el.className.baseVal === undefined ? el.tagName + '.' + String(el.className).slice(0, 30) : el.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
    }
  }
  const small = []; const seen = new Set();
  for (const el of document.querySelectorAll('main *')) {
    if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 2)) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 10.5) { const k = String(el.className).slice(0, 24) + ' ' + fs.toFixed(1); if (!seen.has(k)) { seen.add(k); small.push(k) } }
  }
  const hidden = [...document.querySelectorAll('.rv')].filter(e => parseFloat(getComputedStyle(e).opacity) < 0.99).length;
  return { ox: document.documentElement.scrollWidth - vw, out: out.slice(0, 6), nout: out.length, small: small.slice(0, 8), nsmall: small.length, hidden, h: document.documentElement.scrollHeight }
}"""
def links():
    bad = []
    for f in OUTD.rglob('*.html'):
        for href in set(re.findall(r'href="(/[^"#?]*)', f.read_text())):
            if href.startswith('/_next') or href.startswith('//'): continue
            t = OUTD / href.lstrip('/')
            if not (t.is_file() or (t.with_suffix('.html')).is_file() or (t / 'index.html').is_file() or href == '/'): bad.append(f'{f.relative_to(OUTD)} -> {href}')
        for src in set(re.findall(r'(?:src|srcset)="(/img/[^" ]+)', f.read_text())):
            if not (OUTD / src.lstrip('/')).is_file(): bad.append(f'{f.relative_to(OUTD)} missing {src}')
    return sorted(set(bad))
if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    port = serve(); fails = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for route in routes:
            for w in WIDTHS:
                for reduce in ([False, True] if w in (390, 1440) else [False]):
                    pg = b.new_page(viewport={'width': w, 'height': 844 if w < 600 else 900}, reduced_motion='reduce' if reduce else 'no-preference')
                    errs = []
                    pg.on('console', lambda m: m.type == 'error' and 'sender' not in m.text.lower() and errs.append(m.text[:140]))
                    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:140]))
                    pg.route(re.compile(r'https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
                    pg.goto(f'http://127.0.0.1:{port}{route}', wait_until='load'); pg.wait_for_timeout(900)
                    H_ = pg.evaluate('document.documentElement.scrollHeight')
                    for y in range(0, H_, 600): pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(60)
                    pg.wait_for_timeout(700)
                    r = pg.evaluate(JS)
                    errs = [e for e in errs if 'ERR_FAILED' not in e and 'net::' not in e]
                    bad = r['ox'] > 0 or r['nout'] or errs or (reduce and r['hidden']) or (w == 390 and r['nsmall'])
                    if bad:
                        fails += 1
                        print(f"{route:28} {w:5} {'reduced' if reduce else 'motion ':7} ox={r['ox']} out={r['nout']} {r['out'][:3]} hidden={r['hidden']} small={r['nsmall']} {r['small'][:5] if w == 390 else ''} errs={errs[:2]}")
                    pg.close()
        b.close()
    bl = links()
    print('links/images broken:', len(bl)); [print('  ', x) for x in bl[:20]]
    print('routes', len(routes), 'failing checks', fails)
