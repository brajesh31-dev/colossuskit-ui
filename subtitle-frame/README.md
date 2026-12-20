# Subtitle Frame

A native caption editor built into the ivory slip of a miniature dubbing booth. The dark optical frame shows the same text as it is typed. A single ready lamp lights when the editor is focused and writable.

```html
<script defer src="./subtitle-frame.js"></script>
<form>
  <kaiju-subtitle-frame name="caption" value="Hold the light.&#10;It is turning back."></kaiju-subtitle-frame>
</form>
```

- `.value` reads or writes the caption. A setter is silent and doesn't change the form reset default; the `value` attribute sets both. No value means an empty caption.
- The shareable limit is **72 UTF-16 code units**, matching the browser’s native textarea limit. Line endings are normalized to LF as in a textarea; the preview displays text literally, never as HTML, and preserves entered lines. `.count` and `.maxLength` expose the current count and limit.
- Native `FormData` uses the supplied `name` and the exact editor value, including newlines and an empty string. A disabled field is omitted. A readonly field is included. Form reset and restoration are silent.
- The component emits bubbling, composed `input` while typing and `change` when a changed edit is committed on leaving the field. Both carry `detail.value`, `detail.previous`, `detail.count` and `detail.limit`.
- Click or touch the slip, Tab to it, or call `.focus()`. The focus outline is visible, Enter starts a new line, and reduced motion shows the ready lamp without a transition. Nothing is sent anywhere.

[Standalone demo](./index.html) · [Model and tests](../making-of/subtitle-frame/CHOREOGRAPHY.md)
