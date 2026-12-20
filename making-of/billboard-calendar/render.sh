#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
OPENBLAS_NUM_THREADS=2 blender -b -t "${BLENDER_THREADS:-5}" --python-exit-code 2 --python model.py -- "$tmp"
ffmpeg -hide_banner -loglevel error -y -i "$tmp/calendar.png" -c:v libwebp -q:v 89 calendar.webp
cp "$tmp/projection.json" .
node bundle.mjs
