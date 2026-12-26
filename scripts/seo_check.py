#!/usr/bin/env python3
"""SEO and answer-engine checks on the built site (out/): one title, description, canonical, share card and h1 per page,
valid structured data, a sitemap that matches the pages, alt text, link text, and text that is readable without scripts.   seo_check.py [-v]"""
import re, json, html, pathlib, sys, collections
OUT = pathlib.Path(__file__).resolve().parent.parent / 'out'; SITE = 'https://www.tacianomm.com.br'; fails = []; rows = []
pages = sorted(p for p in OUT.rglob('*.html') if p.name not in ('404.html', '_not-found.html'))
titles = collections.Counter(); descs = collections.Counter()
def meta(s, key, attr='name'):
    m = re.search(r'<meta[^>]*%s="%s"[^>]*content="([^"]*)"' % (attr, re.escape(key)), s) or re.search(r'<meta[^>]*content="([^"]*)"[^>]*%s="%s"' % (attr, re.escape(key)), s)
    return html.unescape(m.group(1)) if m else None
for f in pages:
    s = f.read_text(); path = '/' + str(f.relative_to(OUT))[:-5]; path = '/' if path == '/index' else path; bad = []
    t = re.search(r'<title>(.*?)</title>', s); t = html.unescape(t.group(1)) if t else None; d = meta(s, 'description')
    titles[t] += 1; descs[d] += 1
    if not t or len(t) > 70: bad.append(f'title length {len(t or "")}')
    if not d or not 70 <= len(d) <= 165: bad.append(f'description length {len(d or "")}')
    c = re.search(r'<link rel="canonical" href="([^"]*)"', s); want = SITE + ('' if path == '/' else path)
    if not c or c.group(1).rstrip('/') != want.rstrip('/'): bad.append(f'canonical {c.group(1) if c else None}')
    for k in ('og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'og:site_name'):
        if not meta(s, k, 'property'): bad.append('missing ' + k)
    if meta(s, 'twitter:card') != 'summary_large_image': bad.append('twitter card')
    img = meta(s, 'og:image', 'property')
    if img and not (OUT / img.replace(SITE, '').lstrip('/')).is_file(): bad.append('og:image file missing')
    if 'noindex' in (meta(s, 'robots') or ''): bad.append('noindex')
    if not re.search(r'<html[^>]*lang="en"', s): bad.append('lang')
    body = re.sub(r'<script.*?</script>|<style.*?</style>', '', s[s.find('<body'):], flags=re.S)
    h1 = re.findall(r'<h1[ >]', body)
    if len(h1) != 1: bad.append(f'h1 x{len(h1)}')
    hs = [int(x) for x in re.findall(r'<h([1-6])[ >]', body)]
    if any(b - a > 1 for a, b in zip(hs, hs[1:])): bad.append('heading level skipped')
    types = []
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, flags=re.S):
        try:
            j = json.loads(block); types += [g.get('@type') for g in j.get('@graph', [j])]
            for g in j.get('@graph', [j]):
                if g.get('@type') == 'BreadcrumbList' and not all(i.get('item', '').startswith(SITE) for i in g['itemListElement']): bad.append('breadcrumb urls')
        except Exception as e: bad.append('json-ld does not parse')
    for need in ('Person', 'WebSite', 'BreadcrumbList'):
        if need not in types: bad.append('no ' + need)
    if path.startswith('/work/') and 'CreativeWork' not in types: bad.append('no CreativeWork')
    imgs = re.findall(r'<img\b[^>]*>', body); noalt = [i for i in imgs if not re.search(r'\balt=', i)]
    if noalt: bad.append(f'{len(noalt)} images without alt')
    empty = [a for a in re.findall(r'<a\b[^>]*>(.*?)</a>', body, flags=re.S) if not re.sub(r'<[^>]+>', '', a).strip() and 'aria-label' not in a and 'alt="' not in a]
    if empty: bad.append(f'{len(empty)} links without a name')
    text = html.unescape(re.sub(r'\s+', ' ', re.sub(r'<svg.*?</svg>', '', re.sub(r'<[^>]+>', ' ', body), flags=re.S)))
    words = len(text.split())
    if words < 120: bad.append(f'only {words} words in the HTML')
    rows.append((path, len(t or ''), len(d or ''), len(h1), words, len(imgs), sum(1 for i in imgs if re.search(r'alt="[^"]', i)), types.count('CreativeWork')))
    if bad: fails.append((path, bad))
dup = [k for k, v in titles.items() if v > 1] + [k for k, v in descs.items() if v > 1]
if dup: fails.append(('site', ['duplicate title or description: ' + str(dup)[:120]]))
sm = re.findall(r'<loc>(.*?)</loc>', (OUT / 'sitemap.xml').read_text()); want = {SITE + ('' if r[0] == '/' else r[0]) for r in rows}
if set(sm) != want: fails.append(('sitemap', [f'differs from pages: {sorted(set(sm) ^ want)[:4]}']))
rb = (OUT / 'robots.txt').read_text()
if 'Sitemap: ' + SITE + '/sitemap.xml' not in rb or 'Disallow: /' in rb: fails.append(('robots.txt', ['sitemap line or allow rule']))
ll = (OUT / 'llms.txt').read_text()
if not ll.startswith('# ') or ll.count(SITE) < len(rows): fails.append(('llms.txt', ['missing pages']))
if re.search(r'[\u2013\u2014]', ll): fails.append(('llms.txt', ['dash']))
if '-v' in sys.argv:
    print(f"{'page':30} title desc h1 words imgs with-alt-text")
    for r in rows: print(f'{r[0]:30} {r[1]:5} {r[2]:4} {r[3]:2} {r[4]:5} {r[5]:4} {r[6]:4}')
for p, b in fails: print('FAIL', p, b)
print(f'{len(rows)} pages, sitemap {len(sm)} urls, llms.txt {len(ll)} chars, failing: {len(fails)}')
