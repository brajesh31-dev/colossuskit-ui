# Lens Loupe

Move a rendered iron loupe over one original miniature harbor still. The circular glass takes its pixels from that same still at the current magnification. It doesn't use a camera, external images, or a second comparison frame.

```html
<script defer src="./lens-loupe.js"></script>
<form>
  <kaiju-lens-loupe name="inspection"></kaiju-lens-loupe>
</form>
```

- Drag the glass or handle with a mouse or touch. The preview follows the pointer immediately. Release commits; Escape, a touch cancellation, or lost capture restores the last committed spot.
- **Move lens** is keyboard-focusable. Arrow keys move by 3 percentage points (Shift moves by 10); Home centers without changing zoom. Use +/− while focused, or the native **Zoom in** and **Zoom out** buttons.
- `.value` is an object `{x,y,zoom}` (default `{x:49,y:50,zoom:2}`). Assign an object or a comma-separated string; the `value` attribute accepts the string form and sets the form reset default. Coordinates are in stage percent, clamped to `x=25‥75`, `y=29‥69` and rounded to tenths. Zoom is `1.5‥3.5` in steps of 0.5.
- Changing a committed value by drag, keyboard, or zoom button emits one bubbling, composed `input` then `change` with `detail.value`, `detail.previous` and `detail.source` (`pointer`, `keyboard`, or `zoom`). External assignments, form reset, and cancelled or unchanged interactions are silent.
- The native form value under `name` is the committed string `x,y,zoom` (for example `49,50,2`). Disabled controls are excluded. The optics move with the pointer, without any automatic motion or animation.

[Standalone demo](./index.html) · [Making-of and tests](../making-of/lens-loupe/CHOREOGRAPHY.md)
