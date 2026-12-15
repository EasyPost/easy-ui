---
"@easypost/easy-ui-tokens": minor
"@easypost/easy-ui": minor
---

feat: bring button keyboard focus in line with the soft field focus state

- `Button`, `IconButton`, `DropdownButton`, `RadioButtonGroup`, and `ActivityTray` keyboard focus is now an offset ring: a 2px `primary.400` outline 2px clear of the button, with the fields' 3px `primary.500` glow at 8% beyond it. It was a 3px brighter-blue halo at 40%. The ring is an `outline`, so the gap stays clear on any surface and the ring still shows in forced-colors mode, which drops shadows.
- Link and text buttons no longer draw a 1px border on focus; the ring replaces it.
- New `focus-ring` Sass mixin, with an `inside` placement for spots that clip, and a new `shadow.focus_halo` token for its glow.
- `shadow.button` is unchanged, and Easy UI no longer uses it: buttons draw their focus with the `focus-ring` mixin. `shadow.input` is now the fields' 3px `primary.500` halo at 8% (it was navy at 25%), and the new `shadow.input_danger` is the red-tinted halo a focused invalid field uses.
- Buttons ease their background, border, text color, and glow over 100ms, like the fields. They don't animate under `prefers-reduced-motion`.
