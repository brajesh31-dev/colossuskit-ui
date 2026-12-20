# Poster Rack

A miniature cinema display with a gray cast housing, real roller guides and a trio of original lobby posters: *Night Ferry*, *The Silent Lamp*, and *Last Orbit*.

```html
<script src="./poster-rack.js"></script>
<kaiju-poster-rack name="poster" value="ferry"></kaiju-poster-rack>
```

| Input | Behavior |
| --- | --- |
| Swipe | Drag the visible poster left to preview the next title, or right for the previous. Release past the latch to commit. A short or mostly vertical drag returns the current poster. |
| Native knobs | Click or tap the left/right physical knobs, or focus either and press Space or Enter. |
| Keyboard | Focus the poster window for the arrow keys, Home or End. Escape cancels an active swipe. |
| Form | The optional `name` contributes the selected poster ID. Reset restores the value attribute. |

IDs are `ferry` (default), `lamp`, and `orbit`. They wrap in both directions. The `value` property reads an ID; setting it also sets the reset default. An unknown ID falls back to `ferry`. A committed selection emits one bubbling, composed `change` with `detail: {value,previous,index}` (zero-based index). Aborted gestures, no-ops, form reset, and property updates emit none.

Set `disabled` to freeze interactions. `sound` enables an original synthesized latch; `silent`, `muted` or `window.Kaiju.effectsMuted` override it. Reduced motion keeps direct gesture tracking and state, but omits automatic travel and rebound.

[Standalone](./index.html) · [Making of](../making-of/poster-rack/CHOREOGRAPHY.md)
