---
"@easypost/easy-ui": minor
"@easypost/easy-ui-tokens": minor
---

feat: consistent sizing across controls

Buttons, fields, pickers, menus, and pagination now share one size scale, so a `sm`, `md`, or `lg` control is the same height whatever the component, and its icons, text, and popup follow suit.

- **One height scale.** `sm` is 32px, `md` 40px, and `lg` 48px. `md` was 48px and field `lg` was 56px, so default controls are 8px shorter. This applies to `Button`, `IconButton`, `DropdownButton`, `TextField`, `Textarea`, `Select`, `ComboBox`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `ColorPickerInputField`, and `Pagination` (whose `sm` stays a compact 24px square).
- **Sizes fill in where they were missing.** `Button`, `IconButton`, `DatePicker`, `DateRangePicker`, `Pagination`, and `Pagination.RowsPerPage` gain `lg`. `DropdownButton` gains `size` (`sm`, `md`, `lg`; it was fixed at 48px). `Calendar` and `RangeCalendar` gain `size="sm"`, with 28px days, which `sm` date pickers open automatically.
- **Icons step with size.** Icons in buttons and fields are 16px at `sm`, 20px at `md`, and 24px at `lg` (`md` was 24px). Field text sits 8px after a leading icon at every size, and the `ColorPickerInputField` swatch steps 18/20/24px.
- **Button text matches field text.** Buttons and fields both use 13px text at `sm` and 15px at `md` and `lg`. The `button` font style is now 15px (it was 16px) and `small_button` is 13px (it was 12px), which also sets the text of `RadioButtonGroup`, `ActivityTray` actions, and `Stepper` step numbers.
- **Small text buttons get small padding.** `<Button variant="text" size="sm">` used `md`'s padding and rendered about 40px tall; it now uses the 8px `sm` padding like the other variants and is 32px.
- **Menus match their trigger.** `Menu` takes `size`, and when it's unset reads the `size` of a `Button`, `IconButton`, or `DropdownButton` in `Menu.Trigger`. Other triggers' `size` is ignored; set `size` on the `Menu` for those. Menus from `sm` controls use compact 28px rows, as `Select`, `ComboBox`, and `MultiSelect` already did. Popups from `sm` controls also sit 4px from the control instead of 8px.
- **Consistent details.** `Pagination` uses the 8px button radius at `md` and `lg`. `MultiSelect` pills fit a 40px field, and its caret matches `Select`'s. The `DropdownButton` divider is a softer tint of the text color.

Layouts that relied on 48px default controls or 24px icons will tighten; pass `size="lg"` to keep the previous 48px height.
