#!/usr/bin/env python3
"""Draws public/img/maps/brazil.svg and world.svg from Natural Earth outlines (public domain), and prints the pin positions used in components/HowMaps.tsx.
  maps.py <folder with ne_50m_admin_1_states_provinces.geojson and ne_50m_land.geojson>   (needs: pip install shapely)"""
import sys, json, math, pathlib
from shapely.geometry import shape, Point
from shapely.ops import unary_union
from shapely.prepared import prep
SRC = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(__file__).resolve().parent.parent / 'public/img/maps'
load = lambda n: json.load(open(SRC / f'{n}.geojson'))['features']
# Brazil, 600 wide: states with their borders
K = 600 / 39.4; bx = lambda lon: (lon + 74.1) * K; by = lambda lat: (5.4 - lat) * K * 1.02
def path(g):
    out = ''
    for poly in (g.geoms if g.geom_type == 'MultiPolygon' else [g]):
        if poly.area < .02: continue
        p = [(round(bx(x), 1), round(by(y), 1)) for x, y in poly.exterior.coords]
        out += 'M' + 'L'.join(f'{x:g} {y:g}' for x, y in p[:-1]) + 'Z'
    return out
st = {f['properties']['iso_3166_2'][-2:]: shape(f['geometry']).buffer(0) for f in load('ne_50m_admin_1_states_provinces') if f['properties'].get('iso_a2') == 'BR'}
H = round(by(-33.9))
d = ''.join(path(g.simplify(.05)) for g in st.values())
(OUT / 'brazil.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 {H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E3EDE8"/><stop offset="1" stop-color="#A9C4BF"/></linearGradient></defs><path d="{d}" fill="url(#g)" stroke="#12403B" stroke-width="1.6" stroke-linejoin="round"/></svg>')
# World, 720 wide: land as a grid of dots
Q = 720 / 292; wx = lambda lon: (lon + 135) * Q; wy = lambda lat: (73 - lat) * Q * 1.16; WH = round(wy(-54))
land = prep(unary_union([shape(f['geometry']).buffer(0) for f in load('ne_50m_land')])); S = 6; dots = ''
for r in range(int(WH / S)):
    for c in range(int(720 / S)):
        x, y = (c + (.5 if r % 2 else 0)) * S + 2, r * S + 3
        if land.contains(Point(x / Q - 135, 73 - y / Q / 1.16)): dots += f'M{x:g} {y:g}h0'
(OUT / 'world.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 {WH}"><path d="{dots}" stroke="#9FE5CC" stroke-opacity=".42" stroke-width="3.6" stroke-linecap="round"/></svg>')
print('brazil height', H, 'world height', WH, {f.name: f.stat().st_size for f in OUT.iterdir()})
print({k: (round(bx(lo)), round(by(la))) for k, lo, la in [('AC', -67.8, -9.97), ('AP', -51.07, .03), ('DF', -47.9, -15.8), ('GO', -49.25, -16.7), ('MT', -56.1, -15.6), ('PE', -34.95, -8.05)]})
SL = [[(1502, 488), (1466, 606), (1301, 683), (1923, 609), (1967, 643), (2013, 675), (1937, 767), (1723, 851), (1768, 826), (1842, 904), (1638, 934), (1677, 1154)], [(1685, 502), (1467, 751), (1608, 808), (1993, 704), (1911, 908), (1754, 973), (1685, 1019)]]   # pin tips on his own slide (Proposta - Design Sprint, slide 18)
for g in SL: print([(round(bx(-74 + (x - 1250) * 39.2 / 790)), round(by(5.26 - (y - 393) * 39.0 / 797))) for x, y in g])
print({k: (round(wx(lo)), round(wy(la))) for k, lo, la in [('Toronto', -79.4, 43.7), ('Philadelphia', -75.2, 39.95), ('São Paulo', -46.6, -23.5), ('W Europe', 4, 48), ('Middle East', 46, 25), ('India', 78, 22)]})
