# Lens Loupe · miniature optics

A warm archive board holds one fictional gray harbor still. Small hand-cut shacks and miniature weatherboard joints lead into a rubber costume face with separate eyes, collar, and crown plates. Film leader perforations, clamps, and a single scarlet calibration line sit outside the picture. The still is authored in Blender as a shallow practical miniature, not a photograph or a comparison pair.

The separate Blender layer contains a real transparent bore, machined iron/nickel rings and an angled corrugated handle. Its glass is supplied in the browser: a circular mask clips an enlargement of the same contact image, centered on exactly the sample coordinates beneath the rim. There is no autonomous animation; direct pointer motion controls the optical crop. When movement is cancelled, the previous committed point appears without a slide. All artwork is original and loaded from the bundle with no camera access, audio, or external fetches.

The stage is 900:550 above 530 px of host width and 1.20:1 on narrower surfaces.

## Rebuild and test

```sh
cd making-of/lens-loupe
blender -b -t 4 -P model.py -- assets
for n in contact loupe; do magick "assets/$n.png" -quality 83 "assets/$n.webp"; done
node bundle.mjs
CHROMIUM=/path/to/chromium node test.mjs
```

The `playwright-core` test drags the actual glass and handle at 760 px and sends Chromium touch input against the on-art targets at 390 and 320 px. It checks optical registration, transparency of the modeled bore, keyboard and zoom, pointer release and cancellation, form values, disabled behavior, clamping, and absence of automatic motion.
