#!/bin/sh
# Rebuilds the three pictures the site needs from their sources:
#   og.png                the link preview card, drawn by scripts/og-card.html
#   favicon-32.png        the tab icon for browsers that do not read favicon.svg
#   apple-touch-icon.png  the icon a phone uses when the site is saved to its home screen
#
# Needs macOS (for sips) and a Chrome or Chromium that can run headless.
# Usage, from the top folder of the site:
#   CHROME="/path/to/chrome" sh scripts/build-images.sh
set -eu

: "${CHROME:?Set CHROME to the path of a Chrome or Chromium program}"
here=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)

shot() {
  # shot <width> <height> <output.png> <page address> [extra flags]
  out=$3
  page=$4
  "$CHROME" --headless --disable-gpu --hide-scrollbars --window-size="$1,$2" \
    --virtual-time-budget=10000 ${5:-} --screenshot="$out" "$page" >/dev/null 2>&1
}

shot 1200 630 "$here/og.png" "file://$here/scripts/og-card.html"
shot 512 512 "$work/round.png" "file://$here/scripts/icon.html" --default-background-color=00000000
shot 512 512 "$work/square.png" "file://$here/scripts/icon.html?square"

sips -z 32 32 "$work/round.png" --out "$here/favicon-32.png" >/dev/null
sips -z 180 180 "$work/square.png" --out "$here/apple-touch-icon.png" >/dev/null

echo "Built og.png, favicon-32.png and apple-touch-icon.png in $here"
