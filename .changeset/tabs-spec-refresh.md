---
"@easypost/easy-ui": minor
---

feat: tighten `TabNav` and `TabPanels` tab spacing, and add icon and padding props

- The tab bar is tighter. Its vertical padding drops from 8px to 4px, so the bar goes from 41px to 33px tall. The gap between tabs drops from 24px to 16px, so labels sit 24px apart instead of 32px. The horizontal inset is unchanged.
- New `icon` prop on `TabNav.Item` and on `TabPanels.Item` within `TabPanels.Tabs`. It shows the icon before the label in the tab's text color, 8px apart as in `Button`, and the selected underline spans both.
- New `padding`, `paddingX`, and `paddingY` props on `TabNav` and `TabPanels.Tabs` override the tab bar's built-in padding, for tabs inside cards or containers with different padding. They accept a space token or a responsive object.
