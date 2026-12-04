---
"@easypost/easy-ui-tokens": minor
"@easypost/easy-ui": minor
---

feat: soften the elevation shadows. `shadow.level.*`, `shadow.overlay`, `shadow.overlay_subdued`, `shadow.modal`, and `shadow.stuck-from-*` become layered shadows (a tight contact layer plus a soft ambient one, and a faint 1px edge on floating surfaces) tinted with `primary.900` at low opacity instead of a single mid blue-gray blur. Shadow tokens can now hold multiple comma-separated layers in the SCSS map. `Popover` moves to `shadow.level.2`, which now matches `Menu`'s `shadow.overlay`. `Tooltip` and the `ColorPicker` swatch edge follow suit.
