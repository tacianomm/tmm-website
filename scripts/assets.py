#!/usr/bin/env python3
"""Copy the site's images from the approved sources and write the name map.
Photos: portfolio/media/photos/ only. Product screens and the three hero fractals: the canvas crops (made from portfolio/media/<case>/screens/).
Usage: python3 scripts/assets.py <portfolio-inputs-dir>"""
import sys, re, json, shutil, pathlib
IN = pathlib.Path(sys.argv[1]); ROOT = pathlib.Path(__file__).resolve().parent.parent
RC = {'edoo-team':'edoo-team','edoo-1m':'edoo-1m-campaign','staircase':'staircase-team-dinner','arteria':'arteria-team-event','fs-team':'futuresight-team-dinner',
 'teach':'teaching-crop','talk':'talk-design-thinking','tedx-stage':'tedx-stage','tedx-letters':'tedx-letters','poster':'tedxgoiania-2026-poster','cmu':'cmu-classroom',
 'ufg':'ufg-institute','call':'edoo-call-india','stickies':'edoo-sticky-wall','workshop':'edoo-workshop','wires':'edoo-paper-wireframes','citizen':'citizen-monitoring-network',
 'tedxgyn':'tedxgoiania-sign','tedxufg':'tedxufg-stage','audience':'tedx-audience','summit':'tedxsummit-doha-stage','doha':'doha-night','onstage':'talk-on-stage'}
blobs = dict(l.split() for l in open(IN/'design/round7/tooling/blobs.txt') if l.strip())
used = set()
for f in (IN/'design/round7/source').glob('*.html'): used |= set(re.findall(r'/_blob/([0-9a-f]{32})', f.read_text()))
out = {}; miss = []
for name, bid in blobs.items():
    if bid not in used: continue
    canvas = ROOT/'assets-src/canvas'/f'{name}.jpg'
    if canvas.exists(): src, slug = canvas, name.replace('rc-','screen-').replace('at-','fractal-')
    elif name.startswith('n-'): src, slug = IN/'media/photos'/f'{name[2:]}.jpg', name[2:]
    elif name.startswith('rc-') and name[3:] in RC: src, slug = IN/'media/photos'/f'{RC[name[3:]]}.jpg', RC[name[3:]]
    else: miss.append(name); continue
    if not src.exists(): miss.append(name+' (no file)'); continue
    if src.parent != canvas.parent: shutil.copy(src, ROOT/'assets-src/photos'/src.name)
    out[bid] = slug
json.dump(out, open(ROOT/'content/blob-map.json','w'), indent=1, sort_keys=True)
print(len(used), 'canvas images used;', len(out), 'mapped; missing:', miss)
