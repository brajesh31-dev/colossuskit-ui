#!/usr/bin/env bash
set -euo pipefail
here=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
blender -b -t "${BLENDER_THREADS:-4}" --python-exit-code 5 --python "$here/model.py" -- "$tmp"
for asset in board plug; do
  MAGICK_THREAD_LIMIT=1 convert "$tmp/$asset.png" -strip -define webp:method=5 -quality 86 "$here/assets/$asset.webp"
done
cp "$tmp/projection.json" "$here/assets/projection.json"
node "$here/bundle.mjs"
