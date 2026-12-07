---
"@easypost/easy-ui": minor
---

feat: align `TabNav` and `TabPanels` tabs with the design spec, and add icons and padding

- Each tab has 4px of padding top and bottom and 8px left and right, and there's no gap between tabs, so labels sit 16px apart and the space between them is clickable. The selected underline spans the whole tab.
- The tab bar has no padding of its own. Use the new `padding`, `paddingX`, and `paddingY` props on `TabNav` and `TabPanels.Tabs` to line it up with a surrounding card or container. `paddingX="1.5"` comes close to the old inset.
- New `icon` prop on `TabNav.Item` and on `TabPanels.Item` within `TabPanels.Tabs`. It shows a 24px icon 4px before the label, in the tab's text color.
- The bar's bottom border moves from `gray.100` to `gray.400`. This includes the tabs in `SectionCard`.
- Disabled tabs use `gray.300` text instead of 50% opacity.
- Tabs now always use `subtitle1` type. Before, the button reset overrode its size and line height, so tabs picked up the type of their container.
