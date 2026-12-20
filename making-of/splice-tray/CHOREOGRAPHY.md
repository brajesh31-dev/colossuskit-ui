# Splice Tray: an editing bench in miniature

The case is pitted pressed aluminum with three charcoaled cups, engraved hole numbers, a worn paper nameplate and a vermilion optical datum. Layered foreground tins were spun as editable Blender profiles, with individual letterpress stickers and irregular tool-scuffs. Mote is an original small matte-rubber hand puppet with modeled ears, eyes, grip, muzzle and feet rather than a composite or licensed figure.

A tilted orthographic camera registers the three fixed cup centers to a common visible plane. The renderer exports these anchors and sprites with matching camera scale. The case and actor never travel. The web control treats the actual lid as a native button with a matching physical surface.

- **Anticipation:** the lid compresses slightly when pressed, then rises and throws a longer shadow. A tap-select or keyboard pick makes the same lifted pose. Six pixels separate a click from a drag.
- **Travel:** holding a tin over another pocket shifts the others to preview the insertion and opens a real visual gap. A single vermilion outline marks the projected destination. Nothing is submitted yet.
- **Contact:** releasing into a valid pocket seats the tin with a quick compression and rebound; optional locally synthesized short resonances accompany the final metal contact. Leaving the tray while dragging, a cancelled pointer, or Escape restores the committed pose. Reduced motion keeps pointer tracking and clear outlines but turns off rotation, easing and bounce.

The original geometry and material nodes live in `model.py`; the control and procedural sound are in `runtime.js`. Run `bash making-of/splice-tray/render.sh` (Blender/Cycles CPU, ImageMagick with WebP, Node) to rebuild model layers and the self-contained browser file. `node making-of/splice-tray/bundle.mjs --check` checks that the existing source and assets match the compiled bundle.

`node making-of/splice-tray/test.mjs` verifies the actual film-lid coordinates and tab/drag behavior in a gallery-style layout. Set `RELIC_PLAYWRIGHT` and `CHROMIUM` for a custom Playwright install and browser binary.
