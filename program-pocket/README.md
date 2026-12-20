# Program Pocket

Pull the scarlet tab in the miniature lobby holder to lift a paper with the current screening details. The program is an anchored, non-modal native popover. It doesn't trap focus or block the rest of the page.

```html
<script defer src="./program-pocket.js"></script>
<kaiju-program-pocket></kaiju-program-pocket>
```

- `.open` reads or sets the open state; the boolean `open` attribute can also initialize/open the program. Programmatic changes are silent. The default is closed.
- `disabled` or `.disabled` disables the pull tab and closes an open program.
- User actions emit one bubbling, composed `change` with `detail.open` and `detail.reason`: `trigger`, `close-button`, `escape`, or native `dismiss` (for example, an outside click).
- Activate **Program** by mouse, touch, Enter, or Space. Focus moves to **Close program**. The close button or Escape from the program restores focus to the pull tab; clicking an outside control leaves focus with that control. Tab can leave the program naturally.
- Reduced motion shows the stable opening without the paper lift. Requires a browser supporting the native Popover API.

[Standalone demo](./index.html) · [Model, choreography and tests](../making-of/program-pocket/CHOREOGRAPHY.md)
