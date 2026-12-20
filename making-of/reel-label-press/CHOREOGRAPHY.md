# Making Reel Label Press

The desk model combines a low gray vanity housing, scratched nickel guide, a small gray index dial and a wide scarlet rotary feed wheel. The scale tick marks are curves on the modeled face. A real paper geometry layer moves from an initial lip to a longer printed strip, and the wheel’s actual model index marks differ between the two passes. All art, text and geometry are original; no sound, stock samples or outside services.

1. Hold the wheel: the native button gives a small visual press, but the title stays on the type slug and no paper comes out while the Clipboard API is pending.
2. A confirmed write rotates the masked wheel and feeds the rendered paper through the guide over 465 ms. Only the new stock and rim move in the short blend; the housing stays registered. Printed text is accessible plain HTML in the source plate and is painted as a visual duplicate on the output.
3. A denied or unavailable write leaves the resting stock in place, reports that access failed, and exposes a manual select button. Reduced motion shows the same correct result immediately.

The art ratio is 900:550 above 530 px of available host width and 1.17:1 on narrower surfaces.

## Rebuild and test

```sh
cd making-of/reel-label-press
blender -b -t 4 -P model.py -- assets
for n in rest printed; do magick "assets/$n.png" -quality 82 "assets/$n.webp"; done
node bundle.mjs
CHROMIUM=/path/to/chromium node test.mjs
```

The test uses `playwright-core` and localhost. It clicks the modeled wheel in a 760 px gallery-like form and repeats success and browser-enforced denial on 390/320 px touch. It tests physical output pixels, pending state, keyboard, literal long custom values, snapshots, real clipboard readback, reduced motion, and a selectable manual fallback. The test reads the clipboard only for verification; the component itself never reads it.
