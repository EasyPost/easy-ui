---
"@easypost/easy-ui": minor
---

feat(Stepper): align the stepper to the updated design spec and list semantics

- Steps are 32px tall with 4px × 8px padding and `subtitle2` (13px medium) labels. Status icons are 24px in both orientations.
- Each state has its own icon. Completed steps show an outlined check in `primary.900`, the current step a radio-checked icon in `primary.500`, and upcoming steps an outlined circle in `neutral.500`.
- Connectors are a subdued `neutral.300` (`neutral.400` on `inverse`). Horizontal steppers use a 24px chevron. Vertical steppers use a 1px line centered under the icon, with no gaps between steps.
- New `variant="simple"` shows status icons only. Labels stay available as each step's accessible name.
- New `accessibilityLabel` (default "Progress") labels the stepper.
- Steppers now render as an `<ol>` of `<li>` steps. The active step has `aria-current="step"`, completed steps announce ", completed", and separators are hidden from assistive technology.
- Horizontal labels on small screens are now visually hidden instead of `display: none`, so those steps keep an accessible name.
