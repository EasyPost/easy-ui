---
"@easypost/easy-ui-react": minor
---

feat(Badge): align badges to the updated design spec

- Badge text now uses the `subtitle2` type style (13px)
- Icon badges render a 16px icon with 8px horizontal padding
- Light-tone text uses each variant's own 900 shade, and the warning light tone uses `warning.100`
- New `emphasis` prop (`subtle` | `default` | `strong`) covering the spec's light, solid and dark badge tones. `default` keeps today's look. `subtle` uses the variant's light tone, one shade darker on the primary segment when paired with an icon or secondary label. `strong` uses the variant's darkest tone, one shade lighter on the primary segment of two-segment badges
