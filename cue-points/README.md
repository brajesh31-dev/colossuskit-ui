# Cue Points

A practical iron editing bench uses a red cursor to find locations in a 30-second reference strip. Press **Mark cue** to leave a time marker; the remove key only affects the marker at the cursor. This is a real local editor, not an audio player.

```html
<script src="cue-points.js"></script>
<kaiju-cue-points name="cues" value="9,21" max="5"></kaiju-cue-points>
```

- `el.value` is ascending, deduplicated whole seconds as a CSV string; the optional form field is omitted when there are no cues. `el.playhead` is a separate position from 0–30.
- A real range control moves the playhead. Arrow keys and Home/End work; the real cue buttons below the bench jump to their markers.
- User add/remove sends one `input` and one `change` including `{value, previous, seconds, operation}`. Moving the playhead does not change stored cues. The optional `seek` event reports a native range commit.
- Escape before the key seats cancels a pending mark. In reduced motion, the mark commits immediately. Programmatic changes and form reset are silent, and disabled fieldsets stop interaction.

[Watch the standalone](index.html) · [Build and choreography](../making-of/cue-points/CHOREOGRAPHY.md)
