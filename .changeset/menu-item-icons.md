---
"@easypost/easy-ui": minor
---

feat(Menu): support icons and destructive actions in menu items

- `Menu.Item` takes `iconAtStart`, shown before the label. Once any item in a menu has an icon, items without one indent so every label lines up.
- `Menu.Item` takes `variant="danger"` for destructive actions, such as deleting something: a red label and icon on a faint red highlight.
- To go with them, the surface shared by `Menu`, `Select`, `ComboBox`, `MultiSelect`, and `Popover` gets a crisper 1px edge, and menu items sit inset from it with rounded, stronger highlights. Item text keeps its 12px inset, still lined up with the trigger's text.
- Those surfaces, and `DatePicker`'s calendar, now open and close with a subtle transition: a 150ms fade as they ease a few pixels out from the trigger, and a 100ms fade back out. With reduced motion, only the fade remains.
- A menu that sizes itself is now at least 160px wide, so one opened from a short button or an icon button has room around its items. Explicit `width`s are unaffected, and `Select`'s listbox still matches its field's width.
