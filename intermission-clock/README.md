# Intermission Clock

A hand-built lobby stopwatch. The red plunger starts, pauses, and resumes real elapsed time. The ivory Reset plate returns the sweep hand to its mark. It does not start by itself or call a service.

```html
<script src="intermission-clock.js"></script>
<kaiju-intermission-clock name="seconds" duration="45"></kaiju-intermission-clock>
```

- `duration` is the starting duration in seconds, clamped to 5–900 (45 by default). `el.value` is whole seconds remaining. `el.status` is `idle`, `running`, `paused`, or `done`.
- Named enabled controls serialize the remaining seconds. `input` reports seconds observed while running; `change` reports a deliberate start, pause, resume, or reset; `complete` fires when a running interval ends. Programmatic duration/reset changes are silent.
- The component uses a monotonic deadline rather than counting frames. Nothing submits the host form. Press the native controls with Tab, then Space or Enter. Disabled state pauses the clock.
- Reduced motion removes the needle interpolation while keeping the current time and controls. No sound assets.

[Standalone demo](index.html) · [Making the clock](../making-of/intermission-clock/CHOREOGRAPHY.md)
