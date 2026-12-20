# Patch Bay: the booth's tactile routing board

An original miniature with pitted gray cast iron, separately machined nickel sockets, charcoal wells, engraved ivory transfers, a wire-retaining channel and a little rubber booth operator called Ruff. The muted shell keeps the scarlet connectors and cord easy to see. Two transparent Blender renders share the same craft palette: the fixed case and the separate socket plug. Projection anchoring was generated from the case model and determines both native socket placement and SVG cord endpoints. The SVG draws only the simulated cord and never controls outside hardware or services.

1. **Arm:** the visible source receives a dashed scarlet ring and loose guide strip; destinations show a different dotted candidate border. Selecting another source moves that state. Existing solid cables and form data stay unchanged.
2. **Patch:** selecting a destination seats both separate plug sprites. The solid path grows from its source through a slight physical sag. The three stroke layers mimic black rubber edging, scarlet wrap and a reflected highlight. Crossing runs are rendered in deterministic source order.
3. **Settle:** selected ends compress and rebound, with an optional short locally synthesized contact. Escape cancels the armed state before any patch. Disconnect and single-level Undo are independent, labeled controls.
4. **Reduced motion:** all connector and cord states remain readable while draw and compression snap into place.

**Credits:** all art and sound was made for Brajesh Kumar’s ColossusKit UI. No reference imagery, footage, media receipts or recordings are embedded.

`bash making-of/patch-bay/render.sh` regenerates CPU Cycles PNGs and projection data, compresses the layers in ImageMagick and generates the standalone script. `node making-of/patch-bay/bundle.mjs --check` verifies the exact output. `node making-of/patch-bay/test.mjs` checks actual art hit coordinates on a 760px gallery control and 320/390 simulated touch layouts. Use `CHROMIUM` and `RELIC_PLAYWRIGHT` when appropriate.
