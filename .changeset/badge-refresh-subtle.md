---
"@easypost/easy-ui-react": minor
---

feat(Badge): align badge visuals to the updated design spec and add `emphasis`

- Badge text now uses the `subtitle2` type style (13px)
- Icon badges render a 16px icon with 8px horizontal padding
- Success badges use a darker green (positive.700) with white text for legible contrast
- Light-tone text uses each variant's own 900 shade, and the warning light tone uses `warning.100`
- New `emphasis` prop; `subtle` renders the primary segment in the variant's light tone, one shade darker when paired with an icon or secondary label; `strong` renders every segment in the variant's darkest tone, with the primary segment one shade lighter on two-segment badges
