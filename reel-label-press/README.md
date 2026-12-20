# Reel Label Press

Push the scarlet wheel on the vintage reel labeler. The printed stock comes out only after the browser confirms that it copied the displayed text.

```html
<script defer src="./reel-label-press.js"></script>
<kaiju-reel-label-press></kaiju-reel-label-press>
```

- **Copy reel label** is a real button. Use mouse, touch, Enter, or Space. Neither loading nor a script-generated click writes to the clipboard. The default text is the fictional ID `REEL 06-A`.
- Set `copy-text` or `.value` to change the displayed label silently. Removing the attribute or setting `.value = null` restores the default. Long values shorten only on screen; both the clipboard and manual selection keep the full text.
- A deliberate press snapshots the text. A successful write emits one bubbling, composed `copy-success` with `detail.value`, even if the host text changes before the write resolves. No event on denial. `.status` exposes the human-readable result; `data-state` is `pending`, `copied`, or `unavailable` during or after each attempt.
- Clipboard access usually requires HTTPS or localhost and may be restricted in embedded frames. On denial **Select label** selects the visible plain text so the user can copy it manually. This doesn't print or claim success.
- `disabled` or `.disabled` prevents new actions. This button does not submit a form or contribute to `FormData`. Reduced motion shows the confirmed printed strip without movement.

[Standalone demo](./index.html) · [Making-of and browser tests](../making-of/reel-label-press/CHOREOGRAPHY.md)
