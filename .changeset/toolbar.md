---
"@easypost/easy-ui": minor
---

feat: add `Toolbar`, which groups the filters, search, and actions above a data grid into cards of flush controls with shared dividers

- Easy UI fields drop their own border, corners, and focus halo inside a toolbar, so they compose without extra props. A field's focus and hover borders stay inside its own segment.
- `Toolbar.Button` is a quiet button sized to the toolbar, and `Toolbar.Menu` is an icon button that opens a menu of extra actions.
- `Toolbar.Group` splits a toolbar into cards on one row, which wrap whole when the row runs out of room. `isExpanded` takes the remaining width, and `isExpandedWhenAlone` fills a line the group has to itself. A group of groups has no card of its own; its cards and slots wrap together.
- `Toolbar.Item` sizes a control, `Toolbar.Row` keeps controls together on one row when their card stacks, and `Toolbar.Slot` puts any other content, such as a result count, into the layout.
- `orientation` on `Toolbar` and `Toolbar.Group` sets whether a card is a row or a stack at each breakpoint. Without it, a card with a field stacks below `md`. `width` on `Item`, `Group`, `Row`, and `Slot` takes any CSS length, or one per breakpoint.
- A card wider than its container scrolls sideways, with its scrollbar hidden and its edges faded while there's more past them.
- Left and Right arrows move between controls, leaving a text field only when the caret is at its start or end. Each control is also its own Tab stop.
