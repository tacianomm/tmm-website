#!/usr/bin/env python3
"""Interaction tests on the built site (out/), motion on. Prints one line per check: PASS/FAIL, what, detail.
  interact.py            everything        interact.py scroll | desktop | phone: one part (two parts can run at the same time)   --all-tiles: open all 54 hero photos, after a change to the hero"""
import math, sys, re, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from shot import serve, ROOT, CHROME
OUTD = ROOT / 'out'
ROUTES = ['/'] + sorted('/' + str(p.relative_to(OUTD))[:-5] for p in OUTD.rglob('*.html') if p.name not in ('index.html', '404.html', '_not-found.html'))
res = []
def ok(cond, what, detail=''):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + what + ((' :: ' + str(detail)[:230]) if detail != '' and (not cond or '-v' in sys.argv) else ''))
HIDDEN = "[...document.querySelectorAll('.rv')].filter(e=>parseFloat(getComputedStyle(e).opacity)<0.99).length"
KTEXT = "[...document.querySelectorAll('.k')].filter(e=>!e.children.length).map(e=>e.textContent.trim())"
# photos that lost their shape (drawn proportions differ from the ones the page asks for), and text with a photo lying on it
SHAPE = """(()=>{const out=[];document.querySelectorAll('.board img').forEach(i=>{const m=/([\\d.]+)\\s*\\/\\s*([\\d.]+)/.exec(i.style.aspectRatio||'');const w=i.offsetWidth,h=i.offsetHeight;if(!m||!w||!h)return;const want=m[1]/m[2];if(Math.abs(w/h/want-1)>.06)out.push([(i.currentSrc||i.src).split('/').pop(),w,h])});return out})()"""
COVER = """(()=>{const out=[],P=[...document.querySelectorAll('.board img')].filter(i=>i.offsetWidth&&!i.closest('#top,.b-phone,.fl,footer')).map(i=>i.closest('.pct,.dg')||i).map(e=>{let {left,right,top,bottom}=e.getBoundingClientRect();for(let a=e.parentElement;a&&!a.matches('.board');a=a.parentElement)if(getComputedStyle(a).overflowX!=='visible'){const c=a.getBoundingClientRect();left=Math.max(left,c.left);right=Math.min(right,c.right);top=Math.max(top,c.top);bottom=Math.min(bottom,c.bottom)}return [e,{left,right,top,bottom}]});   // only the part that is not cut off by its frame
document.querySelectorAll('.board :is(h1,h2,h3,p)').forEach(t=>{if(!t.textContent.trim()||!t.offsetWidth||t.closest('#top,.b-phone'))return;const g=document.createRange();g.selectNodeContents(t);const lines=[...g.getClientRects()].filter(r=>r.width>4&&r.height>4);if(!lines.length)return;let area=0,hit=0;
for(const r of lines){area+=r.width*r.height;for(const [e,q] of P){if(e.contains(t)||t.contains(e))continue;const w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(w>2&&h>2)hit+=w*h}}
if(hit/area>.12)out.push(t.textContent.trim().slice(0,40)+' '+Math.round(100*hit/area)+'%')});return out})()"""
def new(b, w, h, phone=False, reduce=False):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=phone, is_mobile=phone, reduced_motion='reduce' if reduce else 'no-preference',
                      user_agent=None if not phone else 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    pg = c.new_page(); pg.errs = []
    pg.on('console', lambda m: m.type == 'error' and 'net::' not in m.text and pg.errs.append(m.text[:160]))
    pg.on('pageerror', lambda e: pg.errs.append('PAGEERROR ' + str(e)[:160]))
    pg.route(re.compile(r'https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
    return pg
def wheel_to_bottom(pg, step=700, pause=110, cap=140):
    last = -1; same = 0; ys = []
    for _ in range(cap):
        pg.mouse.wheel(0, step); pg.wait_for_timeout(pause)
        y = pg.evaluate('Math.round(scrollY)'); ys.append(y)
        same = same + 1 if y == last else 0; last = y
        if same >= 6: break
    pg.wait_for_timeout(1900)
    return ys
def scroll(b, base):
    statics = {}
    for r in ROUTES:
        pg = new(b, 1440, 900, reduce=True); pg.goto(base + r, wait_until='load'); pg.wait_for_timeout(300); statics[r] = pg.evaluate(KTEXT); pg.context.close()
    for r in ROUTES:
        pg = new(b, 1440, 900); pg.goto(base + r, wait_until='load'); pg.wait_for_timeout(1200)
        pg.mouse.move(700, 450)
        ready = pg.evaluate("document.documentElement.classList.contains('motion-ready')")
        ys = wheel_to_bottom(pg)
        m = pg.evaluate('({y:Math.round(scrollY), max:document.documentElement.scrollHeight-innerHeight})')
        mono = all(b2 >= a for a, b2 in zip(ys, ys[1:]))
        ok(ready and abs(m['y'] - m['max']) < 4 and mono, f'{r}: wheel scroll reaches the bottom, never jumps back', (ready, m, ys[:6]))
        ok(pg.evaluate(HIDDEN) == 0, f'{r}: every reveal is visible after scrolling', pg.evaluate(HIDDEN))
        kt = pg.evaluate(KTEXT)
        ok(kt == statics[r], f'{r}: counters end on the written figures', [(a, c) for a, c in zip(kt, statics[r]) if a != c][:4])
        ok(not pg.errs, f'{r}: no console errors while scrolling', pg.errs[:2])
        ok(not pg.evaluate(SHAPE), f'{r}: every photo keeps its shape', pg.evaluate(SHAPE)[:4]); ok(not pg.evaluate(COVER), f'{r}: no photo lies on a title or text', pg.evaluate(COVER)[:4])
        # scroll back up fast, content stays visible, top is reachable
        for _ in range(60):
            pg.mouse.wheel(0, -1600); pg.wait_for_timeout(50)
            if pg.evaluate('scrollY') < 2: break
        pg.wait_for_timeout(900)
        ok(pg.evaluate('scrollY') < 2 and pg.evaluate(HIDDEN) == 0, f'{r}: scrolls back to the top, nothing hidden', pg.evaluate('scrollY'))
        pg.context.close()
def desktop(b, base):
    # Hero tiles
    pg = new(b, 1440, 900); pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(2500)
    n = pg.evaluate("document.querySelectorAll('.b-main #top .ft').length"); bad = []; covered = []; gone = []
    some = range(n) if '--all-tiles' in sys.argv else range(3, n, 7)   # eight tiles spread over the hero; all of them when the hero itself changed
    for i in some:
        box = pg.evaluate(f"(()=>{{const e=document.querySelectorAll('.b-main #top .ft')[{i}];const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width]}})()")
        if box[1] > 880 or box[1] < 0: pg.evaluate(f"document.querySelectorAll('.b-main #top .ft')[{i}].scrollIntoView({{block:'center'}})"); pg.wait_for_timeout(500); box = pg.evaluate(f"(()=>{{const e=document.querySelectorAll('.b-main #top .ft')[{i}];const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width]}})()")
        top = pg.evaluate(f"(()=>{{const e=document.querySelectorAll('.b-main #top .ft')[{i}];const h=document.elementFromPoint({box[0]},{box[1]});return !!h&&(e===h||e.contains(h))}})()")
        if not top: covered.append(i); continue
        pg.mouse.move(box[0], box[1]); pg.wait_for_timeout(750)
        w2 = pg.evaluate(f"document.querySelectorAll('.b-main #top .ft')[{i}].getBoundingClientRect().width")
        if w2 < box[2] * 1.15: bad.append((i, round(box[2]), round(w2)))
        hid = pg.evaluate(f"(()=>{{const T=[...document.querySelectorAll('.b-main #top .ft')],n=document.querySelector('.b-main #top nav').getBoundingClientRect().bottom;return [T.filter((e,j)=>j!=={i}&&parseFloat(getComputedStyle(e).opacity)>.2).length,T[{i}].getBoundingClientRect().top>n]}})()")
        if hid[0] < 38 or not hid[1]: gone.append((i, hid))
        pg.mouse.move(5, 5); pg.wait_for_timeout(120)
    ok(n == 54, 'home: 54 hero tiles', n); ok(not bad, f'home: each reachable hero tile grows on hover ({len(some) - len(covered)} tested)', bad[:6])
    ok(len(covered) <= len(some) * .25, 'home: hero tiles reachable by the pointer at their centre (the rest are behind the title)', covered)
    ok(not gone, 'home: an open photo hides neither the other photos nor the menu', gone[:4])
    ok(not pg.errs, 'home: no console errors while hovering tiles', pg.errs[:2])
    # pointer drift
    pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(400); pg.mouse.move(200, 200); pg.wait_for_timeout(300); pg.mouse.move(1300, 700); pg.wait_for_timeout(1500)
    px = pg.evaluate("document.querySelector('.b-main #top .cl').style.translate")
    ok(px and abs(float(px.split('px')[0])) > 1, 'home: hero follows the pointer', px)
    # the cloud turns counterclockwise as one body and its photos stay upright; no photo's colour version is fetched before the pointer comes near
    TURN = "(()=>{const r=document.querySelector('.b-main #top').getBoundingClientRect();return [...document.querySelectorAll('.b-main #top .ft')].map(e=>{const b=e.getBoundingClientRect();return [(b.left+b.width/2-r.left)/r.width-.645,(b.top+b.height/2-r.top)/r.height-.46,b.width/e.offsetWidth,b.height/e.offsetHeight]})})()"
    pg.mouse.move(60, 860); a0 = pg.evaluate(TURN); pg.wait_for_timeout(6000); a1 = pg.evaluate(TURN)
    turn = [(math.atan2(-b1[1] * .865, b1[0]) - math.atan2(-b0[1] * .865, b0[0]) + math.pi) % (2 * math.pi) - math.pi for b0, b1 in zip(a0, a1) if math.hypot(b0[0], b0[1]) > .15]
    ok(len(turn) > 30 and sum(turn) / len(turn) > .1 and max(abs(q[2] / q[3] - 1) for q in a1) < .03, 'home: the cloud turns counterclockwise, photos upright', round(sum(turn) / len(turn), 3))
    q = new(b, 1440, 900); got = []; q.on('request', lambda r: got.append(r.url)); q.goto(base + '/', wait_until='load'); q.wait_for_timeout(4000)
    early = [u for u in got if '/img/hero/' in u]; ok(len(early) <= 1, 'home: hero loads one sheet of photos, nothing else', [u.split('/')[-1] for u in early][:5]); ok(q.evaluate("!!document.querySelector('.b-main .hf canvas.on')") and len(q.workers) == 1, 'home: the fractal is drawn by code, in a worker'); q.context.close()
    # testimonials strip: all eight cards, arrows walk it to the end and back, the arrow at each end rests
    pg.locator('#said').scroll_into_view_if_needed(); pg.wait_for_timeout(1500)
    CAR = "(()=>{const s=document.querySelector('[data-car] .tmh'),b=[...document.querySelectorAll('[data-go]')],v=s.getBoundingClientRect();return [s.children.length,[...s.children].map((c,i)=>{const r=c.getBoundingClientRect();return r.left>=v.left-3&&r.right<=v.right+3?i+1:0}).filter(Boolean).join(''),b[0].disabled,b[1].disabled]})()"
    seen = [pg.evaluate(CAR)]
    for sel in ('1', '1', '-1', '-1'): pg.locator(f'[data-go="{sel}"]').click(); pg.wait_for_timeout(1100); seen.append(pg.evaluate(CAR))
    ok(seen[0] == [8, '123', True, False] and seen[2] == [8, '678', False, True] and seen[4] == seen[0], 'home: the testimonials strip slides through all eight and back', seen)
    # nav: client-side navigation to every page, then reveals work there
    for label_re, path in [('Me', '/me'), ('Work', '/work'), ('Knowledge', '/knowledge'), ('Highlights', '/highlights'), ('Timeline', '/timeline'), ('Testimonials', '/testimonials')]:
        pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
        link = pg.locator(f'.board nav a[href="{path}"]').first
        if link.count() == 0: ok(False, f'nav link to {path} exists'); continue
        link.click(); pg.wait_for_url('**' + path, timeout=8000); pg.wait_for_timeout(1300)
        h1 = pg.evaluate("document.querySelectorAll('h1').length"); y = pg.evaluate('Math.round(scrollY)')
        wheel_to_bottom(pg, cap=120)
        ok(h1 == 1 and y == 0 and pg.evaluate(HIDDEN) == 0, f'nav -> {path}: opens at the top, one h1, reveals run after a client-side move', (h1, y, pg.evaluate(HIDDEN)))
    pg.go_back(); pg.wait_for_timeout(1500); wheel_to_bottom(pg, cap=120)
    ok(pg.evaluate(HIDDEN) == 0, 'browser Back: page is fully visible', (pg.url, pg.evaluate(HIDDEN)))
    ok(not pg.errs, 'no console errors during client-side navigation', pg.errs[:3])
    pg.context.close()
    # page change: two sheet colours, navy for a page that opens on green; the menus
    pg = new(b, 1440, 900); opens = {}
    for r in ROUTES:
        pg.goto(base + r, wait_until='load'); opens[r] = pg.evaluate("[...document.querySelectorAll('.board [data-bg]')].some(e=>e.dataset.bg==='green'&&e.offsetHeight&&e.getBoundingClientRect().top<innerHeight*.35)")
    got = {}
    for r in ('/me', '/how', '/work', '/knowledge', '/highlights', '/timeline', '/testimonials', '/contact'):
        pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(700); pg.locator(f'.board nav a[href="{r}"]').first.click(); pg.wait_for_timeout(120)
        got[r] = pg.evaluate("document.getElementById('sheet').dataset.c"); pg.wait_for_url('**' + r, timeout=8000)
    green = [r for r in ROUTES if opens[r]]
    ok(green == ['/knowledge'] and all(c == ('navy' if r in green else 'green') for r, c in got.items()), 'page change: navy sheet to the page that opens on green, green sheet to the others', (green, got))
    pg.goto(base + '/work/voice-agents', wait_until='load'); pg.wait_for_timeout(900)
    cur = "[...document.querySelectorAll('.board nav [aria-current]')].map(a=>a.textContent.trim()).join()"; at = [pg.evaluate(cur)]
    for r in ('/work', '/me'): pg.goto(base + r, wait_until='load'); pg.wait_for_timeout(900); at.append(pg.evaluate(cur))
    ok(at == ['[ Work ]', '[ Work ]', '[ Me ]'], 'top menu: marks the page it is on', at)
    pg.evaluate('scrollTo(0,1200)'); pg.wait_for_timeout(900); pg.locator('.mm-btn').click(); pg.wait_for_timeout(1200)
    pg.locator('.mm-panel a[href="/knowledge"]').hover(); pg.wait_for_timeout(900)
    ok(pg.evaluate("document.querySelector('.mm-panel').style.getPropertyValue('--n')") == '4', 'full menu: the big number follows the link pointed at')
    pg.locator('.mm-panel a[href="/knowledge"]').click(); pg.wait_for_timeout(150); up = pg.evaluate("[document.getElementById('sheet').className, document.documentElement.classList.contains('menu-open')]")
    pg.wait_for_url('**/knowledge', timeout=8000); pg.wait_for_timeout(1800)
    ok(up == ['up', True] and pg.evaluate("[document.documentElement.classList.contains('menu-open'), getComputedStyle(document.querySelector('.mm-panel')).visibility, document.querySelectorAll('.is-going').length].join()") == 'false,hidden,0' and not pg.errs, 'full menu: a link brings the sheet, and the menu is gone when it leaves', (up, pg.errs[:2]))
    pg.context.close()
    # anchors
    pg = new(b, 1440, 900); pg.goto(base + '/me', wait_until='load'); pg.wait_for_timeout(1000)
    pg.locator('.board nav a[href="/how"]').first.click(); pg.wait_for_timeout(2500)
    t = pg.evaluate("(()=>{const e=document.querySelector('h1'); return e?e.textContent.trim().slice(0,40):null})()")
    ok(pg.url.rstrip('/').endswith('/how') and t and 'guessing' in t.lower() and not pg.errs, 'nav "How" from another page opens the How I work page', (pg.url, t, pg.errs[:2]))
    pg.goto(base + '/how', wait_until='load'); pg.wait_for_timeout(1500)
    pg.mouse.move(700, 600); pg.mouse.wheel(0, 500); pg.wait_for_timeout(1500)   # arrive the way a visitor does: a jump and a click in one frame confuse the smooth scroll
    pg.locator('[data-how] a[href="#decide"]').click(); pg.wait_for_timeout(2200); y = pg.evaluate("Math.round(document.getElementById('decide').getBoundingClientRect().top)")
    ok(-5 <= y < 200, 'How: a stage on the loop goes to its story below', y)
    pg.locator('#decide a[href="/work/mortgage-api"]').click(); pg.wait_for_timeout(2000)
    ok(pg.url.rstrip('/').endswith('/work/mortgage-api'), 'How: a stage opens the project that proves it', pg.url)
    pg.context.close()
    # timeline line
    pg = new(b, 1440, 900); pg.goto(base + '/timeline', wait_until='load'); pg.wait_for_timeout(1500)
    a = pg.evaluate("(()=>{const p=document.querySelector('path.wl'); return p?[p.getTotalLength(), parseFloat(getComputedStyle(p).strokeDashoffset)]:null})()")
    wheel_to_bottom(pg)
    z = pg.evaluate("parseFloat(getComputedStyle(document.querySelector('path.wl')).strokeDashoffset)") if a else None
    ok(a and a[1] > a[0] * .6 and z is not None and abs(z) < a[0] * .03, 'timeline: line is undrawn at the top and fully drawn at the bottom', (a, z))
    pg.context.close()
    # education map
    pg = new(b, 1440, 900); pg.goto(base + '/knowledge', wait_until='load'); pg.wait_for_timeout(1200)
    pg.evaluate("document.querySelector('.bp').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1500)
    bx = pg.evaluate("(()=>{const e=document.querySelector('.bp .pz0')||document.querySelector('.bp [class*=pz]'); if(!e) return null; const r=e.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
    if bx:
        pg.mouse.move(bx[0], bx[1]); pg.wait_for_timeout(700)
        dim = pg.evaluate("[...document.querySelectorAll('.bp .skc')].filter(e=>parseFloat(getComputedStyle(e).opacity)<.5).length")
        ok(dim > 0, 'education: pointing at a project dims the unrelated skills', dim)
    else: ok(False, 'education: skills map project card found')
    pg.context.close()
    # work -> project pages; next-project chain
    pg = new(b, 1440, 900); pg.goto(base + '/work', wait_until='load'); pg.wait_for_timeout(800)
    hrefs = pg.evaluate("[...new Set([...document.querySelectorAll('a[href^=\"/work/\"]')].map(a=>a.getAttribute('href')))]")
    ok(len(hrefs) >= 6, 'work: story links point at project pages', hrefs)
    seen = []; cur = '/work/voice-agents'
    for _ in range(12):
        pg.goto(base + cur, wait_until='load'); pg.wait_for_timeout(250)
        label = pg.evaluate("(()=>{const m=[...document.querySelectorAll('.m, p, span')].map(e=>e.textContent).find(t=>/Project \\d+ of \\d+/.test(t||'')); return m? /Project (\\d+) of (\\d+)/.exec(m).slice(1).join('/'):null})()")
        seen.append((cur, label))
        nxt = pg.evaluate("(()=>{const a=[...document.querySelectorAll('a[href^=\"/work/\"]')].filter(a=>/next project/i.test(a.closest('div,section').textContent||'')); return a.length?a[a.length-1].getAttribute('href'):null})()")
        if not nxt or nxt in [s[0] for s in seen]: seen.append(('->', nxt)); break
        cur = nxt
    pages = [s for s in seen if s[0] != '->']
    ok(len(pages) == 10 and [p[1] for p in pages] == [f'{i:02d}/10' for i in range(1, 11)] and seen[-1][1] == '/work/voice-agents', 'project pages: numbered 01 to 10 in order and "next project" loops through all ten', seen)
    pg.context.close()
    # keyboard
    pg = new(b, 1440, 900); pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(800); pg.keyboard.press('Tab'); pg.wait_for_timeout(300)
    f = pg.evaluate("(()=>{const a=document.activeElement; const r=a.getBoundingClientRect(); return [a.tagName, (a.textContent||'').trim().slice(0,30), Math.round(r.top), Math.round(r.height), getComputedStyle(a).outlineStyle]})()")
    ok(f[0] == 'A' and 'skip' in f[1].lower() and f[2] >= 0 and f[3] > 10, 'keyboard: first Tab shows the skip link', f)
    out = []
    for _ in range(12):
        pg.keyboard.press('Tab'); pg.wait_for_timeout(60)
        out.append(pg.evaluate("(()=>{const a=document.activeElement; const s=getComputedStyle(a); return (s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0)||s.boxShadow!=='none'||a.matches('.ft')})()"))
    ok(all(out), 'keyboard: focused links show a focus ring', out)
    pg.context.close()
def phone(b, base):
    for r in ROUTES:
        pg = new(b, 390, 844, phone=True); pg.goto(base + r, wait_until='load'); pg.wait_for_timeout(1000)
        H = pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0, H, 420): pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(90)
        pg.wait_for_timeout(1900)
        ok(pg.evaluate(HIDDEN) == 0 and not pg.errs, f'phone {r}: reveals run, no errors', (pg.evaluate(HIDDEN), pg.errs[:2]))
        ok(not pg.evaluate(SHAPE) and not pg.evaluate(COVER), f'phone {r}: photos keep their shape and off the text', (pg.evaluate(SHAPE)[:3], pg.evaluate(COVER)[:3]))
        pg.context.close()
    pg = new(b, 390, 844, phone=True); pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(1200)
    btn = pg.locator('.mm-btn'); ok(btn.is_visible(), 'phone: Menu button is visible')
    btn.tap(); pg.wait_for_timeout(700)
    st = pg.evaluate("(()=>{const p=document.querySelector('.mm-panel'); const s=getComputedStyle(p); const a=p.querySelectorAll('a'); const r=a[a.length-1].getBoundingClientRect(); return [s.visibility, s.opacity, a.length, Math.round(r.bottom), document.documentElement.classList.contains('menu-open')]})()")
    ok(st[0] == 'visible' and float(st[1]) > .9 and st[2] == 9 and st[3] < 844 and st[4], 'phone: menu opens with its nine links on screen', st)
    pg.locator('.mm-panel a[href="/work"]').tap(); pg.wait_for_url('**/work', timeout=8000); pg.wait_for_timeout(900)
    ok(not pg.evaluate("document.documentElement.classList.contains('menu-open')") and pg.evaluate('Math.round(scrollY)') == 0, 'phone: a menu link opens the page at the top and closes the menu')
    pg.locator('.mm-btn').tap(); pg.wait_for_timeout(500); pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    ok(not pg.evaluate("document.documentElement.classList.contains('menu-open')"), 'phone: Escape closes the menu')
    pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(1500)
    info = pg.evaluate("(()=>{const t=[...document.querySelectorAll('.b-phone .ft')]; const v=t.map((e,i)=>[i,e.getBoundingClientRect()]).filter(([i,r])=>r.top>80&&r.bottom<760&&r.width>0); if(!v.length) return null; const [i,r]=v[0]; return [t.length,i,r.left+r.width/2,r.top+r.height/2,r.width]})()")
    if info:
        url = pg.url; pg.touchscreen.tap(info[2], info[3]); pg.wait_for_timeout(900)
        on = pg.evaluate(f"document.querySelectorAll('.b-phone .ft')[{info[1]}].classList.contains('is-on')")
        ok(on and pg.url == url, 'phone: first tap on a hero tile opens it and stays on the page', (info, on, pg.url))
        pg.touchscreen.tap(20, 600); pg.wait_for_timeout(500)
        ok(pg.evaluate("document.querySelectorAll('.is-on').length") == 0, 'phone: tapping elsewhere closes the tile')
    else: ok(False, 'phone: hero tiles found', info)
    pg.goto(base + '/me', wait_until='load'); pg.wait_for_timeout(900)
    c = pg.evaluate("(()=>{const e=document.querySelector('.pct'); e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
    pg.wait_for_timeout(700); c = pg.evaluate("(()=>{const e=document.querySelector('.pct'); const r=e.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
    pg.touchscreen.tap(c[0], c[1]); pg.wait_for_timeout(800)
    ok(pg.evaluate("document.querySelectorAll('.pct.is-on').length") == 1, 'phone: tap enlarges a photo in the About clouds')
    ok(not pg.errs, 'phone: no console errors in the menu and tap tests', pg.errs[:2])
    pg.context.close()
if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    port = serve(); base = f'http://127.0.0.1:{port}'; which = [a for a in sys.argv[1:] if not a.startswith('-')] or ['scroll', 'desktop', 'phone']
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        if 'scroll' in which: scroll(b, base)
        if 'desktop' in which: desktop(b, base)
        if 'phone' in which: phone(b, base)
        b.close()
    print(f'{sum(res)} of {len(res)} checks passed')
