# Ticket Punch

A miniature movie-house ticket press. The scarlet grip is the button. The gray clerk is a separately lit rubber puppet modeled in Blender.

- **Gesture:** click or tap the visible grip. Its motion starts with lost travel; the cut appears only on contact. Escape before contact returns the lever without a punch.
- **Reset:** click the punched paper to feed a fresh ticket. The control does not submit a form by itself.
- **Keyboard:** Tab to the grip, then Space or Enter. Focus moves to the fresh-ticket control after a keyboard punch.
- **Reduced motion:** the state and sound preference are independent of the movement.
- **Effect sound:** short synthesized contact only. Set `silent` or `window.Kaiju.effectsMuted = true` to mute it.

```html
<script src="ticket-punch.js"></script>
<kaiju-ticket-punch name="admission" ticket="BALC C-07"></kaiju-ticket-punch>
```

`el.value` is 0 (ready) or 1 (punched). The named form value is the punched ticket string; a ready ticket is omitted. User commits fire `input` and `change`; the latter provides `detail.value` and `detail.ticket`. The `disabled` attribute and a disabled fieldset stop input. Programmatic value/reset changes are silent.

[Play the standalone demo](index.html) · [Art and timings](../making-of/ticket-punch/CHOREOGRAPHY.md)
