# Seat Map

A 12-seat film theater rendered as a practical miniature. Every visible seat has a real button. Tap the chair to select or release it; the fabric drops into its selected position and takes a red tint. Crossed chairs are unavailable. The selection is local, not a booking or an authorization.

```html
<script src="seat-map.js"></script>
<kaiju-seat-map name="seats" unavailable="A4,C1" max="4"></kaiju-seat-map>
```

- `el.value` is the comma-separated set of seats in auditorium order; an empty selection is omitted from the named form.
- The `value` attribute is the form reset default. `unavailable` declares blocked IDs. `max` sets the number of selectable chairs, defaulting to four.
- Arrow keys move between the actual seats. Space or Enter uses the chair. Escape before the end of a normal-motion seat drop holds the previous selection.
- Each accepted user action sends one `input` and one `change`; the latter contains `{value, previous, seats}`. Programmatic updates do not emit them. Reduced motion preserves the state immediately.

[Play the standalone](index.html) · [Making the auditorium](../making-of/seat-map/CHOREOGRAPHY.md)
