---
"@easypost/easy-ui": minor
---

feat(Tabs): Primer-style sizing, neutral labels, and a masked scroll fade

- Tabs are 32px tall with 6px of side padding and 12px between them, so labels stay 24px apart. The bar is 46px, with 8px above the tabs and 6px down to the underline. By default labels still sit 16px from the edge.
- Labels are `neutral.800` and medium weight at rest. Hovered and selected labels are `neutral.900`, and the selected label is semibold. A hidden semibold copy reserves each text label's width, so selecting a tab doesn't shift its neighbors.
- Only hovered tabs get a fill. The selected tab no longer has one, so the underline carries the selection.
- Tabs fade out under a mask at an edge with more tabs scrolled past it. The bar's border stays continuous, and the scroll chevrons have no backdrop. This replaces the edge shadow and removes the `edge-shadow-left`, `edge-shadow-right`, and `edge-shadow-opacity` component tokens.
- `paddingX` measures to the hover fills, which now extend 6px past their labels.
- `TabNav` and `TabPanels.Tabs` take `paddingTop`, which takes precedence over `paddingY` and `padding`, as in `Box`.
