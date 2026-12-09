---
"@easypost/easy-ui": minor
---

feat: add `FocusRingScope` to draw focus rings inside clipped containers

- New `<FocusRingScope />` draws the keyboard focus rings of the Easy UI components within it inside their edges, so an app's own scrolling or `overflow: hidden` container doesn't cut them off. It adds no box to the layout. An inside ring has a white band under it, so it stays legible on a filled control. `Checkbox`, `Toggle`, and `RadioGroup` are too small to draw it inside and keep the outside ring, so they need 8px of room. Fields in the scope, such as `TextField` and `MultiSelect`, drop the soft halo outside them and keep their focus border. Nest a `placement="outside"` scope to restore the default ring for a region with room for it.
- `Modal` body content has 8px of padding top and bottom, so the focus ring of a control at the top or bottom of a scrolling body isn't clipped.
