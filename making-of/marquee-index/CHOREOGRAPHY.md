# Marquee Index · miniature and timing

The casing is an enamel-and-gunmetal miniature on gray paper. The search and result seats are separately modeled porcelain tiles with bent metal ledges, small peens and a recessed lamp on each row. The left projection booth seats an original one-eyed rubber moth-eel, with separate gill seams, rolled fin and soft grip. The muted background is physical scenery. All models, textures and title text are original; no film material or audio.

A native search field sits on the upper tile, and real buttons occupy the three title seats. Filtering removes text and action targets from unmatched seats. The choice ID is independent of what is currently visible, so typing does not silently replace the form value. A choice that is hidden by the current search does not light a blank seat.

A deliberate new selection commits immediately. Its title moves into its rail by a few pixels while a 250 ms fade changes the physical lamp pass. Each selected render has exactly one small scarlet source and corresponding reflected spill. Programmatic and reduced-motion updates show the corresponding stable pass without the motion. No timer or external catalogue.

## Rebuild

```sh
cd making-of/marquee-index
blender -b -t 4 -P model.py -- assets
for n in idle fog-bay midnight-molt long-shadow; do magick "assets/$n.png" -quality 82 "assets/$n.webp"; done
node bundle.mjs
CHROMIUM=/path/to/chromium node test.mjs
```

The test uses `playwright-core`; it serves localhost fixtures, clicks the actual modeled seats in a 760 px gallery-style form, and separately tests touch at 390 and 320 px on the standalone page. It checks keyboard focus, filtering, exact selection/FormData, silent resets, reduced motion and a pixel sample of the real scarlet lamp pass.
