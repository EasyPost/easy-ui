---
"@easypost/easy-ui": minor
---

feat(Stepper): align the stepper to the updated design spec and list semantics

- Steps are 32px tall with 4px × 8px padding and `subtitle2` (13px medium) labels. Indicators are 24px in both orientations.
- Steps are numbered. The current step is a filled `primary.500` circle with a white number, upcoming steps are an outlined `neutral.600` circle with the number inside, and completed steps switch to an outlined check in `primary.900`. Numbers are decorative; the ordered list conveys position to assistive technology.
- Upcoming steps move from `neutral.500` to `neutral.600`, so their labels and numbers meet WCAG AA contrast on white (neutral.500 was 3.66:1).
- Connectors are 1px lines in both orientations, replacing the horizontal chevron. Horizontal lines are 16px long. Vertical lines are 24px, centered under the indicator, with no gaps between steps. Upcoming connectors are a subdued `neutral.200` (`neutral.400` on `inverse`). The line after a completed step is `primary.300` (white on `inverse`) to show progress.
- New `variant="simple"` shows the numbered indicators only. Labels stay available as each step's accessible name.
- New `accessibilityLabel` (default "Progress") labels the stepper.
- New `completedLabel` (default "completed") sets the visually hidden text announced after a completed step's label. Override it to localize.
- Steppers render as an `<ol role="list">` of `<li>` steps. The explicit role keeps list semantics in WebKit, which drops them from unstyled lists. The active step has `aria-current="step"`, and separators are hidden from assistive technology.
- Horizontal labels on small screens are now visually hidden instead of `display: none`, so those steps keep an accessible name.

**Breaking:** these DOM changes can break consumer tests and styles.

- The root is an `<ol>` instead of `HorizontalStack`/`VerticalStack`, so selectors or tests targeting those stack classes no longer match.
- Unreachable steps (not active, complete, or accessible) render as plain text instead of `<button disabled>`. Queries for `role="button"` on them and `toBeDisabled()` assertions fail. DOM props like `id` and `aria-*` are still applied.
- Completed steps' accessible names gain ", completed" (or your `completedLabel`), so exact-name queries like `getByRole("button", { name: "Addresses" })` stop matching. Use a regex or include the suffix.
- A step that isn't complete includes its number in its `textContent`, so `toHaveTextContent("Addresses")` with an exact match, or Cypress `have.text`, fails. Match on the label element or use a partial match.
