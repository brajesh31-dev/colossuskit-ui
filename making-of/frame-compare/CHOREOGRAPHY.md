# Frame Compare: the conservator's optical register

Two film frames share one camera and a common frame registration. A graphite rubber actor, Ollie, appears on a plaster-built moon-stop stage with twin field radios, bland cue cards and arch trim. The nitrate plate is a separate Blender exposure with lower contrast light and modeled foreground optical handling marks. The clean retake independently rerenders the same carefully registered geometry with a new light rig, eye direction, slate position and no optical dust. Neither is a filtered copy of the other. The actor, scenery, printed marks, outer optical register, carriage, materials and render lighting are entirely original.

The viewer is an aged nickel plate welded to a soft rubber outer shell. A machined bronze carriage capped in vermilion is itself the native range thumb. Its scale matches the aperture, so the pointer, thumb center and visible divider all use the same percentage. The registered frames remain fixed; only their reveal edge moves. This is a one-value spatial comparison, not a media range, a playhead or an aperture mechanism.

- **Contact:** touching the carriage lifts its highlight. Clicking the film or rail jumps to a preview, then release commits one value. The thumb gently settles without jostling either plate.
- **Cancel:** Escape, pointer cancellation or release well above/below the viewer reverts to the previous committed split. A native slider is available to keyboards and assistive technology.
- **Reduced effects:** reduced motion does not affect pointer tracking or legibility but eliminates the contact settle. The optional detent is a short set of synthesized frequencies with original envelopes and no audio assets.

## Rebuild and verify

`bash making-of/frame-compare/render.sh` regenerates the four Blender frames, runs ImageMagick WebP encoding and bundles the source. `node making-of/frame-compare/bundle.mjs --check` verifies the compiled file against the existing assets. A 760px gallery form and 320/390px emulated touch cases are tested by `node making-of/frame-compare/test.mjs`. Set `CHROMIUM` and `RELIC_PLAYWRIGHT` when required.

**Credits:** ColossusKit UI, Brajesh Kumar. Ollie, the moon-stop miniature and the optical register are original assets made for this component; no footage, photos, texture libraries, logos or recorded samples were imported.
