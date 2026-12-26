#!/bin/bash
# Lighthouse on the built site (out/), served with compression and clean URLs.  lh.sh <tag> [routes...]   (mobile, and desktop for /)
cd "$(dirname "$0")/.." && TAG=${1:-run}; shift; ROUTES=${@:-/ /work /highlights /timeline /work/voice-agents /contact}
OUTDIR=${LH_OUT:-/tmp/lh}; mkdir -p $OUTDIR
cat > /tmp/serve.json <<J
{"cleanUrls":true,"trailingSlash":false,"headers":[{"source":"**/*.@(avif|webp|woff2|js|css)","headers":[{"key":"Cache-Control","value":"public, max-age=31536000, immutable"}]}]}
J
(serve out -l 4173 -c /tmp/serve.json >/dev/null 2>&1 &) ; sleep 2
[ -x /usr/bin/google-chrome ] && export CHROME_PATH=/usr/bin/google-chrome   # on a Mac Lighthouse finds Chrome by itself
for r in $ROUTES; do n=$(echo "$r" | sed 's#^/$#home#; s#^/##; s#/#_#g')
  lighthouse "http://localhost:4173$r" --quiet --chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=$OUTDIR/$TAG-m-$n.json >/dev/null 2>&1
done
lighthouse "http://localhost:4173/" --preset=desktop --quiet --chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=$OUTDIR/$TAG-d-home.json >/dev/null 2>&1
pkill -f "serve out -l 4173" ; python3 scripts/lh_report.py $OUTDIR $TAG
