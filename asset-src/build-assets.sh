#!/bin/bash
# Draw SuperHubOne's look artwork, icons and previews (asset-src/gen.js in headless Chromium) and write
# them into assets/ and src/looks/. Run from anywhere: bash asset-src/build-assets.sh
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; root="$(dirname "$here")"
tmp="$(mktemp -d)"
chromium --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=60000 --dump-dom "file://$here/gen.html" > "$tmp/dom.html" 2>/dev/null
python3 -I "$here/write-assets.py" "$tmp/dom.html" "$root"
(cd "$root" && python3 -I asset-src/santa.py && python3 -I asset-src/write-modules.py)
rm -rf "$tmp"
