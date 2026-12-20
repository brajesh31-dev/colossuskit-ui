# Marquee Index

A small cinema letterboard with a genuine search field. Type a screening title, then choose one of the illuminated letter seats. A folded rubber projectionist peers in from the left.

```html
<script defer src="./marquee-index.js"></script>
<form>
  <kaiju-marquee-index name="screening"></kaiju-marquee-index>
</form>
```

| Visible screening | Committed value |
|---|---|
| Fog at Bay 7 | `fog-bay` |
| Midnight Molt | `midnight-molt` |
| The Long Shadow | `long-shadow` |

- `.value` reads or sets the committed ID. Unknown IDs clear it. The `value` attribute sets both the current value and the form reset default. Property updates are silent and don't change the reset default.
- `.query` reads the current search. Typing filters the visible titles but does not change the committed value. Matching is case-insensitive and requires every typed word; words can be entered in any order.
- `name` supplies the native `FormData` key; only the exact committed ID is submitted. An empty or disabled control is omitted. Form reset restores the attribute value and clears the search.
- Each different user selection emits one `input` and one `change`, both bubbling and composed. Each has `detail.value`, `detail.previous` and `detail.title`.
- Arrow Down or Up moves from the search field into the shown results. Enter selects a sole match; on a result use Space or Enter. Arrow keys, Home, and End move through results, and Escape takes focus back to search. Touch either the field or a visible letter seat directly. Reduced motion skips the seating transition without changing behavior.

[Standalone demo](./index.html) · [Making-of and tests](../making-of/marquee-index/CHOREOGRAPHY.md)
