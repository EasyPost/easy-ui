---
"@easypost/easy-ui": minor
---

feat: refine `TabNav` and `TabPanels` tabs, and add icon and padding props

- The tab bar is tighter: 39px tall instead of 41px, and labels sit 24px apart instead of 32px. The labels' horizontal inset is unchanged.
- The selected underline is 2px instead of 1px, so it's easier to see, and spans the tab's fill, 4px past the label on each side. It slides with a firmer ease-out curve. When selecting a tab scrolls the bar, the scroll now moves in step with the underline instead of jumping, so the underline follows one smooth path. Neither animates when reduced motion is requested.
- Hovered and selected tabs show a subtle rounded fill, a 5% tint of `neutral.800` on hover and a 3% tint of the selected color when selected, light enough that the underline carries the selection, framing the label with 4px on each side. The color and fill ease over 100ms, and don't animate when reduced motion is requested.
- The focus ring is drawn inside the tab, matching the fill, so the scrolling tab bar can't clip it.
- Disabled tabs use `neutral.300` text, matching `Menu`, instead of 50% opacity.
- When tabs overflow, the faded edges become buttons that scroll the bar for pointer users. They're hidden from assistive technology and the keyboard, since focused and selected tabs already scroll themselves into view.
- New `icon` prop on `TabNav.Item` and on `TabPanels.Item` within `TabPanels.Tabs`. It shows a 20px icon before the label in the tab's text color, 8px apart as in `Button`, and the fill and underline span both.
- New `padding`, `paddingX`, and `paddingY` props on `TabNav` and `TabPanels.Tabs` override the tab bar's built-in padding, for tabs inside cards or containers with different padding. They accept a space token or a responsive object. The horizontal padding is measured to the first and last tabs' fills, so `paddingX="0"` puts the fills and underlines flush with the edge, with the labels 4px in.
