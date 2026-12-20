# Billboard Calendar

A seven-date strip mounted on a scale-model theater billboard. The red knobs move a visible week at a time; choosing a specific porcelain date plate makes it settle red. Moving between weeks does not change a previously committed date.

```html
<script src="billboard-calendar.js"></script>
<kaiju-billboard-calendar name="screening-date" week="2026-12-21" unavailable="2026-12-24"></kaiju-billboard-calendar>
```

- `el.value` is an exact ISO date (`YYYY-MM-DD`) or an empty string. An empty selection is omitted from named form data. Dates use UTC arithmetic so daylight-saving changes cannot shift a day.
- `week` seeds the Monday–Sunday view, `value` sets the reset default, and `unavailable` names comma-separated unavailable ISO dates. Disabled fieldsets are honored.
- Arrow keys move among available dates, Home/End navigate the week, Page Up/Down show the previous/next week, and Space/Enter select the focused date.
- A changed user selection emits one `input` and one `change`. The latter has `{value, previous}`. Browsing, reset, and programmatic edits do not emit user events. Reduced motion keeps the date state and focus without interpolation.

[Standalone demo](index.html) · [Making the board](../making-of/billboard-calendar/CHOREOGRAPHY.md)
