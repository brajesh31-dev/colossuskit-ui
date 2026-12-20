# Subtitle Frame · miniature and timing

A booth sound operator wears a bent headphone hoop and leans beside a wide perforated optical gate. The large gate includes a charcoal groundglass layer, twin strips of metal perforations, a nickel lip, and separate screws. The lower face carries an old ivory write-in slip, faint ruling, and stem hardware. The actor consists of original modeled latex folds, eyes, soft tufts, and headset parts. The patch cord and the tiny gooseneck microphone tie the left side to the same workbench. No film frames, third-party files, or sound.

The focus state is the only scarlet cue. A second camera-registered Blender pass lights the bench apron from the inset lamp. The live textarea and caption are separate HTML surfaces aligned with the two physical seats: they are never baked into artwork. The bright groundglass text is ordinary escaped text with newline and whitespace preservation. On focus the ready lamp comes up in 145 ms; with reduced motion it changes instantly. Typing, counting, preview updates, and form participation don't depend on that light.

The art stage is 900:550 at container widths over 530 px and 1.18:1 at narrow widths. The live editor sits near 61% from the left and 77% from the top of the stage.

## Rebuild

```sh
cd making-of/subtitle-frame
blender -b -t 4 -P model.py -- assets
for n in rest focused; do magick "assets/$n.png" -quality 82 "assets/$n.webp"; done
node bundle.mjs
CHROMIUM=/path/to/chromium node test.mjs
```

The `playwright-core` test uses a 760 px desktop form fixture and directly taps the editor in real 390/320 px touch contexts. It also checks multiline input, exact `FormData`, keyboard/focus, silent programmatic state and reset, disabled/readonly states, no markup injection, reduced motion, and rendered lamp pixel differences.
