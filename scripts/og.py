#!/usr/bin/env python3
"""Share card (1200 x 630) for links to the site: the home headline over the hero fractal. Writes public/img/og.jpg.   og.py"""
import pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
fonts = (ROOT / 'src/app/globals.css').read_text().split(':root')[0].replace('url(/fonts/', f'url(file://{ROOT}/public/fonts/')
html = f"""<!doctype html><meta charset="utf-8"><style>{fonts}
*{{margin:0;box-sizing:border-box}} body{{width:1200px;height:630px;background:#06111C;color:#ECE8DC;font-family:Archivo,sans-serif;position:relative;overflow:hidden}}
.fx{{position:absolute;right:-300px;top:-90px;width:1200px;opacity:.9}} .sh{{position:absolute;inset:0;background:linear-gradient(90deg,#06111C 30%,rgba(6,17,28,.55) 62%,rgba(6,17,28,.1))}}
.w{{position:absolute;left:64px;top:56px;font:800 26px Tektur;font-stretch:75%;text-transform:uppercase;letter-spacing:.01em}}
.m{{position:absolute;left:64px;top:236px;font:500 17px 'JetBrains Mono';letter-spacing:.1em;text-transform:uppercase;color:#9FE5CC}}
h1{{position:absolute;left:64px;bottom:60px;width:900px;font:800 84px/1.02 Tektur;font-stretch:75%;text-transform:uppercase}}
h1 i{{font:italic 400 92px/1 'Instrument Serif';text-transform:none;color:#9FE5CC}}
</style><img class="fx" src="file://{ROOT}/public/img/fractal-0-1280.webp"><div class="sh"></div>
<div class="w">Taciano Moraes</div><div class="m">AI product leader · Toronto</div>
<h1>I led AI products at scale. Now I build the agents <i>myself.</i></h1>"""
tmp = pathlib.Path('/tmp/og.html'); tmp.write_text(html)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1200, 'height': 630}); pg.goto('file://' + str(tmp)); pg.wait_for_timeout(900)
    pg.screenshot(path=str(ROOT / 'public/img/og.jpg'), type='jpeg', quality=86); b.close()
print('og.jpg', (ROOT / 'public/img/og.jpg').stat().st_size)
