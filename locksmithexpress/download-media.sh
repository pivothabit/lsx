#!/usr/bin/env bash
# ============================================================
# download-media.sh
# Run this on your local machine AFTER cloning the repo.
# It downloads all 20 WordPress media images into static/images/
# preserving the YYYY/MM folder structure.
#
# Usage:
#   chmod +x download-media.sh
#   ./download-media.sh
# ============================================================

set -euo pipefail

SITE="https://locksmithexpress.com/wp-content/uploads"
OUT="static/images"

download() {
  local path="$1"           # e.g. 2017/08/filename.jpg
  local dir
  dir=$(dirname "$path")
  mkdir -p "$OUT/$dir"
  local dest="$OUT/$path"
  if [[ -f "$dest" ]]; then
    echo "  already exists: $dest"
    return
  fi
  echo "  downloading: $path"
  curl -fsSL --retry 3 --retry-delay 2 \
    -o "$dest" \
    "$SITE/$path" || echo "  ⚠️  FAILED: $path"
}

echo "Downloading Locksmith Express WordPress media..."
echo ""

download "2017/08/22255232975_82d3b25430_k.jpg"
download "2017/08/IMG_5991-8x10.jpg"
download "2017/06/logo.png"
download "2014/12/schlage.jpg"
download "2014/12/mul-t-lock.jpg"
download "2014/12/key-head.png"
download "2014/12/key.png"
download "2014/12/swipe-banner.png"
download "2013/12/swipe.png"
download "2013/12/millennium-groupinc-logo.png"
download "2014/07/intro-image.jpg"
download "2014/07/IRC412_Open_w-gun-297x300.jpg"
download "2014/07/BFSeries.jpg"
download "2014/07/36.jpg"
download "2014/07/42.jpg"
download "2013/12/door.png"
download "2013/12/truck.png"
download "2013/12/P92801711.jpg"
download "2013/12/P9280171.jpg"
download "2013/12/logo.png"

echo ""
echo "Done! Check static/images/ for any ⚠️ FAILED downloads."
echo "If images fail, download them manually from AccuWebHosting cPanel File Manager"
echo "and place them in static/images/YYYY/MM/"
