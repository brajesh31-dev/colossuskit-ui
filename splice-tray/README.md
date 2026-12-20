# Splice Tray

Three physical aluminum film tins, set into a small editing bench with a rubber puppet named Mote. Lift a visible lid and change the order without needing to read the miniature props.

```html
<script src="./splice-tray.js"></script>
<kaiju-splice-tray name="reels" value="a,b,c"></kaiju-splice-tray>
```

| Action | How |
| --- | --- |
| Pointer | Drag the visible tin into another well. Neighboring tins make room in preview. |
| Tap/click | Select a tin, then its destination. Select the source again to put it back. |
| Keyboard | Tab to a tin. Space or Enter lifts it; Left/Right or Home/End chooses a well; Space or Enter places it. Escape cancels. |
| Form | The provided `name` submits the committed order. Form reset restores the initial `value`. |

The `value` property is a comma-separated permutation of the IDs `a`, `b`, and `c`. Assigning it also sets the reset default; invalid input resets to `a,b,c`. One bubbling, composed `change` is emitted per new order, with `detail: {value, previous, order}`, where `order` is an array of IDs. No-op drops, cancellation, programmatic value assignments and form reset emit no such event. Setting `disabled` or disabling the surrounding fieldset freezes interactions. Add `sound` for a synthesized metal-to-rubber tap; `muted`, `silent`, or `window.Kaiju.effectsMuted` overrides it. Reduced motion removes lifting rotation and bounce.

[Standalone](./index.html) · [Making of](../making-of/splice-tray/CHOREOGRAPHY.md)
