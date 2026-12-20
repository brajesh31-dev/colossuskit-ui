# Soundstage Marker: a cinema floor mark

A small reversible stage built from matte painted boards, chalk registers, faded curtain folds, a nickeled plinth and one scarlet lacquered puck. Purl, an original all-rubber stand-in, waits on a scenic box at one side. A modeled Fresnel lamp is a fixed rehearsal prop on the other side; it does not aim or respond to controls. Every prop, material, texture, lighting pass and optional sound is an original created for Brajesh Kumar’s ColossusKit UI; there are no third-party assets.

The Blender camera is orthographic and tilted toward the floor. It exports projection anchors for the same extremal chalk marks that appear in the background render. The browser interpolates within that calibrated floor region on two independent axes. The separate puck retains the same camera view direction and follows the finger or mouse without sliding the background. The projected origin under its disc remains the marked point.

- A real floor click places the mark at that position. Pull a visible puck and the same marker rises slightly.
- While held, both coordinate readouts mirror the temporary position and the form stays unchanged.
- Release sets both coordinates atomically, and the puck visibly settles. A short damped synthetic texture supplies the optional sound of the rubber edge touching the wooden floor.
- Escape or pointer cancellation restores the stored coordinates. Reduced motion removes lifting and rebound, not position changes.

## Rebuild and verify

`bash making-of/soundstage-marker/render.sh` regenerates stage and puck with Blender/Cycles CPU, writes calibrated projections, encodes WebP using ImageMagick, and generates the self-contained runtime. `node making-of/soundstage-marker/bundle.mjs --check` verifies the checked-in bundle. `node making-of/soundstage-marker/test.mjs` tests the actual art hit targets on a 760px gallery form and 320/390px emulated touch surfaces; set `RELIC_PLAYWRIGHT` and `CHROMIUM` for local installs.
