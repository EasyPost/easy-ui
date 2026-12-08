---
"@easypost/easy-ui": minor
---

feat: one keyboard focus ring across the library

- `Checkbox`, `RadioGroup`, `Toggle`, `Tabs`, `Link`, `Stepper`, `Calendar`, `DataGrid`, `ColorPicker`, `InlineAlert`, `MultipageSection`, `UnstyledButton`, and the `NexusLayout`, `ForgeLayout`, and `CustomerPortalLayout` navs and actions now use the same focus ring as buttons: a 2px `primary.400` outline 2px clear of the element, with a soft 8% glow. They used the browser's default outline, which differed between Chrome, Safari, and Firefox.
- Where a container clips past an element's edge, the ring is drawn inside instead: tabs, calendar days (with a white band under it, so it reads on a selected day), `DataGrid` column headers, and the `ActivityTray` scroll area.
- Scrolling regions that browsers make tab stops get the inside ring on the scroll container itself, so it isn't cut off: `CodeSnippet`, an empty or loading `DataGrid`, and the `ActivityTray` task list.
- Step buttons in `Stepper` have rounded corners, so the ring follows them.
- The `native-focus-ring` Sass mixin is deprecated in favor of `focus-ring`. Stylesheets that include it keep building, and now draw the shared ring's 2px `primary.400` outline in place of the browser's default one. Like the old mixin, it sets no offset or glow, so your own `outline-offset` still applies. Switch to `focus-ring` for the full ring.
- Fields and menu options keep their own focus states, since the field's border and the option's highlight carry focus there.
