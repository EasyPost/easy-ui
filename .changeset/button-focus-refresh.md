---
"@easypost/easy-ui-tokens": minor
"@easypost/easy-ui": minor
---

feat: give buttons the same soft focus state as fields

- `shadow.button` and `shadow.input` are now the same 3px `primary.500` halo at 8%. They were a brighter blue at 40% and a navy at 25%. This applies to `Button`, `IconButton`, `DropdownButton`, `RadioButtonGroup`, and `ActivityTray` keyboard focus, as well as fields.
- New `shadow.input_danger` token: the red-tinted halo a focused invalid field uses.
- Buttons ease their background, border, text color, and focus ring over 100ms, like the fields. They don't animate under `prefers-reduced-motion`.
