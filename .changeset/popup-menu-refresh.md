---
"@easypost/easy-ui": minor
---

feat: refresh the menu surface shared by `Menu`, `Select`, `ComboBox`, `MultiSelect`, and `Popover`

- Menus now size to the control that opens them: 36px rows with `body1` text by default, and 28px rows with `label2` text under a `size="sm"` `Select`, `ComboBox`, or `MultiSelect`. Option descriptions step down with them, to `label2` and `caption2`.
- The surface has no border. Its shadow sets it apart from the page, and its corners move to `shape.border_radius.lg`. This includes `Popover`.
- Item text is inset 12px, to line up with the field's text, and the list has 4px of padding top and bottom.
- Items use `primary.900` text and a `neutral.025` hover. Disabled items are no longer italic, and disabled `MultiSelect` options are dimmed the same way as the others instead of faded to 50% opacity.
- Section titles are smaller and quieter than the items: 13px semibold `neutral.600`.
- Separators are a 1px `neutral.100` line with 8px above and below.
- The `DatePicker` calendar moves from `shadow.modal` to `shadow.overlay`, the same as the other anchored surfaces.
