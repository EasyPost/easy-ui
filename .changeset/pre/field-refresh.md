---
"@easypost/easy-ui": minor
---

feat: refresh the field styles shared by `TextField`, `Textarea`, `Select`, `ComboBox`, `MultiSelect`, `DatePicker`, and `DateRangePicker`

- Fields move to `shape.border_radius.lg` (8px), matching `Button` and the menu surface.
- A softer focus state: a `primary.400` border and a 3px `primary.500` halo at 8%, replacing the `neutral.500` border and the navy `shadow.input` halo. Focus on an invalid field keeps its red border and gets a red-tinted halo. The new `color.border.focus` and `box_shadow.danger` component tokens hold these.
- Hover, focus, error, and disabled changes ease in over 100ms, matching `Button` and `Link`. They don't animate under `prefers-reduced-motion`.
- Value text is `neutral.800` at rest and while focused (it was `primary.800`, then `neutral.900`), including `DatePicker` segments.
- Errors are carried by the border and label, and the value stays in the resting text color. The border moves to `negative.600`, the label to `negative.800`, and the error message to `negative.700`.
- Helper text moves from `neutral.600` to `neutral.800`.
- A field's label only spans its text, so clicking the empty space beside it no longer focuses the field.
- A focused field under the pointer keeps its focus border instead of switching to the hover border. An open `Select` keeps it too, and an open invalid `Select` stays red.
- The password visibility toggle draws the shared focus ring on keyboard focus. Its old focus style was nearly invisible.
