# @easypost/easy-ui-tokens

## 1.0.0-alpha.22

### Minor Changes

- b15aa5f: feat: bring button keyboard focus in line with the soft field focus state

  - `Button`, `IconButton`, `DropdownButton`, `RadioButtonGroup`, and `ActivityTray` keyboard focus is now an offset ring: a 2px `primary.400` outline 2px clear of the button, with the fields' 3px `primary.500` glow at 8% beyond it. It was a 3px brighter-blue halo at 40%. The ring is an `outline`, so the gap stays clear on any surface and the ring still shows in forced-colors mode, which drops shadows.
  - Link and text buttons no longer draw a 1px border on focus; the ring replaces it.
  - New `focus-ring` Sass mixin, with an `inside` placement for spots that clip, and a new `shadow.focus_halo` token for its glow.
  - `shadow.button` is unchanged, and Easy UI no longer uses it: buttons draw their focus with the `focus-ring` mixin. `shadow.input` is now the fields' 3px `primary.500` halo at 8% (it was navy at 25%), and the new `shadow.input_danger` is the red-tinted halo a focused invalid field uses.
  - Buttons ease their background, border, text color, and glow over 100ms, like the fields. They don't animate under `prefers-reduced-motion`.

- 79c32b5: feat: add a `shadow.popup` token, the overlay shadow with a crisp 1px edge, for surfaces anchored to a control. `<Box />` takes it as `boxShadow="popup"`. Also add `motion.duration.fast` (100ms), `motion.duration.medium` (150ms), `motion.easing.enter`, and `motion.easing.exit`

## 1.0.0-alpha.21

### Minor Changes

- d546d28: feat: soften the elevation shadows. `shadow.level.*`, `shadow.overlay`, `shadow.overlay_subdued`, `shadow.modal`, and `shadow.stuck-from-*` become layered shadows (a tight contact layer plus a soft ambient one, and a faint 1px edge on floating surfaces) tinted with `primary.900` at low opacity instead of a single mid blue-gray blur. Shadow tokens can now hold multiple comma-separated layers in the SCSS map. `Popover` moves to `shadow.level.2`, which now matches `Menu`'s `shadow.overlay`. `Tooltip` and the `ColorPicker` swatch edge follow suit.

## 1.0.0-alpha.20

### Minor Changes

- c1a2e45: feat: put the type scale on a 4px vertical rhythm. Adds 20px and 28px line heights and `label1` (15/20) and `label2` (13/16) styles for short UI text. `subtitle1` moves to a 20px line, `body2` to 20px and `heading4` to 28px, and the captions to regular weight. Field, checkbox, radio and toggle labels use the label styles, so wrapped labels sit tighter while single-line labels keep their height. Small inputs, option descriptions, nav items and pagination use `label2` to keep their size. `InlineAlert` drops its temporary line-height and weight overrides

## 1.0.0-alpha.19

### Minor Changes

- 1e789e0: feat: refresh `Button`, `IconButton` and `DropdownButton` visuals to the updated design spec: 8px corner radius, 16px button text, lighter pressed states, white text on success and warning, gray neutral, softer inverse, and darker disabled grays

## 1.0.0-alpha.18

### Minor Changes

- 3ffcd65: Adds `z_index.activity_tray` (1250), which stacks `<ActivityTray />` above `nav` and `drawer` and below `modal`.

## 1.0.0-alpha.17

### Patch Changes

- 318237e: fix(Text): inherit theme font family

## 1.0.0-alpha.16

### Minor Changes

- b0b6ef1: feat: add PlanCard

## 1.0.0-alpha.15

### Patch Changes

- cca6e0c: fix: upgrade Style Dictionary

## 1.0.0-alpha.14

### Minor Changes

- 73fde3e: feat: Drawer component

## 1.0.0-alpha.13

### Minor Changes

- 00a9497: feat: adds z-index token for nav to support NexusLayoutHeader

## 1.0.0-alpha.12

### Minor Changes

- 2eb11dc: Create `<PillGroup />` component

## 1.0.0-alpha.11

### Minor Changes

- ed36751: feat: add new colors
- 21a2853: Update typography tokens
- 0659bb6: feat(Card): support shadow variant

## 1.0.0-alpha.10

### Minor Changes

- 58f7eab: feat: remove old theme alias tokens

## 1.0.0-alpha.9

### Minor Changes

- 753bd93: feat: add 2xs icon size

## 1.0.0-alpha.8

### Minor Changes

- 5de6ddf: Create `<FocusedProductLayout />` component
- dc52dff: feat: add new color token aliases

## 1.0.0-alpha.7

### Minor Changes

- a20b940: Add SearchNav component, tokens, and icons

## 1.0.0-alpha.6

### Minor Changes

- 3456e91: Create `<Stepper />` component

## 1.0.0-alpha.5

### Minor Changes

- f06d077: Add `<Modal />` component

## 1.0.0-alpha.4

### Minor Changes

- 644a07b: Create `<CodeBlock />` component

## 1.0.0-alpha.3

### Minor Changes

- 8a0fc63: Create `<CodeBlock />` component
- 98a9e63: Create `<Card />` component
- b6c7ec4: Create `<Checkbox />` component
- ccf7b2b: Add `TextField` component
- b8be2c6: Create `<Toggle />` component
- 9dd6938: Add `<Notification />` components

## 1.0.0-alpha.2

### Minor Changes

- 891be83: Add `<Menu />` component
- 6e715f9: Add `Tooltip` component
- dfee220: Add `<Badge />` component

### Patch Changes

- 6baff22: Use theme-aware variables

  With theming setup, update CSS modules and relevant places in JS components with tokens that are theme-aware.

## 1.0.0-alpha.1

### Patch Changes

- cd5cdbb: Use older build target in publishing process, reorganize chunks, and include README and CHANGELOG for distribution

## 1.0.0-alpha.0

### Major Changes

- 83d6255: Add versioning
