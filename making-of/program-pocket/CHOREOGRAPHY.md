# Program Pocket · miniature and timing

A practical rubber clerk in a low cloth bowler is cut into the right edge of a real wrinkled curtain. The desk is low on the left. The pocket was built in wedge-shaped steel with a proud rolled leading edge, rivets and a partly visible pale ticket stock. A stitched scarlet ribbon is the only saturated object. The popup paper stock and folded corner were modeled and lit separately. All artwork and copy are original, with no external inputs or audio.

The native button is centered on the modeled ribbon. On opening, the top-layer paper appears at the mouth of the holder and rises into place: only the lower edge shows initially, then the whole program clears the lip and settles. The fixed paper is positioned against the actual button rectangle, updates as the viewport scrolls or resizes, and stays inside viewport edges. The paper program isn't a dialog, tabset, accordion, or page browser. Escape and outside clicks operate on the real popover. Reduced motion skips the 285 ms rise.

The art stage is 900:550 above 530 px of available host width and 1.15:1 on narrower surfaces.

## Rebuild

```sh
cd making-of/program-pocket
blender -b -t 4 -P model.py -- assets
for n in lobby program; do magick "assets/$n.png" -quality 82 "assets/$n.webp"; done
node bundle.mjs
CHROMIUM=/path/to/chromium node test.mjs
```

The test uses `playwright-core`. It verifies the native popover and direct on-art input in a 760 px desktop gallery-like form, then touches the actual ribbon in 390/320 px reduced-motion mobile contexts. It checks focus, both explicit and outside dismissal, keyboard activation, restrained viewport placement, scroll anchoring, and silent programmatic state.
