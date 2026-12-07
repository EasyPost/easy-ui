---
"@easypost/easy-ui": minor
---

feat(Stepper): align the stepper to the updated design spec and list semantics

- Steps are 32px tall with 4px × 8px padding and `subtitle2` (13px medium) labels. Status icons are 24px in both orientations.
- Each state has its own icon. Completed steps show an outlined check in `primary.900`, the current step a radio-checked icon in `primary.500`, and upcoming steps an outlined circle in `neutral.500`.
- Connectors are 1px lines in both orientations, replacing the horizontal chevron. Horizontal lines are 16px long. Vertical lines are 24px, centered under the icon, with no gaps between steps. Upcoming connectors are a subdued `neutral.200` (`neutral.400` on `inverse`). The line after a completed step is `primary.300` (white on `inverse`) to show progress.
- New `variant="simple"` shows status icons only. Labels stay available as each step's accessible name.
- Steps that can't be reached (not active, complete, or accessible) now render as plain text instead of disabled buttons.
- New `accessibilityLabel` (default "Progress") labels the stepper.
- Steppers now render as an `<ol>` of `<li>` steps. The active step has `aria-current="step"`, completed steps announce ", completed", and separators are hidden from assistive technology.
- Horizontal labels on small screens are now visually hidden instead of `display: none`, so those steps keep an accessible name.
