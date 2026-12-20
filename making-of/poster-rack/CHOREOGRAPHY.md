# Poster Rack: a miniature lobby carousel

The neutral warm-ivory lobby case has eight separately modeled pressed roller guides, resin knobs, printed ivorine title plate, a little gray rubber animal named Nib and a narrow vermilion witness stripe. The three posters are original hand-laid Blender designs using editable scene objects, modeled type and relief shapes on stock, not imported illustrations:

- **Night Ferry** has a moored vessel cut out of charcoal gray, cabin lights on still water, and a side-set two-line title.
- **The Silent Lamp** looks upward at a shaded lamp and angular gray windows through a cone of clear paper.
- **Last Orbit** uses an original cut silhouette and elliptical registration lines alongside a sparse printed diagram.

The capture camera and scale are shared by the separate lobby artwork. The fixed case and rollers never move. The browser advances whole poster cards as rectangles through the inner window, never blending or clipping two full-size frames as a comparison mode.

When a pointer holds a poster, small movements do not choose anything. Traveling far enough lets a second sheet enter at the edge. Release below the retention threshold, Escape, or cancel from vertical scrolling to return the old card. On a committed advance the sheet travels through the rollers, passes the seat by three pixels, and lands. Native knob contact and optional synthesized latch are local, independent embellishments. Reduced motion keeps direct pointer tracking, while automatic settle snaps cleanly.

## Rebuild and test

`bash making-of/poster-rack/render.sh` runs Blender/Cycles CPU on the six layers, encodes WebP using ImageMagick and bundles the runtime. `node making-of/poster-rack/bundle.mjs --check` verifies bundle reproduction against the source and local assets. `node making-of/poster-rack/test.mjs` tests the gallery-size 760px stage and 320/390px emulated touch; `CHROMIUM` and `RELIC_PLAYWRIGHT` may point to local installations.

**Credits:** original component art and interaction for Brajesh Kumar’s ColossusKit UI. The fictional poster compositions and puppet were made for this artifact. No existing movie artwork, footage or recorded audio is used.
