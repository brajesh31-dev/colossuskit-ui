# Patch Bay

A miniature cinema booth routing board: three physical source sockets, three destination sockets, and a scarlet cord for each local connection. Nothing is sent to audio/video equipment or the network.

```html
<script src="./patch-bay.js"></script>
<kaiju-patch-bay name="routing"></kaiju-patch-bay>
```

1. Activate **Dialogue**, **Music** or **Effects**. The selected source is outlined and shows a loose dashed lead. No patch has been recorded yet.
2. Activate **Monitor**, **Record** or **House** to seat both ends. Escape or activating the same source again cancels selection.
3. To remove a connection, select its source, then choose **Disconnect**. **Undo** restores the previous committed map once. Keyboard users can use Tab or arrow keys to move and Space/Enter to select.

Each source and destination can have only one connection. Reassigning a source replaces its old destination; plugging into an occupied destination disconnects its old source. The whole operation commits once. Choosing an unchanged patch does not emit an event.

- `value` is an object such as `{dialogue:"monitor",music:"record"}`. Assign an object or JSON string to set/reset it; unknown mappings are discarded, and duplicated destinations keep the earliest source in the order Dialogue, Music, Effects. The default is `{}`.
- A named form field serializes compact JSON with keys ordered **dialogue**, **music**, **effects** where present. Example: `{"dialogue":"monitor","music":"record"}`.
- User connect, disconnect or undo fires one composed, bubbling `change` with `detail: {value,previous,action}`. The action is `connect`, `disconnect` or `undo`. Premature selection, no-op, cancellation, programmatic assignments and reset do not fire it.
- `disabled` and disabled fieldsets prevent editing. Optional `sound` adds a synthesized contact; `silent`, `muted` or the global Kaiju mute setting overrides it. Reduced motion bypasses the cord draw and plug settle.

[Standalone](./index.html) · [Making of](../making-of/patch-bay/CHOREOGRAPHY.md)
