# Frame Compare

A miniature optical register housing two matching negative frames of a fictional cinema set. Left is the dusty nitrate plate; right is a cleaner retake. Both frames have original Blender scenery, props, lighting and a rubber moth actor named Ollie.

```html
<script src="./frame-compare.js"></script>
<kaiju-frame-compare name="nitrate" value="50"></kaiju-frame-compare>
```

| Input | Behavior |
| --- | --- |
| Pointer or touch | Drag the red carriage or scrub the visible dividing line in the viewfinder. Clicking along either surface jumps to that comparison. |
| Keyboard | Tab to the slider. Arrow keys nudge the split, Page keys step, Home shows all retake, and End shows all nitrate. |
| Escape | While dragging, restore the last committed split. Cancelled capture or releasing above/below the instrument also restores it. |
| Form | A named element submits one integer, representing the percentage of the left-hand nitrate frame. Reset restores the `value` attribute. |

The `value` property is a number from 0–100, default 50. Assigning it also sets the form-reset default. One bubbling, composed `change` fires per new user-committed position with `detail: {value, previous, plate, retake}`. Dependent percentages always total 100. Preview, cancelled or unchanged gestures, property updates and reset do not dispatch a custom change.

Use `disabled` to disable interaction, or set `sound` for an optional synthesized detent. `muted`, `silent` and the global Kaiju effects setting override audio. The seam tracks the pointer in real time in all motion settings; reduced motion removes the brief carriage settle.

[Standalone](./index.html) · [Making of](../making-of/frame-compare/CHOREOGRAPHY.md)
