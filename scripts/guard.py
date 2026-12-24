#!/usr/bin/env python3
"""Refuse to commit what must never reach this public repo. Run before every commit: python3 scripts/guard.py
Private material stays outside the repo: the social archive, FutureSight code and config, fact sheets, original photos (assets-src/)."""
import re, subprocess, sys
files = subprocess.run(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], capture_output=True, text=True).stdout.split('\n')
bad = []
PATH = re.compile(r'social-archive|assets-src/|facts\.md$|\.env|client_secret|FS Dashboard|\.pem$|\.key$', re.I)
TEXT = re.compile(r'futuresight\.ventures|social-archive|replit\.app|client_secret|-----BEGIN [A-Z ]*PRIVATE KEY|\bsk-[A-Za-z0-9_-]{20,}|\bAIza[0-9A-Za-z_-]{30,}|\bghp_[A-Za-z0-9]{30,}|\bxox[bp]-[A-Za-z0-9-]{20,}')
for f in filter(None, files):
    if f == 'scripts/guard.py': continue
    if PATH.search(f): bad.append(f'path  {f}'); continue
    if f.endswith(('.avif', '.webp', '.woff2', '.jpg', '.png', '.ico')):
        if not f.startswith(('public/img/', 'public/fonts/')): bad.append(f'image outside public/img  {f}')
        continue
    try: text = open(f, encoding='utf8', errors='ignore').read()
    except OSError: continue
    m = TEXT.search(text)
    if m: bad.append(f'text  {f}: {m.group(0)[:40]}')
print(f'{len(files)} files checked, {len(bad)} refused'); [print(' ', b) for b in bad]; sys.exit(1 if bad else 0)
