---
"@easypost/easy-ui-tokens": minor
"@easypost/easy-ui": minor
---

feat: bring button keyboard focus in line with the soft field focus state

- `shadow.button` is now an offset ring: a 2px white gap, a 2px `primary.400` ring, and the fields' 3px `primary.500` glow at 8%. It was a 3px brighter-blue halo at 40%. The ring uses the field's focus color, and the gap keeps it visible against filled buttons. This applies to `Button`, `IconButton`, `DropdownButton`, `RadioButtonGroup`, and `ActivityTray` keyboard focus.
- `shadow.input` is now the fields' 3px `primary.500` halo at 8% (it was navy at 25%), and the new `shadow.input_danger` is the red-tinted halo a focused invalid field uses.
- Buttons ease their background, border, text color, and focus ring over 100ms, like the fields. They don't animate under `prefers-reduced-motion`.
