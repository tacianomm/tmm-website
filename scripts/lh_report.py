#!/usr/bin/env python3
"""Print the Lighthouse scores and the main metrics from the JSON reports of one run.  lh_report.py <dir> <tag> [-v]"""
import sys, json, glob, os
d, tag = sys.argv[1], sys.argv[2]
for f in sorted(glob.glob(f'{d}/{tag}-*.json')):
    j = json.load(open(f)); c = j['categories']; a = j['audits']
    s = lambda k: round((c[k]['score'] or 0) * 100)
    m = lambda k: a[k].get('displayValue', '?').replace('\xa0', ' ')
    print(f"{os.path.basename(f)[len(tag)+1:-5]:22} perf {s('performance'):3} a11y {s('accessibility'):3} bp {s('best-practices'):3} seo {s('seo'):3} | FCP {m('first-contentful-paint')} LCP {m('largest-contentful-paint')} TBT {m('total-blocking-time')} CLS {m('cumulative-layout-shift')} SI {m('speed-index')} | weight {a['total-byte-weight']['numericValue']/1024:.0f} KB req {len(a['network-requests']['details']['items'])}")
    if '-v' in sys.argv:
        for k, v in a.items():
            if v.get('score') is not None and v['score'] < 0.9 and v.get('scoreDisplayMode') in ('binary', 'numeric', 'metricSavings'):
                print('     -', k, '|', (v.get('displayValue') or '')[:60], '|', v['title'][:70])
        lcp = a.get('largest-contentful-paint-element') or a.get('lcp-breakdown-insight')
        if lcp and lcp.get('details'): print('     LCP:', json.dumps(lcp['details'])[:420])
