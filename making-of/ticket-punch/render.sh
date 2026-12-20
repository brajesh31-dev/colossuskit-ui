#!/bin/sh
set -eu
cd "$(dirname "$0")"
export OPENBLAS_NUM_THREADS=2
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
blender -b -t "${BLENDER_THREADS:-7}" --python-exit-code 2 --python model.py -- "$tmp"
ffmpeg -hide_banner -loglevel error -y -i "$tmp/booth.png" -c:v libwebp -q:v 90 booth.webp
ffmpeg -hide_banner -loglevel error -y -i "$tmp/handle.png" -c:v libwebp -q:v 91 handle.webp
cp "$tmp/projection.json" .
node bundle.mjs
