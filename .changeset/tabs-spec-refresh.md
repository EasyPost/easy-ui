---
"@easypost/easy-ui": minor
---

feat: refine `TabNav` and `TabPanels` tabs, and add icon and padding props

- The tab bar is tighter: 37px tall instead of 41px, and labels sit 24px apart instead of 32px. The horizontal inset is unchanged.
- The selected underline is 2px instead of 1px, so it's easier to see. It slides with a firmer ease-out curve. When selecting a tab scrolls the bar, the scroll now moves in step with the underline instead of jumping, so the underline follows one smooth path. Neither animates when reduced motion is requested.
- Hovering a tab shows a 2px `neutral.300` underline as well as the color change. The color eases over 100ms and the underline fades in, slides when moving straight to the next tab, and fades out. Nothing animates when reduced motion is requested.
- The focus ring is drawn inside the tab so the scrolling tab bar can't clip it.
- Disabled tabs use `neutral.300` text, matching `Menu`, instead of 50% opacity.
- When tabs overflow, the faded edges become buttons that scroll the bar for pointer users. They're hidden from assistive technology and the keyboard, since focused and selected tabs already scroll themselves into view.
- New `icon` prop on `TabNav.Item` and on `TabPanels.Item` within `TabPanels.Tabs`. It shows a 20px icon before the label in the tab's text color, 8px apart as in `Button`, and the underline spans both.
- New `padding`, `paddingX`, and `paddingY` props on `TabNav` and `TabPanels.Tabs` override the tab bar's built-in padding, for tabs inside cards or containers with different padding. They accept a space token or a responsive object. The horizontal padding is measured to the first and last labels, so `paddingX="0"` puts the labels and their underlines flush with the edge. Below 4px, the scrolling bar extends past its container by the difference, so the end tabs' focus rings aren't clipped while nothing visible moves.
