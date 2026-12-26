#!/usr/bin/env python3
"""Screenshots for review. site: the built site (out/). board: the canvas board file, for side by side.
  shot.py site <route> <name> [width] [motion]     shot.py board <Board> <name>     shot.py pair <a> <b> <name>"""
import sys, re, json, threading, http.server, functools, pathlib, os
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(os.environ.get('SHOTS', '/tmp/shots')); OUT.mkdir(parents=True, exist_ok=True)
# the computer's own Chrome: Linux or Mac
CHROME = next((c for c in (os.environ.get('CHROME_PATH'), '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') if c and os.path.exists(c)), None)
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = super().translate_path(path)
        q = p.rstrip('/')
        return q + '.html' if os.path.exists(q + '.html') and not os.path.isfile(p) and not os.path.exists(os.path.join(p, 'index.html')) else p
    def log_message(self, *a): pass
def serve():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(ROOT/'out')))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv.server_address[1]
def shoot(url, out, width=1440, reduce=True, height=900, full=True, scroll_all=False):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce' if reduce else 'no-preference')
        errs = []; pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200])); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:200]))
        pg.on('requestfailed', lambda r: errs.append('FAILED ' + r.url[-80:]))
        pg.goto(url, wait_until='load'); pg.wait_for_timeout(1800)
        H_ = pg.evaluate('document.documentElement.scrollHeight')
        if scroll_all:
            for y in range(0, H_, 500): pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(120)
            pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(600)
        ox = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
        pg.screenshot(path=str(out), type='jpeg', quality=85, full_page=full)
        print(out.name, 'height', H_, 'overflowX', ox, 'errors', errs[:5]); b.close()
if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'site':
        port = serve(); w = int(sys.argv[4]) if len(sys.argv) > 4 else 1440; motion = len(sys.argv) > 5
        shoot(f'http://127.0.0.1:{port}{sys.argv[2]}', OUT/f'{sys.argv[3]}.jpg', width=w, reduce=not motion, scroll_all=True, height=844 if w < 600 else 900)
    elif cmd == 'board':
        src = pathlib.Path(os.environ.get('BOARDS', '/home/claude/work/in/design/round7/source'))/f'{sys.argv[2]}.dc.html'
        blob = json.load(open(ROOT/'content/blob-map.json')); man = json.load(open(ROOT/'content/img-manifest.json'))
        s = src.read_text().replace('<script src="./support.js"></script>', '')
        s = re.sub(r'/_blob/([0-9a-f]{32})', lambda m: f"file://{ROOT}/public/img/{blob[m.group(1)]}-{man[blob[m.group(1)]]['widths'][-1]}.webp", s)
        s = re.sub(r'<link rel="stylesheet" href="https://fonts[^>]+>', '', s)
        fonts = (ROOT/'src/app/globals.css').read_text().split(':root')[0].replace('url(/fonts/', f'url(file://{ROOT}/public/fonts/')
        s = s.replace('<x-dc>', '').replace('</x-dc>', '').replace('<helmet>', f'<style>{fonts}</style>').replace('</helmet>', '')
        tmp = OUT/f'_{sys.argv[2]}.html'; tmp.write_text(s); shoot('file://' + str(tmp), OUT/f'{sys.argv[3]}.jpg')
    elif cmd == 'sheet':   # tall phone shot -> columns side by side
        from PIL import Image
        Image.MAX_IMAGE_PIXELS = None
        im = Image.open(OUT/f'{sys.argv[2]}.jpg'); col = int(sys.argv[3]) if len(sys.argv) > 3 else 1700; n = (im.height + col - 1) // col
        c = Image.new('RGB', (n * (im.width + 10), col), (200, 30, 60))
        for i in range(n): c.paste(im.crop((0, i * col, im.width, min(im.height, (i + 1) * col))), (i * (im.width + 10), 0))
        c.save(OUT/f'{sys.argv[2]}-sheet.jpg', quality=82); print(n, 'columns')
    elif cmd == 'pair':
        from PIL import Image
        Image.MAX_IMAGE_PIXELS = None
        a, b = Image.open(OUT/f'{sys.argv[2]}.jpg'), Image.open(OUT/f'{sys.argv[3]}.jpg'); w = 720
        a = a.resize((w, a.height * w // a.width)); b = b.resize((w, b.height * w // b.width))
        c = Image.new('RGB', (w * 2 + 12, max(a.height, b.height)), (200, 30, 60)); c.paste(a, (0, 0)); c.paste(b, (w + 12, 0)); step = 1500
        for i in range(0, c.height, step): c.crop((0, i, c.width, min(c.height, i + step))).save(OUT/f'{sys.argv[4]}-{i // step}.jpg', quality=80)
        print((c.height + step - 1) // step, 'slices; heights', a.height, b.height)
