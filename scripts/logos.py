#!/usr/bin/env python3
"""Fill the logo slots on Home and Education, the social icons on every board, and the company and school logos that
stand in for the names on Home, Work and Teaching, from public/img/logos/.
Run after scripts/import_boards.py (which writes the empty slots). Safe to run twice.
Usage: python3 scripts/logos.py"""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
LOGOS = ROOT/'public/img/logos'
SCHOOL = {'Udacity logo': 'udacity.svg', 'Carnegie Mellon logo': 'carnegie-mellon.png', 'UFG logo': 'ufg.png'}
SPECIAL = {'NodeJS': 'nodejs', '.NET': 'dotnet', 'CI/CD': 'ci-cd'}
SOCIAL = {'linkedin.com/in/': 'linkedin', 'instagram.com/': 'instagram', 'youtube.com/': 'youtube', 'facebook.com/': 'facebook', 'goodreads.com/user/': 'goodreads'}
# Company or school as written in the heading: its logo. No file for Serenidade or Sempreende yet, so they keep their written names
NAMED = {'FutureSight Ventures': 'work/futuresight.svg', 'Arteria.AI': 'work/arteria.png', 'Edoo': 'work/edoo.svg', 'Staircase': 'work/staircase.png', 'Joinerii': 'work/joinerii.svg', 'Serenidade': 'work/serenidade.png',
         'George Brown College': 'work/george-brown.svg', 'Goiás Federal University': 'education/ufg.png'}
# Short courses in the 'Also' line on Home: a small logo before the text
COURSE = {'Project Leadership, PMI': 'pmi.png', 'Design Thinking Crash Course, Stanford': 'stanford.png'}
# Timeline, 2008: LabTIME and e-ProInfo in one picture, framed and placed like the photos of the other stops
PHOTO_2008 = ('Seven years as a developer followed.</p></div>', '<div class="rv" style="position: absolute; left: 16.97%; bottom: 93.45%"><span class="dg" style="width: 15.5cqw; flex: none"><img src="img:labtime-eproinfo" alt="The logos of LabTIME, at UFG, and of e-ProInfo" style="aspect-ratio: 16 / 10; object-position: center"></span></div>')
# Talks on Teaching, newest first: name (the logo's text alternative), logo, place and year, talk titles.
# No logo file for E-Proje, so it keeps its written name.
TALKS = [
    ('TEDxGoiânia', 'talks/tedxgoiania.png', '2026', ['Is AI our fourth narcissistic wound?']),
    ('George Brown EvolvED', 'work/george-brown.svg', 'EvolvED · 2026', ['AI-powered experiential learning across the Product Management capstone']),
    ('Product School', 'talks/product-school.svg', 'Webinar · 2019', ['From 0 to MVP with a dev team in India']),
    ('ERI-GO', 'talks/eri-go.png', '2019', ['Startups and their role in the new economy']),
    ('Fundação Estudar', 'talks/fundacao-estudar.png', 'Leadership course · 2019', ['Leadership in practice']),
    ('Campus Party', 'talks/campus-party.png', '2019', ['Lessons on remote Scrum with a dev team in India']),
    ('XIII SBTA', 'talks/sbta.png', 'Innovation challenge · 2019', ['Improving the solution']),
    ('Sebrae Startup Day', 'talks/sebrae.svg', 'Startup Day · 2019', ['Taming creativity and innovation with Google Design Sprint']),
    ('Connected Smart Cities', 'talks/connected-smart-cities.png', '2018', ['Big data dashboards for smart cities']),
    ('ITS Rio', 'talks/its-rio.svg', '2018', ["Final presentation of the smart cities research group"]),
    ('Google DevFest', 'talks/google-devfest.svg', 'DevFest · 2018 and 2016', ['Taming creativity and innovation with Google Design Sprint', 'Why do most startups fail?']),
    ('E-Proje', None, '2017', ['Leadership development through experiential learning']),
    ('UFG Entrepreneurship Day', 'education/ufg.png', 'Entrepreneurship Day · 2017', ['Career and networking through LinkedIn']),
    ('IBM HackaTruck', 'talks/hackatruck.png', 'Sponsored by IBM · 2016', ['Is Silicon Valley really enchanted?']),
]
# A talk that is on YouTube gets a link under its title; components/Videos.tsx plays it on the page
PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M6 4.2v15.6a.9.9 0 0 0 1.4.8l12.4-7.8a.9.9 0 0 0 0-1.6L7.4 3.4A.9.9 0 0 0 6 4.2z"/></svg>'
WATCH = {'Is AI our fourth narcissistic wound?': ('FxUntehv7Og', 'Is AI our fourth narcissistic wound? TEDxGoiânia, in Portuguese')}
# Talks given somewhere else than the 14 stages
ELSEWHERE = [('State University of Goiás', 'talks/ueg.png', 'Trindade · 2017', ['In search of the enchanted Silicon Valley']),
             ('Goiânia City Hall', 'talks/goiania-city-hall.png', '2018', ['Agile project management with Scrum', 'User experience']),
             ('Federal University of Goiás', 'education/ufg.png', 'Digital entrepreneurship class · 2016', ['Design thinking in digital product development'])]
def img(path, cls):
    assert (LOGOS/path).is_file(), f'missing {path}'
    return f'<img class="{cls}" src="/img/logos/{path}" alt="" loading="lazy" decoding="async">'
def skill(m):
    name = m.group(1)
    return f'<span class="ski has-logo">{img("skills/" + SPECIAL.get(name, name.lower().replace(" ", "-")) + ".svg", "lg")}</span>{name}</span>'
def school(m):
    return f'<div class="has-logo" style="width: 8cqw; min-width: 64px; aspect-ratio: 1 / 1; display: grid; place-items: center">{img("education/" + SCHOOL[m.group(1)], "lg")}</div>'
def social(m):
    name = next((v for k, v in SOCIAL.items() if k in m.group(1)), None)
    if not name: return m.group(0)
    svg = (LOGOS/f'social/{name}.svg').read_text()
    box = re.search(r'viewBox="[^"]*"', svg).group(0); body = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1).strip()
    style = re.search(r'style="[^"]*"', m.group(2)); 
    return f'{m.group(1)}<svg {box} aria-hidden="true" fill="currentColor"{" " + style.group(0) if style else ""}>{body}</svg>'
def head(name, tag):
    """The logo is the heading: the name stays as its text alternative, for screen readers and search engines."""
    path = NAMED[name]
    return f'<{tag} class="bmh">' + img(path, 'brandmark bm-' + pathlib.Path(path).stem).replace('alt=""', f'alt="{name}"') + f'</{tag}>'
def company(m):   # Home and Work: the logo above the dates, in place of the name
    date, tag, name = m.groups()
    return head(name, tag) + date if name in NAMED else m.group(0)
def taught(m):    # Teaching: the logo at the left of the text, in place of the name
    date, tag, name, role = m.groups()
    return f'<div class="tsc">{head(name, tag)}<div class="tsh">{date}{role}</div>' if name in NAMED else m.group(0)
def keep(t): return t.replace(' · ', ' ·&nbsp;')   # the dot stays with the year when the line wraps
def cell(name, path, place, titles):
    mark = head_of(name, path) if path else f'<h3 class="tkn">{name}</h3>'
    return f'<div class="tkc"><div class="tkl">{mark}</div><p class="m">{keep(place)}</p>' + ''.join(f'<p class="tkt">{t}{watch(t)}</p>' for t in titles) + '</div>\n'
def watch(t):
    if t not in WATCH: return ''
    vid, title = WATCH[t]
    return f'<br><a class="ytl" href="https://www.youtube.com/watch?v={vid}" data-yt="{vid}" data-title="{title}">{PLAY}Watch it</a>'
def talks(m):     # Teaching: the stages and the titles in one grid, each logo with the talk given there
    photo = re.search(r'<div class="grw">.*?</div>', m.group(0), re.S).group(0)
    return f'<div class="tkg rv">{photo}\n{"".join(cell(*t) for t in TALKS)}</div>\n<div class="tkg tka rv">{"".join(cell(*t) for t in ELSEWHERE)}</div>\n<p class="m tkp">The talks in Brazil were given in Portuguese. Titles translated.</p>\n'
def head_of(name, path):
    return '<h3 class="bmh">' + img(path, 'brandmark tk-' + pathlib.Path(path).stem).replace('alt=""', f'alt="{name}"') + '</h3>'
# The two blocks as the canvas exports them, or the grid this script wrote before
STAGES = r'<div class="blk rv" style="border-top: 0; padding-top: 0"><p class="m" style="[^"]*">Stages</p>.*?<div class="blk rv"><p class="m" style="[^"]*">Titles</p>.*?</p></div></div>\s*|<div class="tkg rv">.*?<p class="m tkp">[^<]*</p>\s*'
HEADING = r'(<p class="m" style="[^"]*">[^<]*</p>)\s*<(h[23]) class="k"[^>]*>([^<]+)</h[23]>'
for f in sorted((ROOT/'content/boards').glob('*.html')):
    old = s = f.read_text()
    s, a = re.subn(r'<span data-picture-slot="contain" class="ski">[^<]*</span>([^<]+)</span>', skill, s)
    s, b = re.subn(r'<div data-picture-slot="contain" class="m"[^>]*>(Udacity logo|Carnegie Mellon logo|UFG logo)</div>', school, s)
    s, c = re.subn(r'(<a\b[^>]*href="https://[^"]*"[^>]*>)<svg\b([^>]*)>.*?</svg>', social, s, flags=re.S)
    d = 0
    if f.stem in ('main', 'work'): s, d = re.subn(HEADING, company, s)
    if f.stem == 'home2':
        for text, file in COURSE.items(): s = s.replace(f'<span>{text}', f'<span class="crs">{img("education/" + file, "crl")}{text}')
    if f.stem == 'timeline' and 'img:labtime-eproinfo' not in s:
        after, photo = PHOTO_2008; assert s.count(after) == 1; s = s.replace(after, after + photo)
    if f.stem == 'awards': s, d = re.subn(r'<div>' + HEADING + r'(<p style="[^"]*">[^<]*</p>)', taught, s); s = re.sub(STAGES, talks, s, flags=re.S)
    if s != old: f.write_text(s); print(f'{f.name}: {a} skills, {b} schools, {c} outside links and {d} headings looked at')
