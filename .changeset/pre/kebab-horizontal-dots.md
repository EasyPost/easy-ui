---
"@easypost/easy-ui": minor
---

feat: `KebabButton` shows three horizontal dots and is now a ghost `IconButton` in the `support` color, matching Easy UI's dismiss buttons, with a `size` (`xs` | `sm` | `md` | `lg`, default `xs`). It hovers, presses, and focuses like any other ghost `IconButton`, so its own gray hover boxes, the navy box while its menu is open, and the gray box behind it in a hovered `DataGrid` row are gone. The box stays 24px by default; the dots are drawn on a 16px grid at 2.5px so they stay legible without outweighing the thin icons beside them. `Toolbar.Menu` uses the same dots for its default icon, in place of `MoreVert`.
