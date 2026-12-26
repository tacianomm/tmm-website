#!/usr/bin/env python3
"""Turn the round 7 canvas boards into site content: content/boards/<key>.html and src/styles/boards/<key>.css (scoped).
Copy changes approved by Taciano on 24 Dec 2026 are applied here, each as an exact replacement that must match.
Usage: python3 scripts/import_boards.py <dir with *.dc.html>"""
import sys, re, json, pathlib, hashlib
import html as _html
if '--force' not in sys.argv: sys.exit('content/boards/ has been edited by hand since 26 Dec 2026: running this would undo those edits. Use --force only to start over from the canvas.')
SRC = pathlib.Path(sys.argv[1]); ROOT = pathlib.Path(__file__).resolve().parent.parent
BLOB = json.load(open(ROOT/'content/blob-map.json'))
BOARDS = {'Main':'main','Home2':'home2','Work':'work','Timeline':'timeline','Learn':'education','Give':'awards','About':'about','Contact':'contact','Project':'project','Phone':'phone'}
ROUTES = {'Main.dc.html':'/','Work.dc.html':'/work','Learn.dc.html':'/education','Give.dc.html':'/awards','Timeline.dc.html':'/timeline','About.dc.html':'/about','Contact.dc.html':'/contact','Project.dc.html':'/work/voice-agents'}
# (board keys, old, new, min count)
COPY = [
 (['project'], 'The first greeting was losing 30 to 40% of callers. So the greeting was cut.', 'In one pilot, 30 to 40% of callers disengaged once the agent said it was an AI. The fixes: an honest greeting with a callback option, an SMS fallback and a faster handoff to a person.'),
 (['main','phone'], 'Collections pilot in nine days', 'Mock to pilot-ready in nine days'),
 (['work'], 'From kick-off to a collections pilot', 'From a one-day mock to a pilot-ready app'),
 (['project'], 'Kick-off to a collections pilot', 'One-day mock to a pilot-ready app'),
 (['project'], 'The collections pilot went from kick-off to live in nine days.', 'The collections app went from a one-day mock to pilot-ready in nine days.'),
 (['project'], 'Five ideas were dropped before a line of code.', 'Five were dropped.'),
 (['project'], 'Dropped before a line of code', 'Dropped'),
 (['project'], 'Project 01 of 09', 'Project 01 of 10'),
 (['work'], 'Five roles, nine projects.', 'Five roles, ten projects.'),
 (['main'], '<b>Revenue leak calculator</b>', '<b>Three lead magnets</b>'),
 (['main'], 'Live on three venture sites', 'Live on venture sites'),
 (['work'], 'A coaching site for business partners. Live in five weeks.', 'A coaching site for business partners. Live in four days.'),   # Taciano 25 Dec: '5 weeks, from start to live' is wrong; the case study has prototype to live quiz in 4 days (5 to 9 Oct)
 (['main'], 'Joinerii, live in five weeks', 'Joinerii, live in four days'),
 (['main'], '>5 weeks</div>', '>4 days</div>'),
 (['main'], 'From start to live', 'From prototype to live'),
 (['timeline'], 'live in five weeks.', 'live in four days.'),
 (['awards'], 'Trainer for Goiânia City Hall, UniCIETEC, InPós, UFG LABEC and Agroadvance.', "Trainer for Goiânia City Hall (Scrum, for the city's own team, 2018), UFG LABEC (agile projects, and networking through LinkedIn, 2018), UniCIETEC in Anápolis (Design Thinking, 2019), InPós (Business Intelligence for health professionals, online, 2020) and Agroadvance (a recorded innovation course in eleven lessons, 2022)."),   # subjects and dates from his own posts (social archive map, 'Corporate and postgraduate training')
 (['project'], 'I built the first version of each agent myself.', 'I built the first version of each agent, then worked with engineering on the voice stack.'),
]

ICON = lambda d: '<svg viewBox="0 0 24 24">'+d+'</svg>'
SERENIDADE = """<div class="ch rv" style="align-items: center">
<div>
<p class="m" style="color: #9FE5CC">Dec 2019 to Nov 2021</p>
<h3 class="k" style="font-size: 5cqw; margin: 1cqw 0 .9cqw">Serenidade</h3>
<p style="font-size: clamp(14px, 1.42cqw, 21px); font-weight: 600">Co-founder and CTO</p>
<p class="b" style="margin-top: 1.1cqw">An app I co-founded and led as CTO: 84,000 registered users, and 136,000 downloads in its first year.</p>
<a class="m go" href="/work/serenidade" style="margin-top: 1.6cqw">Open the full story ↗</a>
</div>
<div>
<div class="dg" style="width: 34cqw"><div data-picture-slot class="m" style="width: 100%; aspect-ratio: 16 / 9; display: grid; place-items: center; background: rgba(159,229,204,.1); color: #9FE5CC">Serenidade screen</div></div>
<div class="st"><div><div class="ni"><span aria-hidden="true">"""+ICON('<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>')+"""</span><div class="k">136K</div></div><p class="m">Downloads in the first year</p></div><div><div class="ni"><span aria-hidden="true">"""+ICON('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>')+"""</span><div class="k">84K</div></div><p class="m">Registered users</p></div></div>
</div>
</div>
"""
FAQ = json.loads((ROOT/'content/faq.json').read_text())
def about_photo(slug, alt, pos, w, ar, op='center', z=1):
    return (f'<div class="abp" style="position: absolute; {pos}; width: {w}%; z-index: {z}"><span class="dg" style="display: block; width: 100%">'
            f'<img class="ab" src="img:{slug}" alt="{alt}" style="aspect-ratio: {ar}; object-position: {op}"></span></div>')
# Taciano 25 Dec 23:40: the photos at the top of About are personal ones; he picked these six from his own posts (portfolio/media/MANIFEST.md)
ABOUT_PHOTOS = ''.join([
    about_photo('wedding-skydive-to-the-plane', 'Walking to the plane on our wedding day', 'left: 0; top: 7%', 26, '3 / 4', 'center'),
    about_photo('wedding-skydive-plane-kiss', 'In the plane before the jump', 'left: 22%; top: 0', 34, '1 / 1', 'center', 2),
    about_photo('wedding-skydive-in-plane', 'At the open door with the instructor', 'right: 0; top: 9%', 40, '4 / 3', 'center'),
    about_photo('wedding-skydive-freefall', 'Freefall on our wedding day', 'left: 5%; top: 51%', 33, '1 / 1', 'center', 2),
    about_photo('wedding-skydive-freefall-bride', 'My wife in freefall', 'left: 35%; top: 45%', 34, '1 / 1', 'center', 3),
    about_photo('wedding-skydive-landed', 'On the ground after the jump', 'right: 0; top: 55%', 35, '4 / 3', 'center', 2),
])
def faq_html():
    items = ''.join(f'<div class="fqi rv"><h3 class="fqq">{f["q"]}</h3><p class="b">{f["a"]}' + (f' <a class="go" href="{f["href"]}">{f["link"]} ↗</a>' if f.get('href') else '') + '</p></div>' for f in FAQ)
    return ('<section data-bg="navy" class="faq" style="background: #06111C; padding: 2cqw 2.2cqw 8cqw"><p class="m rv" style="color: #9FE5CC">( Questions )</p>'
            '<h2 class="k rv" style="font-size: 5.4cqw; margin: 1cqw 0 3.2cqw">Before you write, <span class="s" style="font-size: 1.04em">the short answers.</span></h2>'
            f'<div class="fq">{items}</div></section>')
def said_html():
    """Home: three short lines from the LinkedIn recommendations, linking to /testimonials (Taciano, 26 Dec 2026: 'a short summarized version at home, linking to its page')."""
    T = [t for t in json.load(open(ROOT / 'content' / 'testimonials.json', encoding='utf8')) if t.get('short')]
    assert len(T) == 3
    cards = ''.join(
        f'<figure class="tmh-c rv"><span class="tmh-q s" aria-hidden="true">\u201c</span><blockquote><p class="b">{_html.escape(t["short"], quote=False)}</p></blockquote>'
        f'<figcaption><img class="tmh-p" src="/img/tm-{t["img"]}-176.webp" alt="" width="176" height="176" loading="lazy" decoding="async">'
        f'<span class="tmh-w"><strong>{_html.escape(t["name"])}</strong><span class="m">{_html.escape(t["role"])}</span><span class="m tmh-r">{_html.escape(t["rel"])}</span></span></figcaption></figure>' for t in T)
    return ('<section data-bg="green" id="said" style="background: #0B2B28; padding: 9cqw 2.2cqw 8cqw"><p class="m rv" style="color: #9FE5CC">( In their words )</p>'
            '<h2 class="k rv" style="font-size: max(6.6cqw, calc(6.6 * var(--kmin, 0px))); max-width: 70cqw; margin: 1cqw 0 4.4cqw">What people remember <span class="s" style="font-size: 1.04em">after the project ends.</span></h2>'
            f'<div class="tmh">{cards}</div>'
            '<p class="rv" style="padding: 3cqw 0 0; text-align: right"><a class="go m" href="/testimonials">All eight recommendations ↗</a></p></section>\n\n')
TEASER_PHOTOS = [(2012, 'tedxsummit-doha-stage'), (2014, 'ufg-institute'), (2015, 'cmu-classroom'), (2017, 'edoo-call-india'), (2018, 'design-sprint-aguas-cuiaba-group'),
                 (2019, 'pm-meetup-first-centre-west'), (2021, 'staircase-team-dinner'), (2023, 'edoo-team'), (2024, 'arteria-team-event'), (2025, 'futuresight-team-dinner'), (2026, 'tedxgoiania-2026-poster')]
def patch(key, body):
    body = body.replace('>Agents in live pilots<', '>Voice agents live<')   # the hero's fourth number (Taciano, 26 Dec 2026)
    body = body.replace('<a href="/">[ How I work ]</a>', '<a href="/how-i-work">[ How I work ]</a>')
    body = body.replace('<a href="#how">[ How I work ]</a>', '<a href="/how-i-work">[ How I work ]</a>')   # home too: one target on every page (25 Dec)
    # Taciano's review, 25 Dec 2026: lines to remove
    if key not in ('main', 'phone'):
        old = ' · teaches at George Brown College'; assert old in body, key; body = body.replace(old, '')
    if key == 'main':
        body, n = re.subn(r'<p class="m"[^>]*><span[^>]*>→</span> 54 moments from eighteen years\. Hover any of them\.</p>', '', body); assert n == 1
        # the AI craft looks like the other five
        body, n = re.subn(r'<div class="oc" style="\s*background: #9FE5CC; color: #06111C; border-color: #ECE8DC;\s*"><span style="display: grid;\s*">', '<div class="oc" style=""><span style="display: grid; color: #9FE5CC;">', body); assert n == 1
    if key == 'work':
        body, n = re.subn(r'<p[^>]*>Five roles, ten projects\. Each project opens a shorter page of its own\.</p>', '', body); assert n == 1
    if key == 'about':
        body, n = re.subn(r'(<div class="rv" style="position: relative; aspect-ratio: 40 / 34">)(\s*<div style="position: absolute;[^>]*><span class="dg"[^>]*><img[^>]*></span></div>){3}', lambda m: m.group(1) + ABOUT_PHOTOS, body); assert n == 1
        body, n = re.subn(r'(<span class="pct"[^>]*><img)', r'\1 class="pci"', body); assert n > 10   # not "pc": that is the pile's own box, and its height would stretch every photo
    if key == 'contact':
        i = body.index('<footer'); body = body[:i] + faq_html() + body[i:]
    if key == 'home2':
        i = body.index('<footer'); body = body[:i] + said_html() + body[i:]
    if key == 'main':
        # timeline teaser: a tiny photo above its year mark (Taciano, 26 Dec: 'On the timeline teaser at home, show tiny photos as well'); years as on the Timeline page
        m = re.search(r'(<a data-bg="navy" id="line"[^>]*>\s*<span class="k"[^>]*>2008</span>\s*)(<svg viewBox="0 0 1366 44".*?</svg>)', body, flags=re.S); assert m
        tp = ''.join(f'<span class="tp" data-y="{y}" style="left: {(35 + 72 * (y - 2008)) / 1366 * 100:.2f}%; --n: {n}"><img class="tpi" src="img:{slug}" alt="" style="aspect-ratio: 4 / 3"></span>' for n, (y, slug) in enumerate(TEASER_PHOTOS))
        body = body[:m.start(2)] + '<span class="lt">' + tp + m.group(2) + '</span>' + body[m.end(2):]
        # the six crafts section links to the full page, like the other home sections do (26 Dec)
        old = '</section>\n\n<section data-bg="navy" id="work"'; assert body.count(old) == 1
        body = body.replace(old, '<p class="rv" style="padding: 1cqw 0 0; text-align: right"><a class="go m" href="/how-i-work">How I work, step by step ↗</a></p>\n' + old)
    body, n = re.subn(r'<a class="pill" href="#top">(<svg.*?</svg>)Resume</a>', r'<span class="pill is-off" title="Resume PDF coming soon">\1Resume</span>', body, flags=re.S)
    if key == 'work':
        # the page title is the page's one h1 (the board drew it as an h2)
        body, n = re.subn(r'<h2( class="k rv"[^>]*max-width: 60cqw">.*?)</h2>', r'<h1\1</h1>', body, count=1, flags=re.S); assert n == 1
        body = body.replace('<h3', '<h2').replace('</h3>', '</h2>')   # chapters sit right under the page title
    if key == 'about':
        body = body.replace('<h3', '<h2').replace('</h3>', '</h2>')   # the hobby cards sit right under the page title
    if key == 'phone':
        # the phone hero repeats the home headline: keep one h1 in the document, give this copy the same role for screen readers
        body, n = re.subn(r'<h1 class="k"([^>]*)>(.*?)</h1>', r'<div role="heading" aria-level="1" class="k h1"\1>\2</div>', body, count=1, flags=re.S); assert n == 1
    if key == 'work':
        for slug in ['global-banks','ai-for-1-2m-users','mortgage-api','marketplace-300k','joinerii']:
            old = 'href="#work" style="margin-top: 1.6cqw">Open the full story'; assert old in body
            body = body.replace(old, 'href="/work/%s" style="margin-top: 1.6cqw">Open the full story' % slug, 1)
        i = body.index('On my own time'); j = body.rindex('<div class="ch', 0, i); body = body[:j] + SERENIDADE + body[j:]
        # chapters alternate sides: every second one carries .alt (Taciano 25 Dec)
        cnt = [0]
        def alt(m): cnt[0] += 1; return '<div class="ch rv%s"' % (' alt' if cnt[0] % 2 == 0 else '')
        body = re.sub(r'<div class="ch rv"', alt, body); assert cnt[0] == 7, cnt
    if key == 'awards':
        # --- TEDx filmstrip (idea 10, Taciano 26 Dec 2026) -------------------------------------------------
        # One box (.fsp, sticky when Filmstrip.tsx turns the pin on) holds the section's heading, text, strip and a counter;
        # .fst around it is the tall track the pin travels in. The strip's seven repeats only fed the old marquee, so they go:
        # every photo is still there once. The images get class "fl" for their sizes (Board.tsx sizesFor).
        i = body.index('<span class="k">TEDx</span>'); a0 = body.index('>', body.rindex('<section', 0, i)) + 1; b0 = body.index('</section>', i)
        sec = body[a0:b0]; assert sec.count('<div class="fsw rv"') == 1
        sec, n = re.subn(r'<span class="dg"[^>]*><img src="img:[^"]*" alt=""[^>]*></span>', '', sec); assert n == 7, n
        # the TEDxGoiânia speaker poster is in the strip: Taciano, 26 Dec 02:30, on leaving it out as a big photo of his face: 'No, it's not. Get it back.'
        sec, n = re.subn(r'(<span class="dg"[^>]*><img) (src="img:)', r'\1 class="fl" \2', sec); assert n == 7, n
        sec = sec.replace('<div class="fsw rv"', '<div class="fsw fsx rv"')
        counter = '<div class="fsc m" aria-hidden="true"><span class="fsn">01</span><span class="fsb"><i></i></span><span>07</span></div>'
        body = body[:a0] + '\n<div class="fst"><div class="fsp">' + sec.strip() + counter + '</div></div>\n' + body[b0:]
        # --- end TEDx filmstrip ----------------------------------------------------------------------------
    if key == 'education':
        for t, slug in {'Venture studio toolkit':'venture-studio-toolkit','AI agents for global banks':'global-banks','AI features for 1.2M users':'ai-for-1-2m-users','One mortgage API':'mortgage-api','Marketplace to 300K users':'marketplace-300k'}.items():
            body, n = re.subn(r'(<a class="pjc[^>]*href=")/work("[^>]*><span[^>]*>%s ↗)' % re.escape(t), r'\1/work/%s\2' % slug, body); assert n == 1, t
        body, n = re.subn(r'<a (class="pjc[^>]*?) href="/work"([^>]*>)(<span[^>]*>)A memory layer for Claude agents ↗(.*?)</a>', r'<div \1\2\3A memory layer for Claude agents\4</div>', body, flags=re.S); assert n == 1
    if key == 'contact':
        # the drawn field and Send button become a real form (ContactForm.tsx adds the sending; without scripts it opens an email)
        m = re.search(r'(<label class="m")([^>]*>Your email</label>)\s*<span class="fi">([^<]*)</span>\s*<a class="pill on" href="mailto:tacianomm@gmail.com"( style="[^"]*")>(<svg.*?</svg>)Send</a>', body, flags=re.S); assert m
        form = ('<form class="cf" action="mailto:tacianomm@gmail.com" method="post" enctype="text/plain">' + m.group(1) + ' for="cf-email"' + m.group(2)
                + '<input id="cf-email" class="fi" type="email" name="email" required autocomplete="email" inputmode="email" maxlength="320" placeholder="' + m.group(3) + '">'
                + '<input class="cf-hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">'
                + '<button class="pill on" type="submit"' + m.group(4) + '>' + m.group(5) + '<span class="cf-l">Send</span></button>'
                + '<p class="m cf-msg" role="status" aria-live="polite"></p></form>')
        body = body[:m.start()] + form + body[m.end():]
    return body

def split_top(css):
    out=[]; i=0; n=len(css)
    while i<n:
        j=css.find('{',i)
        if j<0: break
        head=css[i:j].strip(); d=1; k=j+1
        while k<n and d:
            c=css[k]; d+= (c=='{')-(c=='}'); k+=1
        out.append((head, css[j+1:k-1])); i=k
    return out
def split_sel(s):
    parts=[]; d=0; cur=''
    for c in s:
        if c in '([': d+=1
        if c in ')]': d-=1
        if c==',' and d==0: parts.append(cur); cur=''
        else: cur+=c
    parts.append(cur); return [p.strip() for p in parts if p.strip()]
def scope(css, cls, kf):
    res=[]
    for head, body in split_top(css):
        head=re.sub(r'/\*.*?\*/','',head,flags=re.S).strip()
        if head.startswith('@keyframes'):
            kf.setdefault(head.split()[1], set()).add(re.sub(r'\s+','',body)); res.append(f'{head}{{{body}}}')
        elif head.startswith('@supports') and 'animation-timeline' in head: continue   # reveals are driven by script
        elif head.startswith('@media') and 'prefers-reduced-motion' in head: continue  # handled once in globals.css
        elif head.startswith('@'): res.append(f'{head}{{{scope(body,cls,kf)}}}')
        else:
            sels=[]
            for s in split_sel(head):
                sels.append(f'.{cls}' if s in ('body','html') else f'.{cls} {s}')
                if ':hover' in s and re.search(r'\.(ft|pct|cl)\b', s):   # touch: script sets .is-on on the first tap
                    sels.append(f'.{cls} ' + s.replace(':hover', '.is-on'))
            res.append(f'{",".join(sels)}{{{body.strip()}}}')
    return '\n'.join(res)
kf={}; report=[]
for name,key in BOARDS.items():
    s=(SRC/f'{name}.dc.html').read_text()
    css='\n'.join(re.findall(r'<style[^>]*>(.*?)</style>', s, flags=re.S))
    body=s[s.index('</helmet>')+9:s.rindex('</x-dc>')].strip()
    for keys,old,new in COPY:
        if key in keys:
            assert old in body, (key, old); body=body.replace(old,new)
    css=css.split('/* bgx')[0]   # canvas backgrounds matched inline style text; the site uses src/styles/backdrop.css and data-bg
    body=body.replace('<div style="container-type: inline-size; background: #06111C','<div class="pg" style="container-type: inline-size; background: #06111C',1)
    body=re.sub(r'<(section|footer|a)\b([^>]*style="[^"]*background: #06111C)', r'<\1 data-bg="navy"\2', body)
    body=re.sub(r'<(section)\b([^>]*style="[^"]*background: #0B2B28)', r'<\1 data-bg="green"\2', body)
    body=re.sub(r'(<footer[^>]*>\s*<div) (style="background: #0B2B28)', r'\1 data-bg="panel" \2', body)
    body=re.sub(r'/_blob/([0-9a-f]{32})', lambda m:'img:'+BLOB[m.group(1)], body)
    body=re.sub(r'href="([A-Za-z0-9]+\.dc\.html)(#[a-z-]+)?"', lambda m:'href="%s%s"'%(ROUTES[m.group(1)], m.group(2) or ''), body)
    assert '.dc.html' not in body and '_blob' not in body
    body=patch(key, body)
    FS=r'font-size:\s*([\d.]+)cqw(?=\s*[;"}])'
    body=re.sub(FS, r'font-size: max(\1cqw, calc(\1 * var(--kmin, 0px)))', body); css=re.sub(FS, r'font-size:max(\1cqw,calc(\1 * var(--kmin,0px)))', css)
    if key=='project':
        (ROOT/'content/boards/_nav.html').write_text(body[body.index('>')+1:body.index('</nav>')+6]+'</div>\n')
        (ROOT/'content/boards/_footer.html').write_text(re.search(r'<footer.*?</footer>', body, flags=re.S).group(0)+'\n')
    (ROOT/'content/boards'/f'{key}.html').write_text(body+'\n')
    (ROOT/'src/styles/boards').mkdir(parents=True, exist_ok=True)
    (ROOT/'src/styles/boards'/f'{key}.css').write_text(f'/* generated by scripts/import_boards.py from {name}.dc.html */\n'+scope(css,'b-'+key,kf)+'\n')
    nav=re.search(r'<nav.*?</nav>', body, flags=re.S); foot=re.search(r'<footer.*?</footer>', body, flags=re.S)
    report.append((key,len(body),hashlib.md5(nav.group(0).encode()).hexdigest()[:6] if nav else '-',hashlib.md5(foot.group(0).encode()).hexdigest()[:6] if foot else '-'))
for r in report: print(*r)
print('keyframes that differ between boards:', [k for k,v in kf.items() if len(v)>1])
