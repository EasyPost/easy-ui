# @easypost/easy-ui

## 1.0.0-alpha.166

### Patch Changes

- 1d9fb05: fix(Tabs): show the line under TabNav and TabPanels again

  Since alpha.164, the tab list's white background covered the line under the tabs, so it only showed under a scrolled bar's faded edges. The background now stops inside the list's see-through border, so the line shows across the whole bar.

## 1.0.0-alpha.165

### Minor Changes

- d1a3285: feat(MultiSelect): build on React Aria's multi-select `ComboBox`

  - Selecting an option keeps the dropdown open, so several can be picked in a row. Selected options show a check, and selecting one again removes it.
  - **Drop `disabledKeys={selectedItems.map((item) => item.key)}`**, which the docs used to recommend. Selected options no longer need it, and keeping it now stops users deselecting from the list. Use `disabledKeys` only for options that can't be selected.
  - The dropdown matches `ComboBox` and `Select`: the same surface, sizing, and options. `MultiSelect.Option` styles and truncates text passed as `children`, and gains `description` and `iconAtStart`. Other content, such as an icon beside `MultiSelect.OptionText`, renders as it did.
  - **Type break:** `MultiSelect.Option`'s props now match `ComboBox.Option`'s: `id`, `aria-label`, `children`, `description`, `iconAtStart`, `textValue`, and `isDisabled`. The rest of React Aria's `ListBoxItemProps`, such as `onAction`, `href`, `value`, and `className`, are no longer accepted.
  - The input is described by the selected pills, and the dropdown button is labeled by React Aria.

### Patch Changes

- 43af68b: fix(DataGrid): the row actions column with a `custom` action covers the grid's last pixel, so columns scrolling under it no longer show through along the right edge
- ae3c598: fix(Modal): keep a closing modal as it closed, and give a reopened one fresh content

  A modal closed and opened again within its exit animation stayed mounted, so its content kept the state it set up during the last opening (a form could reopen holding the item just saved). `Modal.Trigger` and `ModalContainer` now remount the modal's content on each opening, while the surface animates straight back open.

  A closing `Modal.Trigger` modal also now shows what it showed when it closed, as `ModalContainer`'s already did, so what the parent changes on close (clearing the item being edited, or a pending flag turning false) no longer shows in the modal as it animates out. Content that reads changing state through its own hooks or context still re-renders as it closes.

## 1.0.0-alpha.164

### Minor Changes

- e19aa82: feat: add `AppShell` and `Sidebar`, one composable layout for every EasyPost app

  - New `<Sidebar />` is a sidebar of navigation built from parts: a header, scrolling content, and a footer; sections with optional titles; items with an icon or image, a badge, and `aria-current="page"`; groups that fold to any depth; and a trigger. `<Sidebar.Provider />` holds its state, controlled or not: docked at full width, docked on a rail of icons with tooltips (or hidden away, with `collapsible="hidden"`, or never collapsed, with `collapsible="none"`), or, below the breakpoint it docks from (`lg` by default), open over the page with focus held inside. It can move between views, as from an account's nav into a product's and back, and scroll an item into view by its id. `isCollapsed`, `defaultCollapsed`, and `onCollapsedChange` hold whether it's collapsed, and `useStoredSidebarCollapsed()` remembers it.
  - New `<AppShell />` is the layout around a page: a sidebar slot that takes a `Sidebar` or any element, a top bar with start, center, and end regions that holds still as the page scrolls, and the page as `main`, with a skip link. `useAppShellTopBar()` and `useIsUnderTopBar()` let an app's own page header move its title and actions into the top bar once they scroll under it. A focused flow is the shell without a sidebar, and `<AppShell.Backdrop />` holds art behind the page. The top bar's height, background, and border, and the page's background, are tokens, and the top bar's height and the gutter are public as `--ezui-app-shell-top-bar-height` and `--ezui-app-shell-gutter`.
  - Every part is exported and optional, and custom parts read the same state through `useSidebar()`, `useSidebarViews()`, `useSidebarGroup()`, and `useAppShell()`. Items, groups, and triggers render through an element of the app's own with `render`.
  - `NexusLayout`, `ForgeLayout`, `ProductLayout`, `CustomerPortalLayout`, `FocusedProductLayout`, and `SearchNav` are deprecated in favor of `AppShell`, and `VerticalNav` and `ExpandableVerticalNav` in favor of `Sidebar`. They'll be removed in a major release once apps have moved. `AppShell` leaves what shows at each screen size to the app, so `SearchNav`'s folding of its links and search into menus and buttons on small screens, `ProductLayout`'s small-screen header and sidebar swaps (the sidebar's is now `Sidebar.Provider`'s, from `dockAt`), and `FocusedProductLayout`'s separate small-screen header are the app's to build in the top bar's regions and its own page header. The docs' "What doesn't carry over" covers each.

### Patch Changes

- e19aa82: fix(Tabs): the line under TabNav and TabPanels is a black tint, so it reads on gray pages as on white
- Updated dependencies [e19aa82]
  - @easypost/easy-ui-icons@1.0.0-alpha.64

## 1.0.0-alpha.163

### Minor Changes

- dbe6db7: feat: consistent sizing across controls

  Buttons, fields, pickers, menus, and pagination now share one size scale, so a `sm`, `md`, or `lg` control is the same height whatever the component, and its icons, text, and popup follow suit.

  - **One height scale.** `sm` is 32px, `md` 40px, and `lg` 48px. `md` was 48px and field `lg` was 56px, so default controls are 8px shorter. This applies to `Button`, `IconButton`, `DropdownButton`, `TextField`, `Textarea`, `Select`, `ComboBox`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `ColorPickerInputField`, and `Pagination` (whose `sm` stays a compact 24px square).
  - **Sizes fill in where they were missing.** `Button`, `IconButton`, `DatePicker`, `DateRangePicker`, `Pagination`, and `Pagination.RowsPerPage` gain `lg`. `DropdownButton` gains `size` (`sm`, `md`, `lg`; it was fixed at 48px). `Calendar` and `RangeCalendar` gain `size="sm"`, with 28px days, which `sm` date pickers open automatically.
  - **Icons step with size.** Icons in buttons and fields are 16px at `sm`, 20px at `md`, and 24px at `lg` (`md` was 24px). Field text sits 8px after a leading icon at every size, and the `ColorPickerInputField` swatch steps 18/20/24px.
  - **Button text matches field text.** Buttons and fields both use 13px text at `sm` and 15px at `md` and `lg`. The `button` font style is now 15px (it was 16px) and `small_button` is 13px (it was 12px), which also sets the text of `RadioButtonGroup`, `ActivityTray` actions, and `Stepper` step numbers.
  - **Small text buttons get small padding.** `<Button variant="text" size="sm">` used `md`'s padding and rendered about 40px tall; it now uses the 8px `sm` padding like the other variants and is 32px.
  - **Menus match their trigger.** `Menu` takes `size`, and when it's unset reads the `size` of a `Button`, `IconButton`, or `DropdownButton` in `Menu.Trigger`. Other triggers' `size` is ignored; set `size` on the `Menu` for those. Menus from `sm` controls use compact 28px rows, as `Select`, `ComboBox`, and `MultiSelect` already did. Popups from `sm` controls also sit 4px from the control instead of 8px.
  - **Consistent details.** `Pagination` uses the 8px button radius at `md` and `lg`. `MultiSelect` pills fit a 40px field, and its caret matches `Select`'s. The `DropdownButton` divider is a softer tint of the text color.

  Layouts that relied on 48px default controls or 24px icons will tighten; pass `size="lg"` to keep the previous 48px height.

- 891b4c7: feat(DropdownButton): drop the divider ahead of the arrow, so it no longer reads as a split button
- 1b55ee5: feat: `KebabButton` shows three horizontal dots and is now a ghost `IconButton` in the `support` color, matching Easy UI's dismiss buttons, with a `size` (`xs` | `sm` | `md` | `lg`, default `xs`). It hovers, presses, and focuses like any other ghost `IconButton`, so its own gray hover boxes, the navy box while its menu is open, and the gray box behind it in a hovered `DataGrid` row are gone. The box stays 24px by default; the dots are drawn on a 16px grid at 2.5px so they stay legible without outweighing the thin icons beside them. `Toolbar.Menu` uses the same dots for its default icon, in place of `MoreVert`.
- 9e94766: feat(Menu): mark the chosen item with a check in single selection. `Pagination.RowsPerPage`, which uses single selection, now shows the check on the current page size.
- 12ea44e: feat(MultiSelect): add `pillOverflow="collapse"`, which keeps the field to one line with a "+N" pill for the pills that don't fit, and opens it out over the content below while it has focus
- ad39dba: feat(SplitButton): add a SplitButton, a main action joined to a menu of related ones
- 12ea44e: feat: add `Toolbar`, which groups the filters, search, and actions above a data grid into cards of flush controls with shared dividers

  - Easy UI fields drop their own border, corners, and focus halo inside a toolbar, so they compose without extra props. A field's focus and hover borders stay inside its own segment.
  - `Toolbar.Button` is a quiet button sized to the toolbar, and `Toolbar.Menu` is an icon button that opens a menu of extra actions.
  - `Toolbar.Group` splits a toolbar into cards on one row, which wrap whole when the row runs out of room. `isExpanded` takes the remaining width, and `isExpandedWhenAlone` fills a line the group has to itself. A group of groups has no card of its own; its cards and slots wrap together.
  - `Toolbar.Item` sizes a control, `Toolbar.Row` keeps controls together on one row when their card stacks, and `Toolbar.Slot` puts any other content, such as a result count, into the layout.
  - `orientation` on `Toolbar` and `Toolbar.Group` sets whether a card is a row or a stack at each breakpoint. Without it, a card with a field stacks below `md`. `width` on `Item`, `Group`, `Row`, and `Slot` takes any CSS length, or one per breakpoint.
  - A card wider than its container scrolls sideways, with its scrollbar hidden and its edges faded while there's more past them.
  - Left and Right arrows move between controls, leaving a text field only when the caret is at its start or end. Each control is also its own Tab stop.

### Patch Changes

- 12ea44e: fix(InputField): end a placeholder too long for its field in an ellipsis, rather than cutting it off mid-letter
- 12ea44e: fix(MultiSelect): darken the border on hover, matching `Select`
- Updated dependencies [dbe6db7]
- Updated dependencies [1b55ee5]
  - @easypost/easy-ui-tokens@1.0.0-alpha.23
  - @easypost/easy-ui-icons@1.0.0-alpha.63

## 1.0.0-alpha.162

### Minor Changes

- bd22741: feat(Tabs): Primer-style sizing, neutral labels, and a masked scroll fade

  - Tabs are 32px tall with 6px of side padding and 12px between them, so labels stay 24px apart. The bar is 46px, with 8px above the tabs and 6px down to the underline. By default labels still sit 16px from the edge.
  - Labels are `neutral.800` and medium weight at rest. Hovered and selected labels are `neutral.900`, and the selected label is semibold. A hidden semibold copy reserves each text label's width, so selecting a tab doesn't shift its neighbors.
  - Only hovered tabs get a fill. The selected tab no longer has one, so the underline carries the selection.
  - Tabs fade out under a mask at an edge with more tabs scrolled past it. The bar's border stays continuous, and the scroll chevrons have no backdrop. This replaces the edge shadow and removes the `edge-shadow-left`, `edge-shadow-right`, and `edge-shadow-opacity` component tokens.
  - `paddingX` measures to the hover fills, which now extend 6px past their labels.
  - `TabNav` and `TabPanels.Tabs` take `paddingTop`, which takes precedence over `paddingY` and `padding`, as in `Box`.

## 1.0.0-alpha.161

### Minor Changes

- b15aa5f: feat: bring button keyboard focus in line with the soft field focus state

  - `Button`, `IconButton`, `DropdownButton`, `RadioButtonGroup`, and `ActivityTray` keyboard focus is now an offset ring: a 2px `primary.400` outline 2px clear of the button, with the fields' 3px `primary.500` glow at 8% beyond it. It was a 3px brighter-blue halo at 40%. The ring is an `outline`, so the gap stays clear on any surface and the ring still shows in forced-colors mode, which drops shadows.
  - Link and text buttons no longer draw a 1px border on focus; the ring replaces it.
  - New `focus-ring` Sass mixin, with an `inside` placement for spots that clip, and a new `shadow.focus_halo` token for its glow.
  - `shadow.button` is unchanged, and Easy UI no longer uses it: buttons draw their focus with the `focus-ring` mixin. `shadow.input` is now the fields' 3px `primary.500` halo at 8% (it was navy at 25%), and the new `shadow.input_danger` is the red-tinted halo a focused invalid field uses.
  - Buttons ease their background, border, text color, and glow over 100ms, like the fields. They don't animate under `prefers-reduced-motion`.

- 1be6f50: feat(Calendar): refresh `Calendar` and `RangeCalendar` with 40px days at every width, the month at the start of the navy header and ‹ › buttons at its end, a marker for today, and a range band that breaks at week and month edges. The month slides in when the calendar pages, and hover and press colors fade. Add `visibleMonths` to show months side by side. `DateRangePicker` shows two months on wider screens and takes `presets` for common ranges, which select their range and keep the calendar open.
- b15aa5f: feat: refresh the field styles shared by `TextField`, `Textarea`, `Select`, `ComboBox`, `MultiSelect`, `DatePicker`, and `DateRangePicker`

  - Fields move to `shape.border_radius.lg` (8px), matching `Button` and the menu surface.
  - A softer focus state: a `primary.400` border and a 3px `primary.500` halo at 8%, replacing the `neutral.500` border and the navy `shadow.input` halo. Focus on an invalid field keeps its red border and gets a red-tinted halo. The new `color.border.focus` and `box_shadow.danger` component tokens hold these.
  - Hover, focus, error, and disabled changes ease in over 100ms, matching `Button` and `Link`. They don't animate under `prefers-reduced-motion`.
  - Value text is `neutral.800` at rest and while focused (it was `primary.800`, then `neutral.900`), including `DatePicker` segments.
  - Errors are carried by the border and label, and the value stays in the resting text color. The border moves to `negative.600`, the label to `negative.800`, and the error message to `negative.700`.
  - Helper text moves from `neutral.600` to `neutral.800`.
  - A field's label only spans its text, so clicking the empty space beside it no longer focuses the field.
  - A focused field under the pointer keeps its focus border instead of switching to the hover border. An open `Select` keeps it too, and an open invalid `Select` stays red.
  - The password visibility toggle draws the shared focus ring on keyboard focus. Its old focus style was nearly invisible.

- 4c193d1: feat: add `FocusRingScope` to draw focus rings inside clipped containers

  - New `<FocusRingScope />` draws the keyboard focus rings of the Easy UI components within it inside their edges, so an app's own scrolling or `overflow: hidden` container doesn't cut them off. It adds no box to the layout. An inside ring has a white band under it, so it stays legible on a filled control. `Checkbox`, `Toggle`, and `RadioGroup` are too small to draw it inside and keep the outside ring, so they need 8px of room. Fields in the scope, such as `TextField` and `MultiSelect`, drop the soft halo outside them and keep their focus border. Nest a `placement="outside"` scope to restore the default ring for a region with room for it.
  - `Modal` body content has 8px of padding top and bottom, so the focus ring of a control at the top or bottom of a scrolling body isn't clipped.

- 79c32b5: feat(Menu): support icons and destructive actions in menu items

  - `Menu.Item` takes `iconAtStart`, shown before the label. Once any item in a menu has an icon, items without one indent so every label lines up.
  - `Menu.Item` takes `variant="danger"` for destructive actions, such as deleting something: a red label and icon on a faint red highlight.
  - To go with them, the surface shared by `Menu`, `Select`, `ComboBox`, `MultiSelect`, and `Popover` gets a crisper 1px edge, and menu items sit inset from it with rounded, stronger highlights. Item text keeps its 12px inset, still lined up with the trigger's text.
  - Those surfaces, and `DatePicker`'s calendar, now open and close with a subtle transition: a 150ms fade as they ease a few pixels out from the trigger, and a 100ms fade back out. With reduced motion, only the fade remains.
  - A menu that sizes itself is now at least 160px wide, so one opened from a short button or an icon button has room around its items. Explicit `width`s are unaffected, and `Select`'s listbox still matches its field's width.

- 4e3cf64: feat(Modal): round the modal's corners to `xl` (16px), a step above the buttons and fields inside it. Add a `role` prop so urgent confirmations can use `alertdialog`.
- 4e3cf64: feat(Modal): animate opening and closing. On open, the backdrop fades in and the modal slides up just behind it. On close, the modal slides down first and the backdrop fades out behind it. The modal stays mounted until its exit animation finishes (via react-aria's `useExitAnimation`). With reduced motion, the modal fades without sliding.
- 79c32b5: feat: add a `shadow.popup` token, the overlay shadow with a crisp 1px edge, for surfaces anchored to a control. `<Box />` takes it as `boxShadow="popup"`. Also add `motion.duration.fast` (100ms), `motion.duration.medium` (150ms), `motion.easing.enter`, and `motion.easing.exit`
- 4c193d1: feat: one keyboard focus ring across the library

  - `Checkbox`, `RadioGroup`, `Toggle`, `Tabs`, `Link`, `Stepper`, `Calendar` (days and navigation), `DateRangePicker` presets, `DataGrid`, `ColorPicker`, `InlineAlert`, `MultipageSection`, `UnstyledButton`, and the `NexusLayout`, `ForgeLayout`, and `CustomerPortalLayout` navs and actions now use the same focus ring as buttons: a 2px `primary.400` outline 2px clear of the element, with a soft 8% glow. They used the browser's default outline, which differed between Chrome, Safari, and Firefox.
  - Where a container clips past an element's edge, the ring is drawn inside instead: tabs, `DataGrid` column headers, and the `ActivityTray` scroll area.
  - Scrolling regions that browsers make tab stops get the inside ring on the scroll container itself, so it isn't cut off: `CodeSnippet`, an empty or loading `DataGrid`, and the `ActivityTray` task list.
  - Step buttons in `Stepper` have rounded corners, so the ring follows them.
  - The `native-focus-ring` Sass mixin is deprecated in favor of `focus-ring`. Stylesheets that include it keep building, and now draw the shared ring's 2px `primary.400` outline in place of the browser's default one. Like the old mixin, it sets no offset or glow, so your own `outline-offset` still applies. Switch to `focus-ring` for the full ring.
  - Fields and menu options keep their own focus states, since the field's border and the option's highlight carry focus there.

- 0ea6ce6: feat(Stepper): align the stepper to the updated design spec and list semantics

  - Steps are 32px tall with 4px × 8px padding and `subtitle2` (13px medium) labels. Indicators are 24px in both orientations.
  - Steps are numbered. The current step is a filled `primary.500` circle with a white number, upcoming steps are an outlined `neutral.600` circle with the number inside, and completed steps switch to an outlined check in `primary.900`. Numbers are decorative; the ordered list conveys position to assistive technology.
  - Upcoming steps move from `neutral.500` to `neutral.600`, so their labels and numbers meet WCAG AA contrast on white (neutral.500 was 3.66:1).
  - Connectors are 1px lines in both orientations, replacing the horizontal chevron. Horizontal lines are 16px long. Vertical lines are 24px, centered under the indicator, with no gaps between steps. Upcoming connectors are a subdued `neutral.200` (`neutral.400` on `inverse`). The line after a completed step is `primary.300` (white on `inverse`) to show progress.
  - New `variant="simple"` shows the numbered indicators only. Labels stay available as each step's accessible name.
  - New `accessibilityLabel` (default "Progress") labels the stepper.
  - New `completedLabel` (default "completed") sets the visually hidden text announced after a completed step's label. Override it to localize.
  - Steppers render as an `<ol role="list">` of `<li>` steps. The explicit role keeps list semantics in WebKit, which drops them from unstyled lists. The active step has `aria-current="step"`, and separators are hidden from assistive technology.
  - Horizontal labels on small screens are now visually hidden instead of `display: none`, so those steps keep an accessible name.

  **Breaking:** these DOM changes can break consumer tests and styles.

  - The root is an `<ol>` instead of `HorizontalStack`/`VerticalStack`, so selectors or tests targeting those stack classes no longer match.
  - Unreachable steps (not active, complete, or accessible) render as plain text instead of `<button disabled>`. Queries for `role="button"` on them and `toBeDisabled()` assertions fail. DOM props like `id` and `aria-*` are still applied.
  - Completed steps' accessible names gain ", completed" (or your `completedLabel`), so exact-name queries like `getByRole("button", { name: "Addresses" })` stop matching. Use a regex or include the suffix.
  - A step that isn't complete includes its number in its `textContent`, so `toHaveTextContent("Addresses")` with an exact match, or Cypress `have.text`, fails. Match on the label element or use a partial match.

- 3bc8ddd: feat: refine `TabNav` and `TabPanels` tabs, and add icon and padding props

  - The tab bar is tighter: 39px tall instead of 41px, and labels sit 24px apart instead of 32px. The labels' horizontal inset is unchanged.
  - The selected underline is 2px instead of 1px, so it's easier to see, and spans the tab's fill, 4px past the label on each side. It slides with a firmer ease-out curve. When selecting a tab scrolls the bar, the scroll now moves in step with the underline instead of jumping, so the underline follows one smooth path. Neither animates when reduced motion is requested.
  - Hovered and selected tabs show a subtle rounded fill, a 5% tint of `neutral.800` on hover and a 3% tint of the selected color when selected, light enough that the underline carries the selection, framing the label with 4px on each side. The color and fill ease over 100ms, and don't animate when reduced motion is requested.
  - The focus ring is drawn inside the tab, matching the fill, so the scrolling tab bar can't clip it.
  - Disabled tabs use `neutral.300` text, matching `Menu`, instead of 50% opacity.
  - When tabs overflow, the faded edges become buttons that scroll the bar for pointer users. They're hidden from assistive technology and the keyboard, since focused and selected tabs already scroll themselves into view.
  - New `icon` prop on `TabNav.Item` and on `TabPanels.Item` within `TabPanels.Tabs`. It shows a 20px icon before the label in the tab's text color, 8px apart as in `Button`, and the fill and underline span both.
  - New `padding`, `paddingX`, and `paddingY` props on `TabNav` and `TabPanels.Tabs` override the tab bar's built-in padding, for tabs inside cards or containers with different padding. They accept a space token or a responsive object. The horizontal padding is measured to the first and last tabs' fills, so `paddingX="0"` puts the fills and underlines flush with the edge, with the labels 4px in.

### Patch Changes

- 4c193d1: feat: ease the highlight of `Menu`, `Select`, `ComboBox`, and `MultiSelect` options

  The option highlight fades in and out over 100ms as the pointer or arrow keys move between options, instead of snapping, matching fields and buttons. It doesn't animate under `prefers-reduced-motion`.

- 4e3cf64: feat(Modal): render `Modal.CloseButton` (and the title header's close button) as an `xs` ghost `IconButton` in the `support` color, so it gets the shared hover, press, and focus styles.
- Updated dependencies [b15aa5f]
- Updated dependencies [79c32b5]
  - @easypost/easy-ui-tokens@1.0.0-alpha.22

## 1.0.0-alpha.160

### Minor Changes

- 86c8cbb: feat(Badge): align badges to the updated design spec

  - Badge text now uses the `subtitle2` type style (13px)
  - Icon badges render a 16px icon with 8px horizontal padding
  - Light-tone text uses each variant's own 900 shade, and the warning light tone uses `warning.100`
  - New `emphasis` prop (`subtle` | `default` | `strong`) covering the spec's light, solid and dark badge tones. `default` keeps today's look. `subtle` uses the variant's light tone, one shade darker on the primary segment when paired with an icon or secondary label. `strong` uses the variant's darkest tone, one shade lighter on the primary segment of two-segment badges

- 64520eb: feat(DataGrid): add a `custom` row action, which renders your own content such as a "Buy Label" button beside the kebab in the frozen row actions column, and `renderRowActionsHeader`, which renders content such as a "customize columns" icon button into that column's header.
- 64520eb: feat(DataGrid): add `scrollMode="page"`, which lets the data grid scroll with its nearest scrolling ancestor while its column headers and footer stay in view, and `stickyTop` to stick the headers beneath an app's top bar or toolbar. `Card` now clips with `overflow: clip` rather than `hidden`, which looks the same but lets sticky content inside it stick.
- f35f7c7: feat: refresh the menu surface shared by `Menu`, `Select`, `ComboBox`, `MultiSelect`, and `Popover`

  - Menus now size to the control that opens them: 36px rows with `body1` text by default, and 28px rows with `label2` text under a `size="sm"` `Select`, `ComboBox`, or `MultiSelect`. Option descriptions step down with them, to `label2` and `caption2`.
  - The surface has no border. Its shadow sets it apart from the page, and its corners move to `shape.border_radius.lg`. This includes `Popover`.
  - Item text is inset 12px, to line up with the field's text, and the list has 4px of padding top and bottom.
  - Items use `primary.900` text and a `neutral.025` hover. Disabled items are no longer italic, and disabled `MultiSelect` options are dimmed the same way as the others instead of faded to 50% opacity.
  - Section titles are smaller and quieter than the items: 13px semibold `neutral.600`.
  - Separators are a 1px `neutral.100` line with 8px above and below.
  - The `DatePicker` calendar moves from `shadow.modal` to `shadow.overlay`, the same as the other anchored surfaces.

- d546d28: feat: soften the elevation shadows. `shadow.level.*`, `shadow.overlay`, `shadow.overlay_subdued`, `shadow.modal`, and `shadow.stuck-from-*` become layered shadows (a tight contact layer plus a soft ambient one, and a faint 1px edge on floating surfaces) tinted with `primary.900` at low opacity instead of a single mid blue-gray blur. Shadow tokens can now hold multiple comma-separated layers in the SCSS map. `Popover` moves to `shadow.level.2`, which now matches `Menu`'s `shadow.overlay`. `Tooltip` and the `ColorPicker` swatch edge follow suit.

### Patch Changes

- f35f7c7: fix(Menu): drop the browser's default focus ring around `Menu` and `Select` lists opened by pointer. OverlayScrollbars passes the list's focus on to its scroll viewport, which the browser then outlined in blue; the focused item's highlight remains the indicator.
- Updated dependencies [d546d28]
  - @easypost/easy-ui-tokens@1.0.0-alpha.21

## 1.0.0-alpha.159

### Minor Changes

- c1a2e45: feat: put the type scale on a 4px vertical rhythm. Adds 20px and 28px line heights and `label1` (15/20) and `label2` (13/16) styles for short UI text. `subtitle1` moves to a 20px line, `body2` to 20px and `heading4` to 28px, and the captions to regular weight. Field, checkbox, radio and toggle labels use the label styles, so wrapped labels sit tighter while single-line labels keep their height. Small inputs, option descriptions, nav items and pagination use `label2` to keep their size. `InlineAlert` drops its temporary line-height and weight overrides

### Patch Changes

- Updated dependencies [c1a2e45]
  - @easypost/easy-ui-tokens@1.0.0-alpha.20

## 1.0.0-alpha.158

### Minor Changes

- 099571f: feat: add `InlineAlert`, an in-page status message with `info`, `success`, `warning`, and `error` statuses; `sm`, `md`, and `lg` sizes; independent padding; `border` and `subtleFill` styles; `InlineAlert.Title` (visually hideable), `InlineAlert.Description`, and link-style `InlineAlert.PrimaryAction` and `InlineAlert.SecondaryAction`; an optional dismiss button; and `autoFocus`.

## 1.0.0-alpha.157

### Minor Changes

- 1e789e0: feat: refresh `Button`, `IconButton` and `DropdownButton` visuals to the updated design spec: 8px corner radius, 16px button text, lighter pressed states, white text on success and warning, gray neutral, softer inverse, and darker disabled grays
- 8f8efcb: feat: refresh `Checkbox`, `RadioGroup` and `Toggle` to the updated design spec. Adds a 24px `size="lg"` to `RadioGroup` and `Toggle` (matching `Checkbox`), a `variant="success"` to `Checkbox`, 4px corners on large checkboxes, darker hover states, and a darker off track on `Toggle`. Large labels now use regular-weight `body1` text, and disabled selected controls share `neutral.300`. `Toggle` now aligns its switch to the first line of a wrapping label, like `Checkbox` and `RadioGroup`
- 4406df2: feat(IconButton): add an `xs` size (24px square, 16px icon) for compact controls like dismiss buttons, and give the ghost variant translucent hover and press backgrounds so its states show on any surface
- 41fdd37: feat: add `Link` for inline and standalone text links, with `primary` and `secondary` variants, quiet standalone links, an automatic external-link icon and screen reader warning for `target="_blank"`, and client-side routing through `Provider`
- f3484f6: feat: refresh `Tooltip` to the updated design spec: 8px corner radius, uniform 8px padding (removes the 40px min height), `primary.900` text, Level 1 shadow, and the caret kept at least 8px from the tooltip's corners

### Patch Changes

- 349766a: fix(Card, CodeSnippet): flagged `Card` with `status="danger"` or `status="success"` shows its left border again, using `negative.300` and `positive.300` (it pointed at `danger.300` and `success.300`, which the theme doesn't define, so the border was dropped). `CodeSnippet` now highlights code when imported on its own; before, its languages were only registered when `CodeBlock` was also loaded, so it rendered plain text and could cause hydration mismatches.
- 57a3809: `CodeSnippet` keeps tab indentation when line numbers are shown
- a5e3e93: fix(Menu): "Select all" skips items disabled with `Menu.Item`'s `isDisabled`, as it does items in `disabledKeys`. Before, such an item still counted as selectable, so selecting every enabled item left "Select all" indeterminate, and clicking it selected all rather than clearing the selection.
- Updated dependencies [1e789e0]
  - @easypost/easy-ui-tokens@1.0.0-alpha.19

## 1.0.0-alpha.156

### Patch Changes

- 9e9d72e: fix: `CodeBlock`, `ActivityTray` and `SearchNav` keep their subcomponents on React 18, because `react-is` is no longer bundled

## 1.0.0-alpha.155

### Minor Changes

- b93146c: feat: type props the components already handle at runtime. `VerticalNav.Item` accepts a node `label` with a plain-text `textValue`. `TextField` accepts `type="url"` and `type="number"`. `CodeSnippet` accepts `language="text"`, and `language` is now optional, defaulting to plain text. `Menu.Item` accepts `textValue` and `isDisabled`. `PillGroup.Pill` accepts `id`, which `onRemove` receives. `Checkbox` and `RadioGroup` accept `id`. `Stepper.Step` no longer requires `children`. `UnstyledButton` takes `onMouseEnter` and `onMouseLeave`, and `UnstyledButton` and `UnstyledPressButton` forward refs typed to the elements they render.

## 1.0.0-alpha.154

### Minor Changes

- 3acf453: feat: `Checkbox` accepts `isRequired`. The input gets `required` and `aria-required`, so assistive technology announces it as required, and the label shows a trailing `*` that is hidden from assistive technology. Like the fields, `Checkbox` also takes `necessityIndicator`: `"icon"` (the default `*`) or `"label"`, which shows "(required)" or "(optional)".
- 77df115: feat: `IconButton` adds a `ghost` variant: the outlined variant without the border, in the same colors (`primary`, `secondary`, `support`, `warning`, and `inverse`)

### Patch Changes

- 6f7442d: fix: `Menu` draws the separator before a last section that has only one item

## 1.0.0-alpha.153

### Patch Changes

- 8db3dff: fix: `DataGrid` no longer draws a doubled line between the rows and the footer (or the grid's bottom edge) when its rows scroll
- cd43a20: fix: `KebabButton` uses a heavier icon, shows a pointer cursor, and gains hover/pressed backgrounds; inside a hovered `DataGrid` row it rests in a `neutral.100` box so row actions are easier to spot
- ffc7de9: fix(ProductLayout): portal the collapsed sidebar into the layout container on every render. The sidebar read the container from a ref during render, so it fell back to `document.body` if it rendered before the container mounted; the container is now held in state.

## 1.0.0-alpha.152

### Minor Changes

- 18e4808: fix: `DataGrid` keeps cell and column header text on one line so it no longer spills out of fixed-height rows; pass `allowsTextWrap` to let text wrap
- e86f705: feat(FormLayout): add a `padding` prop and inherit text color

  `FormLayout` takes a `padding` prop that accepts a space token. It defaults to `"3"`, matching the previous fixed padding, and accepts `"0"` for forms inside a surface that already pads them.

  `FormLayout` no longer sets `color: primary.800`, so its text inherits from the surface it sits on. Pages that relied on that navy should set `color` on their own surface.

- 77c9b9c: Add `useThirdPartyOverlay(isOpen)` to `Modal`. Called from inside a modal's content, it relaxes that modal's focus trap and background hiding (and every focus-trapping ancestor's) while `isOpen` is `true`, without remounting the content. Use it when a modal only hosts a third-party overlay, like Stripe's Financial Connections frame, for part of its lifetime; `allowsThirdPartyOverlays` stays the choice when a modal always hosts one.
- c255ffb: feat: mark a field's label when `isRequired` is set. `TextField`, `Textarea`, `Select`, `ComboBox`, `DatePicker`, `DateRangePicker`, and `ColorPickerInputField` now show a trailing `*` on the label of a required field. The `*` is hidden from assistive technology, so the accessible name stays the label text and the required state comes from the input. `Select`'s trigger is a `button`, which can't carry a required state, so its label also reads "(required)" to assistive technology. A new `necessityIndicator` prop, modeled on React Spectrum's, takes `"icon"` (the default `*`) or `"label"`, which shows "(required)" or "(optional)". `DatePicker` and `DateRangePicker` now accept `isRequired`. Remove any `*` typed into a `label` and set `isRequired` instead.
- 9e0cc99: Makes `<SplitToggleCard />` a compound component with `ToggleContainer`, `Toggle`, `Status`, `ContentContainer`, and `Title` parts, plus a `useSplitToggleCardState()` hook for building custom parts. `<SplitToggleCard.Status />` states the current state under the switch, with `on` and `off` labels or a custom component, in a panel sized to the wider status. `<SplitToggleCard.Title />` names the switch. Passing content alone still works as a shorthand.

  The root's `variant` now sets the card surface (`outlined` or `solid`, for use inside another card) instead of the switch's color. Set the switch's color with `<SplitToggleCard.Toggle variant />`.

### Patch Changes

- 3e3999c: chore: replace `@react-types/grid` dependency with `@react-stately/grid`

## 1.0.0-alpha.151

### Minor Changes

- 836b6c7: Adds `inputProps` to `<ComboBox />`, which puts `data-*` attributes on its input rather than its wrapper, so a field can carry password managers' opt-outs (`data-1p-ignore`, `data-lpignore`, `data-bwignore`, `data-form-type`).

## 1.0.0-alpha.150

### Patch Changes

- f8e2b44: fix: `CodeSnippet` and `CodeBlock` no longer throw `document is not defined` when imported on a server

## 1.0.0-alpha.149

### Patch Changes

- 691be0b: feat(TextField): move the password visibility toggle inside the input. The input and toggle used to split one border between them, so focusing either one outlined only half the field. The toggle now sits inside the input's border, the input's focus ring wraps the whole field, and the toggle shows its own inset ring when it has keyboard focus.

## 1.0.0-alpha.148

### Patch Changes

- 565818b: chore: build with Vite 8 (Rolldown); exports are unchanged, but shared helpers now live in `__chunks__/` files instead of being inlined into every module
- Updated dependencies [565818b]
  - @easypost/easy-ui-icons@1.0.0-alpha.62

## 1.0.0-alpha.147

### Patch Changes

- afd852b: Upgrades `react-syntax-highlighter` to v16, which moves to `refractor` v5, and removes the `window.Prism.manual` workaround in `CodeSnippet` that the older `refractor` needed to avoid hydration errors.

## 1.0.0-alpha.146

### Minor Changes

- 6e87eb1: `<Textarea />` accepts `iconAtStart`, which pins an icon to its first line, and `autoGrow`, which grows the field with its content from `rows`. Add `maxRows` to cap the growth at that many lines, after which the field scrolls. Manual resizing is off while a textarea auto-grows. `iconAtEnd` still isn't supported on a textarea.

### Patch Changes

- 5e45321: fix(UnstyledButton): show focus rings for keyboard focus only; `UnstyledButton`, `Button`, `IconButton`, `DropdownButton`, the `ActivityTray` buttons, and the `InputField` password toggle no longer ring after a click, and `UnstyledButton` sets `data-focus-visible` for keyboard focus
- 8111ac7: fix(DataGrid): measure an expanded row again when its content resizes, so content that grows after the row opens, like data fetched on open, no longer gets cut off or overlaps the next row
- 7652b2d: fix(Spinner): name a `<Spinner />` by its `aria-label` or `aria-labelledby`. It used to point `aria-labelledby` at its hidden "Loading" fallback even when one was passed, and `aria-labelledby` outranks `aria-label`, so a spinner without `children` always announced "Loading". The fallback now renders only when nothing else names the spinner.

## 1.0.0-alpha.145

### Minor Changes

- 158638b: feat(FormLayout): add a `variant` prop to `FormLayout.Title`

### Patch Changes

- f59f641: fix(Drawer): finish opening on the drawer's own transition; until some transition inside it happened to end, an opened `Drawer` stayed transparent and shifted right by a quarter of the window, with controls near its right edge off-screen

## 1.0.0-alpha.144

### Patch Changes

- a5d72fe: fix(Text): pass `role` through to the rendered element

## 1.0.0-alpha.143

### Patch Changes

- b568d23: fix(DatePicker): keep `DatePicker` and `DateRangePicker` values on one line; a value too wide for its field is clipped short of the calendar icon and scrolls sideways by wheel, trackpad, touch, or focus, and the calendar icon sits 1px higher to line up with the date

## 1.0.0-alpha.142

### Patch Changes

- ddeafa7: fix(DatePicker): drop the padding around literal segments like `/`, halve it on the editable segments, and lighten the literals to `color.neutral.400` so `DatePicker` and `DateRangePicker` render dates as `9/24/2026` instead of `9 / 24 / 2026`

## 1.0.0-alpha.141

### Minor Changes

- eeac6b3: Adds `<ComboBox />`, a text input with a list of suggestions under it, built on React Aria's `ComboBox`, with a dropdown button that opens the full list (`hideDropdownButton` removes it). It takes `TextField`'s `label`, `helperText`, `errorText`, `validationState`, `isRequired`, and `size`; filters `defaultItems` as the user types or shows fetched `items` with an `isLoading` indicator; keeps free text with `allowsCustomValue`; and renders an optional `footer`, such as a "Powered by Google" attribution, below the options. `<ComboBox.Option />` and `<ComboBox.Section />` mirror `Select`'s, including an option `description`.

### Patch Changes

- 41a33d8: Upgrades React Aria to `react-aria` 3.53, `react-aria-components` 1.22 and `react-stately` 3.51, and imports the toast hooks, `mergeRefs`, `useObjectRef`, `useId` and `RouterProvider` from `react-aria` and `react-stately` instead of the scoped packages, along with the `Key`, `RangeValue`, `Node`, `Selection`, `SelectionMode`, `SortDescriptor`, `ValidationState` and `FocusableElement` types. Drops the `@react-aria/toast` and `@react-stately/toast` dependencies.
- 12505bc: Keeps `useNotification()`'s value the same across renders, so effects and callbacks keyed on it no longer rerun after every notification

## 1.0.0-alpha.140

### Minor Changes

- 3ffcd65: Adds `<ActivityTray />`, which reports on background work—buying labels, generating a report, importing a CSV—from a corner of the screen without blocking the page. Each `<ActivityTray.Task />` is a row that names the work, shows determinate or indeterminate progress, and ends in a `succeeded`, `partial`, `failed`, or `canceled` state, with up to two `<ActivityTray.Action />` elements for Cancel, Retry, or View. Succeeded and canceled rows retire themselves after `autoDismissDelay`, held while the pointer or focus is inside the tray; partial and failed rows stay until dismissed. Past one task the tray gains a collapsible summary header. Terminal outcomes are announced through a single live region, and the tray is a named landmark.

  `NotificationOffset` is now an alias of a shared `Offset` type, which `ActivityTrayOffset` also aliases. Its shape is unchanged.

- 3ffcd65: Adds `<ProgressBar />`, a determinate linear progress bar built on React Aria's `useProgressBar`, with an optional visible label, a custom value label that doubles as `aria-valuetext`, and a theme color.
- 3ffcd65: feat(Spinner): add `isDecorative` to hide a spinner from assistive technology when something beside it already carries the loading state

### Patch Changes

- Updated dependencies [3ffcd65]
  - @easypost/easy-ui-tokens@1.0.0-alpha.18

## 1.0.0-alpha.139

### Patch Changes

- 372b000: Let OverlayScrollbars clip the `<Modal.Body />` scroll host, so a body only one line tall no longer shows a native scrollbar where scrollbars are always visible

## 1.0.0-alpha.138

### Patch Changes

- 55c33f6: Center the weekday letters in the `Calendar` header so a global `th` text-align reset can't left align them
- 4992424: Cap `<CodeSnippet />` `maxLines` by height instead of `-webkit-line-clamp`, which always ended the last visible line in an ellipsis

## 1.0.0-alpha.137

### Minor Changes

- b514759: Adds `<Popover />`, which displays arbitrary content in a dialog anchored to a trigger — a form, a summary, a list of rich rows. `<Popover.Trigger />` clones any focusable child, so every Easy UI button works as the trigger, as does a consumer's own component. Content can be passed to `<Popover.Overlay />` directly or split across `<Popover.Header />`, `<Popover.Body />`, and `<Popover.Footer />`, in which case the header and footer stay pinned and only the body scrolls. `<Popover.Title />` supplies the overlay's accessible name, and `usePopoverTrigger()` lets content inside the overlay close it. The surface is a `<Box />`, so `<Popover.Overlay />` also accepts every `<Box />` style prop for a popover that needs to look different.

  Also adds `<SelectButton />`, exported from `Select`. It's the field visual `<Select />` renders for its own trigger, made available on its own so an overlay that isn't a listbox can be attached to a field-shaped trigger. `<Select />`'s own API is unchanged.

  Fixes a `<Select />` placeholder longer than a narrow field wrapping to a second line, which made the field taller than its neighbors. Placeholders now truncate, the way a selected value already did.

### Patch Changes

- b514759: Fixes `<Box />` passing its own `boxShadow`, `borderColor`, `borderStyle`, `zIndex`, `opacity`, `objectFit`, and `overscrollBehavior` down to any `<Box />` nested inside it. The custom properties those props set are inherited, and unlike the responsive props they weren't being reset per element — so a shadowed card painted its shadow again on every box within it. Genuinely inherited CSS properties (`color`, `whiteSpace`, `cursor`, `pointerEvents`) still pass down, as they should.

## 1.0.0-alpha.136

### Minor Changes

- 65ab1fc: feat(Modal): support custom header
- 796c3f0: Adds `<Box />`, a general-purpose container that exposes Easy UI's design tokens as props. Space, color, border, and shadow properties are constrained to their token scales; sizing and positioning accept free CSS values. `as` renders any element, with automatic unstyled resets for `button`, `a`, `ul`, `ol`, `fieldset`, and `legend`. `<Box />` accepts neither `className` nor `style`.

## 1.0.0-alpha.135

### Minor Changes

- 5921427: Adds `maxRows="auto"` to `<DataGrid />`, which bounds the data grid by the height its container makes available and scrolls the rows within it rather than showing a set number of rows. It shrinks to its rows when they don't fill that space, and a container that stretches it instead turns the auto height into a fill that anchors the footer to the bottom of the layout. Sizing is handled entirely in CSS, so nothing is measured in JavaScript

### Patch Changes

- 5921427: Restructures `<DataGrid />`'s footer to sit outside the grid's scroll container rather than sticking to the bottom of it, so the grid's scroll geometry belongs to the header and rows alone. The footer no longer measures itself in JavaScript, no longer holds a fixed height, and can no longer widen the table or add horizontal scroll the columns don't need. Per design, the grid also scrolls without drawing scrollbars

## 1.0.0-alpha.134

### Patch Changes

- 67da5fe: Render `DatePicker` and `DateRangePicker` labels through the shared `InputField` label so they match `TextField` and `Select` in spacing, color, and error state

## 1.0.0-alpha.133

### Patch Changes

- b5e3e0b: Fix `DataGrid` painting hairline seams between header columns on fractional device pixel ratios
- 5e435e6: Fix `TabNav` and `TabPanels` underline rendering at the wrong width on fractional device pixel ratios
- Updated dependencies [42e6e1f]
  - @easypost/easy-ui-icons@1.0.0-alpha.61

## 1.0.0-alpha.132

### Minor Changes

- 5768bed: Add iconAtStart and size prop (sm/md/lg) to MultiSelect, matching the API Select already has. The size also scales the selected pills, so a small field gets smaller pills.PillGroup now takes a size prop (sm/md) to support that

## 1.0.0-alpha.131

### Minor Changes

- 779cea7: Honor `<Provider navigate />` in components that render links

  `<Provider navigate useHref />` populates React Aria's router context, but most
  Easy UI components built their anchors with `useButton()` or by hand, neither of
  which reads that context. Those components did a full page load even when a
  `navigate` function was configured.

  `<Button />`, `<IconButton />`, `<DropdownButton />`, `<KebabButton />`,
  `<TabNav.Item />`, `<VerticalNav.Item />`, `<VerticalNav.Subnav.Item />`,
  `<VerticalNav.SupplementaryAction as="a" />`, and everything else built on
  `<UnstyledButton />` (`<PlanCard.Button />`, `<SearchNav />` CTAs,
  `<Pagination />`, `<ForgeLayout.BackButton />`) now navigate through the
  provider's `navigate` function and resolve their `href` through its `useHref`.
  `<Menu.Item href />` already navigated client-side, but rendered the unresolved
  `href`; it now respects `useHref` as well.

  These components also accept `routerOptions` for passing router-specific options
  through to `navigate`. Following React Aria, `routerOptions` is typed as `never`
  until an app declares what its router accepts:

  ```tsx
  import type { NavigateOptions } from "react-router";

  declare module "@react-types/shared" {
    interface RouterConfig {
      routerOptions: NavigateOptions;
    }
  }
  ```

  Separately, `onClick` on `<Button />` and everything else built on
  `<UnstyledButton />` fired twice per click, because React Aria's `useButton()`
  already calls it and the original handler was spread onto the element alongside
  it. It now fires exactly once per activation, pointer or keyboard. On links it
  stays a plain DOM handler, so `preventDefault()` reaches the real click the
  router reads.

  Apps that don't pass `navigate` are unaffected. React Aria's router context
  reports itself as native, the new click handling is a noop, and links behave
  exactly as before.

  Apps that already pass `navigate` keep working, but the links listed above stop
  doing a full page load. Same-origin links, including hash-only ones, are handed
  to `navigate`, so a link that has to reach the server—a download, a sign out, a
  path served by another app on the same origin—needs to say so. Links to other
  origins, links with `target="_blank"` or `download`, modifier-clicked links, and
  links whose `onClick` calls `preventDefault()` continue to load natively. So do
  disabled links, which render without an `href`.

  The `as`/`hrefComponent` props remain supported for components that need a
  specific link component. On `<TabNav.Item />` and the `<VerticalNav />` items
  they take precedence over the provider's router, which is left out entirely.
  `<Menu.Item hrefComponent />` is the exception: it receives the `href` as
  written, but React Aria's menu item handles links internally and can't be opted
  out of, so the click reaches `navigate` as well. Pair it with a router rather
  than using it instead of one.

- 73e4ed2: Adds a sticky footer to `<DataGrid />` through `renderFooter`, along with `<DataGrid.Footer />`, `<DataGrid.Pagination />`, and `<DataGrid.RowsPerPage />`. Adds a numbered pagination scheme to `<Pagination />` through `<Pagination.Pages />` and a rows per page menu through `<Pagination.RowsPerPage />`, both in two sizes through `size`. Also lightens `<DataGrid />`'s sticky shadows, which affects the sticky header and frozen column shadows

## 1.0.0-alpha.130

### Patch Changes

- Updated dependencies [b1fa75a]
  - @easypost/easy-ui-icons@1.0.0-alpha.60

## 1.0.0-alpha.129

### Minor Changes

- c2ff73d: `ForgeLayout` supports an icon-only nav rail with `navState="rail"`, toggled by the new `ForgeLayout.NavToggle`. `navState` can now be left uncontrolled with `defaultNavState`, and changes are reported through `onNavStateChange`. `ForgeLayout.Nav` accepts `renderLogo` for a per-state logo, and `ForgeLayout.NavLink` accepts `label` and `renderBadge` so railed links keep their tooltip and badge. Existing `expanded` and `collapsed` behavior is unchanged.
- ecc71db: `MultiSelect` now opens its dropdown when the input receives focus, not only when the user types or clicks the arrow button.

### Patch Changes

- ceece9f: Fix `Modal` and `Drawer` scroll shadows being painted underneath body content
- Updated dependencies [c2ff73d]
  - @easypost/easy-ui-icons@1.0.0-alpha.59

## 1.0.0-alpha.128

### Minor Changes

- 3381387: update React Aria packages to latest

  React Aria consolidated its individual `@react-aria/*` and `@react-stately/*`
  packages into the `react-aria` and `react-stately` monopackages, so imports now
  come from those directly. `RangeCalendar`'s `isDateUnavailable` now receives the
  in-progress range's anchor date as a second argument.

### Patch Changes

- 3381387: fix global style leak from CustomerPortalLayout action buttons

  `CustomerPortalLayoutActions` styled its hover and focus states with bare
  `[data-hovered="true"]` and `[data-focus-visible="true"]` selectors. CSS Modules
  only scope class names, so those rules shipped unscoped in `style.css` and
  applied a grey background and focus ring to _any_ React Aria element in the
  document — most visibly the `MultiSelect` input and its dropdown options. The
  selectors are now scoped to the component's own button, matching
  `ForgeLayoutActions`.

## 1.0.0-alpha.127

### Patch Changes

- Updated dependencies [2f7a82d]
  - @easypost/easy-ui-icons@1.0.0-alpha.58

## 1.0.0-alpha.126

### Patch Changes

- Updated dependencies [69cd2c9]
  - @easypost/easy-ui-icons@1.0.0-alpha.57

## 1.0.0-alpha.125

### Minor Changes

- 767417c: add 2xl size to Modal

## 1.0.0-alpha.124

### Patch Changes

- Updated dependencies [3e27655]
  - @easypost/easy-ui-icons@1.0.0-alpha.56

## 1.0.0-alpha.123

### Patch Changes

- 04c7aab: Select now keeps its size after you choose a value, so medium and large fields stay the same height instead of shrinking a step
- bb3e69e: the Select now keeps its size after you choose a value when there is no secondary text. if the selected option has secondary text, it shrinks slightly to match our Figma designs

## 1.0.0-alpha.122

### Minor Changes

- f17a7b7: Add `childNestingBehavior` and `selfNestingBehavior` props to `Modal.Trigger` and `ModalContainer` to control how modals stack when nested. The connection between a parent and a nested child can resolve to `stack` (both keep their backdrops — the default) or `replace` (the nested modal hides the modal beneath it).

  Configure it from either end: `childNestingBehavior` is set on the parent, applies to its children, and cascades down the tree; `selfNestingBehavior` is set on the child, applies only to its own connection to its parent, does not cascade, and overrides the parent's `childNestingBehavior` for that connection. `selfNestingBehavior` is useful for surgically changing one nested modal in a large tree without touching its parent.

### Patch Changes

- f17a7b7: Fix third-party overlays (e.g. Stripe Link/autofill) locking up when their modal (`allowsThirdPartyOverlays`) is nested inside another modal. A surrounding focus-trapping modal kept hiding the page (`inert`) and containing focus, which re-broke the injected overlay. A modal now automatically relaxes its focus trap and background hiding while it has an open `allowsThirdPartyOverlays` descendant, then restores them when that descendant closes. Modals without such a descendant are unaffected.
- f17a7b7: Fix react-aria overlays (e.g. `Select`, `Menu`) not closing on outside click when rendered inside a `Modal` that uses `allowsThirdPartyOverlays`. The modal box was tagged `data-react-aria-top-layer`, which made react-aria treat every click inside the modal as "not outside" for all overlays. Modals now keep nested overlays dismissable while preserving the third-party overlay behavior: the modal stays visible under a surrounding modal, clicking a nested modal no longer dismisses the one beneath it, and genuine third-party overlays (e.g. Stripe) still don't dismiss the modal.

## 1.0.0-alpha.121

### Minor Changes

- e47ec8f: Add `allowsThirdPartyOverlays` to `Modal.Trigger` and `ModalContainer`. When enabled, the modal stops trapping focus and stops applying `aria-hidden`/`inert` to the rest of the page, so third-party overlays that render outside the modal (e.g. Stripe Link/autofill, reCAPTCHA) remain focusable and clickable instead of locking up.

## 1.0.0-alpha.120

### Patch Changes

- Updated dependencies [89dd83d]
  - @easypost/easy-ui-icons@1.0.0-alpha.55

## 1.0.0-alpha.119

### Patch Changes

- 1774142: fix: expose test utilities as published entry point

## 1.0.0-alpha.118

### Patch Changes

- 69d990f: Fixes CalendarCell date range selection

## 1.0.0-alpha.117

### Patch Changes

- Updated dependencies [bb76d34]
  - @easypost/easy-ui-icons@1.0.0-alpha.54

## 1.0.0-alpha.116

### Minor Changes

- 6ca337d: add support for secondary text on select items

## 1.0.0-alpha.115

### Patch Changes

- 5b35b66: fix(AlertBadge): return type

## 1.0.0-alpha.114

### Patch Changes

- 4af3b89: fix: React 19 JSX runtime import

## 1.0.0-alpha.113

### Minor Changes

- df25640: feat: support React 19

## 1.0.0-alpha.112

### Patch Changes

- Updated dependencies [3971a09]
  - @easypost/easy-ui-icons@1.0.0-alpha.53

## 1.0.0-alpha.111

### Minor Changes

- 9bcd135: feat(Button): add support for inverse filled color

## 1.0.0-alpha.110

### Minor Changes

- 0fa20fa: feat: Add AlertBadge

## 1.0.0-alpha.109

### Patch Changes

- Updated dependencies [4096185]
  - @easypost/easy-ui-icons@1.0.0-alpha.52

## 1.0.0-alpha.108

### Patch Changes

- 7a4c6db: fix(ColorPicker): add index file

## 1.0.0-alpha.107

### Patch Changes

- Updated dependencies [8890c0b]
  - @easypost/easy-ui-icons@1.0.0-alpha.51

## 1.0.0-alpha.106

### Minor Changes

- bb59dde: feat: Add ColorPicker

## 1.0.0-alpha.105

### Patch Changes

- bbff9fe: fix: make Theme type partial for override

## 1.0.0-alpha.104

### Minor Changes

- 2afdfb2: feat(Modal): support footer slot

## 1.0.0-alpha.103

### Patch Changes

- Updated dependencies [1960b84]
  - @easypost/easy-ui-icons@1.0.0-alpha.50

## 1.0.0-alpha.102

### Minor Changes

- 8c6fa83: Adds size prop to `IconButton`

## 1.0.0-alpha.101

### Minor Changes

- cbda521: Adds `variant` prop to `Toggle` component

## 1.0.0-alpha.100

### Patch Changes

- c384358: Adds icon gallery story

## 1.0.0-alpha.99

### Patch Changes

- 318237e: fix(Text): inherit theme font family
- Updated dependencies [318237e]
  - @easypost/easy-ui-tokens@1.0.0-alpha.17

## 1.0.0-alpha.98

### Patch Changes

- 4608dbd: fix(Modal): revert nesting hiding

## 1.0.0-alpha.97

### Patch Changes

- 4aeb5f8: fix(Modal): nested modal unmount cleanup

## 1.0.0-alpha.96

### Patch Changes

- 7670391: fix(Modal): hide parent of nested modal

## 1.0.0-alpha.95

### Patch Changes

- ba6929c: fix(Modal): disable hiding parent nested modal

## 1.0.0-alpha.94

### Minor Changes

- 6166055: feat(Modal): add nesting support

## 1.0.0-alpha.93

### Minor Changes

- 730e13a: feat: support xl size for Modal

### Patch Changes

- 9523c3d: Allow icons for sm Button and add icons
- Updated dependencies [9523c3d]
  - @easypost/easy-ui-icons@1.0.0-alpha.49

## 1.0.0-alpha.92

### Patch Changes

- Updated dependencies [252b542]
  - @easypost/easy-ui-icons@1.0.0-alpha.48

## 1.0.0-alpha.91

### Patch Changes

- Updated dependencies [cadd30e]
  - @easypost/easy-ui-icons@1.0.0-alpha.47

## 1.0.0-alpha.90

### Patch Changes

- Updated dependencies [54daa53]
  - @easypost/easy-ui-icons@1.0.0-alpha.46

## 1.0.0-alpha.89

### Minor Changes

- 77cd6e9: breaking: rename HostedUILayout to CustomerPortalLayout

### Patch Changes

- 6ed79eb: Makes the `Select` and `RadioGroup` components accept generic keys

## 1.0.0-alpha.88

### Minor Changes

- 3d49b6d: feat(Text): add text-wrap support via textWrap prop

## 1.0.0-alpha.87

### Patch Changes

- Updated dependencies [9933f56]
  - @easypost/easy-ui-icons@1.0.0-alpha.45

## 1.0.0-alpha.86

### Minor Changes

- 21cb65b: feat: support background colors and borderless config for PillGroup and add pillBackground and isPillBorderless prop to MultiSelect

## 1.0.0-alpha.85

### Patch Changes

- Updated dependencies [80a9b78]
  - @easypost/easy-ui-icons@1.0.0-alpha.44

## 1.0.0-alpha.84

### Patch Changes

- Updated dependencies [0cddbc4]
  - @easypost/easy-ui-icons@1.0.0-alpha.43

## 1.0.0-alpha.83

### Patch Changes

- Updated dependencies [a192fc6]
  - @easypost/easy-ui-icons@1.0.0-alpha.42

## 1.0.0-alpha.82

### Patch Changes

- Updated dependencies [58b4d44]
  - @easypost/easy-ui-icons@1.0.0-alpha.41

## 1.0.0-alpha.81

### Minor Changes

- 5710284: feat: support test mode and displaying logo for HostedUILayout

### Patch Changes

- Updated dependencies [5710284]
  - @easypost/easy-ui-icons@1.0.0-alpha.40

## 1.0.0-alpha.80

### Patch Changes

- 49fa62b: fix(PlanCard): use proper token helper

## 1.0.0-alpha.79

### Minor Changes

- 21cf174: create HostedUILayout and MultiSection components

## 1.0.0-alpha.78

### Patch Changes

- df594c1: Adds better types for the datagrid component

## 1.0.0-alpha.77

### Minor Changes

- b0b6ef1: feat: add PlanCard

### Patch Changes

- Updated dependencies [b0b6ef1]
  - @easypost/easy-ui-tokens@1.0.0-alpha.16

## 1.0.0-alpha.76

### Minor Changes

- 35e6d73: feat(Notification): add transitions

### Patch Changes

- c2ea4f7: fix(Notification): border radius
- Updated dependencies [e622eea]
  - @easypost/easy-ui-icons@1.0.0-alpha.39

## 1.0.0-alpha.75

### Patch Changes

- b5ee2a4: Fixes DataGrid Kebab Menu in Safari
- 31021c4: Renames .d.ts to .ts to fix types for DataGrid
- 55a0fcf: Bumps dependencies to fix SVEs

## 1.0.0-alpha.74

### Minor Changes

- cf80239: updates logo for ForgeLayout

### Patch Changes

- Updated dependencies [e6c7f00]
- Updated dependencies [cca6e0c]
  - @easypost/easy-ui-icons@1.0.0-alpha.38
  - @easypost/easy-ui-tokens@1.0.0-alpha.15

## 1.0.0-alpha.73

### Patch Changes

- 055bd00: fix: remove theme-token helper
- e7eabf4: fix: upgrade React Aria
- Updated dependencies [4dba916]
  - @easypost/easy-ui-icons@1.0.0-alpha.37

## 1.0.0-alpha.72

### Patch Changes

- ea48bbf: fix(DataGrid): extra spacing inside row

## 1.0.0-alpha.71

### Patch Changes

- e3cd156: fix(Button): remove support for className
- 05f9b32: fix(Checkbox,RadioGroupItem,Toggle): support clickable elements in text

## 1.0.0-alpha.70

### Minor Changes

- f5806ab: feat(Text): whiteSpace

### Patch Changes

- f967cff: fix(DataGrid): support user selection and unbreak line-height
- 88d2ed3: fix(Select,TextField): click through icon

## 1.0.0-alpha.69

### Minor Changes

- 4314cde: feat: CheckableCard component

## 1.0.0-alpha.68

### Patch Changes

- Updated dependencies [0b80019]
  - @easypost/easy-ui-icons@1.0.0-alpha.36

## 1.0.0-alpha.67

### Patch Changes

- Updated dependencies [6fbcfea]
  - @easypost/easy-ui-icons@1.0.0-alpha.35

## 1.0.0-alpha.66

### Minor Changes

- 74272b9: feat: MultiSelect component

## 1.0.0-alpha.65

### Patch Changes

- 581a299: fix(DataGrid): align actions menu to end
- Updated dependencies [98f81c4]
  - @easypost/easy-ui-icons@1.0.0-alpha.34

## 1.0.0-alpha.64

### Patch Changes

- Updated dependencies [e3f0ef5]
  - @easypost/easy-ui-icons@1.0.0-alpha.33

## 1.0.0-alpha.63

### Minor Changes

- a402333: add a new text variant for Button

### Patch Changes

- aa534c5: remove underline from link variant

## 1.0.0-alpha.62

### Minor Changes

- 462b0a4: feat(ForgeLayout): add modeswitcher, breadcrumb navigation, and search

## 1.0.0-alpha.61

### Minor Changes

- 15a0b00: feat: Create DatePicker and DaterangePicker

## 1.0.0-alpha.60

### Patch Changes

- 2be5e1c: fix(ForgeLayout): attach bg

## 1.0.0-alpha.59

### Minor Changes

- 5e76576: feat(ForgeLayout): add button action

## 1.0.0-alpha.58

### Minor Changes

- 72816da: feat: ForgeLayout

### Patch Changes

- Updated dependencies [72816da]
  - @easypost/easy-ui-icons@1.0.0-alpha.32

## 1.0.0-alpha.57

### Patch Changes

- 1b5a813: fix(RadioButtonGroup): add focus state
- Updated dependencies [6029410]
  - @easypost/easy-ui-icons@1.0.0-alpha.31

## 1.0.0-alpha.56

### Minor Changes

- 9d7349a: update the text field to have an option for a text prefix and suffix
- 7d77749: feat: RangeCalendar

## 1.0.0-alpha.55

### Patch Changes

- e33439e: fix(Select,Tooltip): use proper Overlay primitive

## 1.0.0-alpha.54

### Minor Changes

- 58d2edc: Add RadioButtonGroup component

## 1.0.0-alpha.53

### Minor Changes

- 6a9ea9c: feat: KebabButton

### Patch Changes

- Updated dependencies [b1a7fc5]
  - @easypost/easy-ui-icons@1.0.0-alpha.30

## 1.0.0-alpha.52

### Patch Changes

- Updated dependencies [a722ea9]
  - @easypost/easy-ui-icons@1.0.0-alpha.29

## 1.0.0-alpha.51

### Minor Changes

- 1a3376b: feat: Menu supports multiple selection
- a747675: feat(Button): support warning color with outlined variant

## 1.0.0-alpha.50

### Patch Changes

- fcbd591: fix: css output filename

## 1.0.0-alpha.49

### Minor Changes

- 73fde3e: feat: Drawer component

### Patch Changes

- 9316554: fix: EmptyStateCard use solid variant
- Updated dependencies [73fde3e]
  - @easypost/easy-ui-tokens@1.0.0-alpha.14

## 1.0.0-alpha.48

### Minor Changes

- eb43221: feat: add Pagination component
- 8372f76: added a new prop to support menu section titles
- 6161a5c: feat: support sections and a decorative background for EmptyStateCard
- 00a9497: feat: adds z-index token for nav to support NexusLayoutHeader

### Patch Changes

- a0d7d05: Remove outer border from flagged variant, Support primary and secondary in status prop, and allow any color. token to be passed to status
- Updated dependencies [00a9497]
  - @easypost/easy-ui-tokens@1.0.0-alpha.13

## 1.0.0-alpha.47

### Minor Changes

- 2ac540f: Create `<Spinner />` component
- 712edb9: feat: create EmptyStateCard component
- 6c92ae5: Create `<ToggleCard />` component
- b2bfda7: DataGrid support empty state
- 4be0201: feat: support border radius, paddingX, and paddingY for `Card` and update `ToggleCard` to use new `Card` props
- 1fd8015: Supports DataGrid loading state
- 15309ec: fix: overflow for NexusLayoutMultipageContent component
- 11ca1e9: feat: add SectionCard component

## 1.0.0-alpha.46

### Minor Changes

- 2eb11dc: Create `<PillGroup />` component
- 51e5b35: feat: create SplitToggleCard component

### Patch Changes

- Updated dependencies [8c1c613]
- Updated dependencies [2eb11dc]
  - @easypost/easy-ui-icons@1.0.0-alpha.28
  - @easypost/easy-ui-tokens@1.0.0-alpha.12

## 1.0.0-alpha.45

### Minor Changes

- 8071802: feat(DataGrid): add size support and fix colors
- b190fa6: feat(Icon): add support for images
- 14eaca7: feat: add NexusLayout
- 0659bb6: feat(Card): support shadow variant

### Patch Changes

- Updated dependencies [ed36751]
- Updated dependencies [21a2853]
- Updated dependencies [0659bb6]
  - @easypost/easy-ui-tokens@1.0.0-alpha.11

## 1.0.0-alpha.44

### Patch Changes

- b7021d7: fix: SASS deprecations
- 9a529e6: Fix Calendar component unit test
- Updated dependencies [7a572f2]
  - @easypost/easy-ui-icons@1.0.0-alpha.27

## 1.0.0-alpha.43

### Patch Changes

- Updated dependencies [492926a]
  - @easypost/easy-ui-icons@1.0.0-alpha.26

## 1.0.0-alpha.42

### Minor Changes

- 5eb407a: Create `<Calendar />` component

### Patch Changes

- Updated dependencies [5eb407a]
  - @easypost/easy-ui-icons@1.0.0-alpha.25

## 1.0.0-alpha.41

### Patch Changes

- Updated dependencies [5b096f9]
  - @easypost/easy-ui-icons@1.0.0-alpha.24

## 1.0.0-alpha.40

### Patch Changes

- Updated dependencies [89c5ba0]
  - @easypost/easy-ui-icons@1.0.0-alpha.23

## 1.0.0-alpha.39

### Patch Changes

- Updated dependencies [e3e071f]
  - @easypost/easy-ui-icons@1.0.0-alpha.22

## 1.0.0-alpha.38

### Patch Changes

- Updated dependencies [52a1677]
  - @easypost/easy-ui-icons@1.0.0-alpha.21

## 1.0.0-alpha.37

### Patch Changes

- Updated dependencies [1274507]
  - @easypost/easy-ui-icons@1.0.0-alpha.20

## 1.0.0-alpha.36

### Patch Changes

- 45cfcef: fix: exclude SSRProvider from build

## 1.0.0-alpha.35

### Minor Changes

- 1ae5bd2: feat: add neutral status to card component

### Patch Changes

- Updated dependencies [4fc95a0]
  - @easypost/easy-ui-icons@1.0.0-alpha.19

## 1.0.0-alpha.34

### Patch Changes

- a591c03: fix(VerticalNav): add hover state to subnav items

## 1.0.0-alpha.33

### Patch Changes

- 20c1f84: fix(CodeBlock): add min height to tooltip

## 1.0.0-alpha.32

### Patch Changes

- 77d594b: fix(CodeBlock): header title should collapse

## 1.0.0-alpha.31

### Patch Changes

- 8e72a67: patch(CodeSnippet): disable automatic prism highlighting"

## 1.0.0-alpha.30

### Patch Changes

- Updated dependencies [1a0b280]
  - @easypost/easy-ui-icons@1.0.0-alpha.18

## 1.0.0-alpha.29

### Patch Changes

- Updated dependencies [a4588c2]
  - @easypost/easy-ui-icons@1.0.0-alpha.17

## 1.0.0-alpha.28

### Minor Changes

- a7220b7: feat(CodeBlock): support hiding copy button

## 1.0.0-alpha.27

### Minor Changes

- c543e98: feat(SearchNav): add condensedBehavior prop

## 1.0.0-alpha.26

### Patch Changes

- Updated dependencies [d8af955]
  - @easypost/easy-ui-icons@1.0.0-alpha.16

## 1.0.0-alpha.25

### Minor Changes

- 58f7eab: feat: remove old theme alias tokens

### Patch Changes

- Updated dependencies [58f7eab]
  - @easypost/easy-ui-tokens@1.0.0-alpha.10

## 1.0.0-alpha.24

### Patch Changes

- ca064bf: fix: update css var theme token prefix
- 5d92013: fix(DataGrid): close column gap in some edge cases"

## 1.0.0-alpha.23

### Patch Changes

- 8fbfe3a: fix(Checkbox,Toggle): forward refs

## 1.0.0-alpha.22

### Minor Changes

- a98c59b: feat: use new color tokens in component CSS

### Patch Changes

- Updated dependencies [74890b5]
  - @easypost/easy-ui-icons@1.0.0-alpha.15

## 1.0.0-alpha.21

### Minor Changes

- 8178ef1: feat: add `<FormLayout />` component

### Patch Changes

- 5d3ad6c: fix(Stepper): use correct alignment prop on Stack component

## 1.0.0-alpha.20

### Patch Changes

- 474e931: fix(DataGrid): track action columns correctly

## 1.0.0-alpha.19

### Minor Changes

- 753bd93: feat: create `<VerticalNav />` component

### Patch Changes

- Updated dependencies [753bd93]
- Updated dependencies [eb30926]
- Updated dependencies [753bd93]
  - @easypost/easy-ui-tokens@1.0.0-alpha.9
  - @easypost/easy-ui-icons@1.0.0-alpha.14

## 1.0.0-alpha.18

### Minor Changes

- b3cc8a2: feat: support traditional aria labelling for TextField, Textarea, and Select
- e9cfa62: fix Stepper: Stepper should have a single font style and support a visible outline
- 5de6ddf: Create `<FocusedProductLayout />` component
- 0cfafc2: feat(SearchNav): support PrimaryCTAItem and Title components
- 37325e5: Create `<ProductLayout />` component
- a3ef1e0: feat: support base styles for internal UnstyledButton component
- dc52dff: feat: add new color token aliases

### Patch Changes

- Updated dependencies [5de6ddf]
- Updated dependencies [37325e5]
- Updated dependencies [dc52dff]
  - @easypost/easy-ui-tokens@1.0.0-alpha.8
  - @easypost/easy-ui-icons@1.0.0-alpha.13

## 1.0.0-alpha.17

### Minor Changes

- a20b940: Add SearchNav component, tokens, and icons

### Patch Changes

- Updated dependencies [a0c07d3]
- Updated dependencies [a20b940]
  - @easypost/easy-ui-icons@1.0.0-alpha.12
  - @easypost/easy-ui-tokens@1.0.0-alpha.7

## 1.0.0-alpha.16

### Minor Changes

- ed0e488: Create `<TabPanels />` component

## 1.0.0-alpha.15

### Minor Changes

- 3456e91: Create `<Stepper />` component
- aaaea52: Create `<TabNav />` component

### Patch Changes

- Updated dependencies [3456e91]
- Updated dependencies [dd897ea]
  - @easypost/easy-ui-tokens@1.0.0-alpha.6
  - @easypost/easy-ui-icons@1.0.0-alpha.11

## 1.0.0-alpha.14

### Minor Changes

- 3353d2a: feat: Create `<DataGrid />` component

### Patch Changes

- Updated dependencies [3353d2a]
- Updated dependencies [5ca9f24]
  - @easypost/easy-ui-icons@1.0.0-alpha.10

## 1.0.0-alpha.13

### Minor Changes

- 6c31126: feat(Modal): support passing color to actions

### Patch Changes

- e86999d: fix(Modal): support ReactNode as ModalContainer children

## 1.0.0-alpha.12

### Minor Changes

- ecb5e71: feat(Modal): support custom triggers
- 8fe2ca9: feat(Modal): support disabled actions

### Patch Changes

- 9089d64: fix(Menu): return focus to trigger after closing menu

## 1.0.0-alpha.11

### Patch Changes

- d102967: Specify color for Button filled variant to avoid collisons with `a` element selector style rules

## 1.0.0-alpha.10

### Minor Changes

- f06d077: Add `<Modal />` component

### Patch Changes

- 5b3447a: fix(Card): Card area behavior should follow the rules of their parent layout
- Updated dependencies [508c475]
- Updated dependencies [f06d077]
  - @easypost/easy-ui-icons@1.0.0-alpha.9
  - @easypost/easy-ui-tokens@1.0.0-alpha.5

## 1.0.0-alpha.9

### Patch Changes

- 4d13775: fix(TextField,Textarea): pass all properties through to InputField

## 1.0.0-alpha.8

### Patch Changes

- Updated dependencies [e64ff79]
  - @easypost/easy-ui-icons@1.0.0-alpha.8

## 1.0.0-alpha.7

### Minor Changes

- f98ca90: Add max width to `<Tooltip />`
- 644a07b: Create `<CodeBlock />` component

### Patch Changes

- Updated dependencies [44ceab3]
- Updated dependencies [644a07b]
  - @easypost/easy-ui-icons@1.0.0-alpha.7
  - @easypost/easy-ui-tokens@1.0.0-alpha.4

## 1.0.0-alpha.6

### Patch Changes

- Updated dependencies [f03de81]
- Updated dependencies [b652cd3]
  - @easypost/easy-ui-icons@1.0.0-alpha.6

## 1.0.0-alpha.5

### Minor Changes

- 1bdf32b: Add `Select` component

### Patch Changes

- 88673e3: Add layout primitive stories
- Updated dependencies [1bdf32b]
- Updated dependencies
  - @easypost/easy-ui-icons@1.0.0-alpha.5

## 1.0.0-alpha.4

### Minor Changes

- 8a0fc63: Create `<CodeBlock />` component
- 0e0522e: Add Textarea and InputField components
- 98a9e63: Create `<Card />` component
- b6c7ec4: Create `<Checkbox />` component
- ccf7b2b: Add `TextField` component
- b8be2c6: Create `<Toggle />` component
- 9dd6938: Add `<Notification />` components
- 60660db: Create `<RadioGroup />` component

### Patch Changes

- Updated dependencies [8a0fc63]
- Updated dependencies [98a9e63]
- Updated dependencies [b6c7ec4]
- Updated dependencies [ccf7b2b]
- Updated dependencies [b8be2c6]
- Updated dependencies [9dd6938]
  - @easypost/easy-ui-tokens@1.0.0-alpha.3
  - @easypost/easy-ui-icons@1.0.0-alpha.4

## 1.0.0-alpha.3

### Minor Changes

- 891be83: Add `<Menu />` component
- 6e715f9: Add `Tooltip` component
- dfee220: Add `<Badge />` component
- 118d4c7: Add `Banner` component
- 6f700a7: Add `UnstyledButton` component

### Patch Changes

- f413f81: Use `UnstyledButton` to carry core button logic for `Button`, `DropdownButton`, and `IconButton`
- 6baff22: Use theme-aware variables

  With theming setup, update CSS modules and relevant places in JS components with tokens that are theme-aware.

- Updated dependencies [6baff22]
- Updated dependencies [891be83]
- Updated dependencies [6e715f9]
- Updated dependencies [dfee220]
  - @easypost/easy-ui-tokens@1.0.0-alpha.2
  - @easypost/easy-ui-icons@1.0.0-alpha.3

## 1.0.0-alpha.2

### Patch Changes

- 36b8403: Disable minification on build output

  Because Easy UI is intended to be included in bundlers outside of the library, the library itself shouldn't be minified due to double minification problems.

- Updated dependencies [36b8403]
  - @easypost/easy-ui-icons@1.0.0-alpha.2

## 1.0.0-alpha.1

### Patch Changes

- cd5cdbb: Use older build target in publishing process, reorganize chunks, and include README and CHANGELOG for distribution
- Updated dependencies [cd5cdbb]
  - @easypost/easy-ui-tokens@1.0.0-alpha.1
  - @easypost/easy-ui-icons@1.0.0-alpha.1

## 1.0.0-alpha.0

### Major Changes

- 83d6255: Add versioning
