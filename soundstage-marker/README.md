# Soundstage Marker

Place a scarlet rehearsal puck on the chalk grid of a miniature soundstage. The floor is interactive in both axes, with native number fields for precise entry.

```html
<script src="./soundstage-marker.js"></script>
<kaiju-soundstage-marker name="floor-mark" value="50,50"></kaiju-soundstage-marker>
```

- Drag the puck or tap the chalk grid. X increases from left to right; Y increases from the curtain toward the camera.
- Focus the puck with Tab and use the arrow keys. Hold Shift for steps of ten. The native **Stage X (left to right)** and **Stage Y (back to front)** number fields accept exact coordinates; Enter or blur commits edits.
- `element.value` reads a fresh `{x,y}` object. Write another object or an `"x,y"` string through the property; both axes are rounded and clamped to integer 0–100. The default is `{x:50,y:50}`, and assigning a value updates the reset default.
- The named form field submits the exact string `"x,y"` (no spaces). Exactly one composed, bubbling `change` event is dispatched after a different committed position, with `detail: {x,y}`. Preview and cancellation do not write the form value. Escape cancels active dragging; cancelled pointer capture or dropping outside the stage margin restores the committed mark. Programmatic changes and form resets are silent.
- Add `disabled` to disable, or `sound` for an optional locally synthesized contact cue. `silent`, `muted` and `window.Kaiju.effectsMuted` override sound. Reduced motion eliminates lifting and bounce while preserving touch tracking and position.

[Standalone](./index.html) · [Making of](../making-of/soundstage-marker/CHOREOGRAPHY.md)
