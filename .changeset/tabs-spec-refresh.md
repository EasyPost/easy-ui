---
"@easypost/easy-ui": minor
---

feat: add `icon` and padding props to `TabNav` and `TabPanels` tabs

- New `icon` prop on `TabNav.Item` and on `TabPanels.Item` within `TabPanels.Tabs`. It shows the icon before the label in the tab's text color, 8px apart as in `Button`, and the selected underline spans both.
- New `padding`, `paddingX`, and `paddingY` props on `TabNav` and `TabPanels.Tabs` override the tab bar's built-in padding, for tabs inside cards or containers with different padding. They accept a space token or a responsive object. The default padding is unchanged.
