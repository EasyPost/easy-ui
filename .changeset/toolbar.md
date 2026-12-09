---
"@easypost/easy-ui": minor
---

feat: add `Toolbar`, which groups filters, search, and actions into one card with flush controls and shared dividers. `Toolbar.Button` is a quiet button sized to the toolbar, and `Toolbar.Item` sizes a control within it. Easy UI fields drop their own border, corners, and focus halo inside a toolbar, so they compose without extra props. Left and Right arrows move between controls, leaving a text field only when the caret is at its start or end.
