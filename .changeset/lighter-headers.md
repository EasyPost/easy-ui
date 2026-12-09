---
"@easypost/easy-ui": minor
---

feat(DataGrid, Calendar): lighten the default DataGrid and Calendar headers

- The default `DataGrid` header (`headerVariant="primary"`) is now a light `primary.050` tint with `primary.800` text and a `neutral.200` line under it, replacing the `primary.700` navy fill. Sorted columns show a `primary.800` arrow, and unsorted arrows are `neutral.400`. For a dark header, use `headerVariant="emphasized"` (`primary.900` with white text). The header's shadow while stuck now matches the other sticky edges.
- New `--ezui-c-data-grid-header-border-color` token sets the line under the header.
- The `Calendar`, `RangeCalendar`, `DatePicker`, and `DateRangePicker` header is now a light `primary.050` tint behind the month and the weekdays, replacing the navy bars. The month and the previous and next buttons are `primary.800`, and the weekday letters are `neutral.600`.
- New `--ezui-c-calendar-weekdays-color-text` token sets the weekday letters' color. The month and weekday text now follow `--ezui-c-calendar-header-color-text` and `--ezui-c-calendar-weekdays-color-text` instead of being fixed to white.
- `DataGrid` lines are a step softer: the frame, footer, and header line move from `neutral.200` to `neutral.100`, and the lines between rows from `neutral.100` to `neutral.100` thinned 60% toward white.
- `DataGrid` row backgrounds fade over `motion.duration.fast` (100ms) on hover, focus, and selection, with no fade under reduced motion.
- `DataGrid` sticky-edge shadows are softer, at about 60% of their previous strength. The header and frozen-column bands drop from 25% to 15% (40% on `emphasized`, from 65%). The footer moves off `shadow.stuck-from-bottom` to a new `--ezui-c-data-grid-footer-shadow` token, that shadow's two layers at 2.5% and 5% navy instead of 4% and 8%.
