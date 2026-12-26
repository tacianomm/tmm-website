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
NAMED = {'FutureSight Ventures': 'work/futuresight.svg', 'Arteria.AI': 'work/arteria.png', 'Edoo': 'work/edoo.svg', 'Staircase': 'work/staircase.png', 'Joinerii': 'work/joinerii.svg',
         'George Brown College': 'work/george-brown.svg', 'Goiás Federal University': 'education/ufg.png'}
# Short courses in the 'Also' line on Home: a small logo before the text
COURSE = {'Project Leadership, PMI': 'pmi.png', 'Design Thinking Crash Course, Stanford': 'stanford.png'}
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
    if f.stem == 'awards': s, d = re.subn(r'<div>' + HEADING + r'(<p style="[^"]*">[^<]*</p>)', taught, s)
    if s != old: f.write_text(s); print(f'{f.name}: {a} skills, {b} schools, {c} outside links and {d} headings looked at')
