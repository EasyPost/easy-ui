---
"@easypost/easy-ui": minor
"@easypost/easy-ui-icons": minor
---

feat!: rename `Banner` to `MarketingBanner` and add a new `Banner` for status messages

- **Breaking:** the promotional banner moves to `@easypost/easy-ui/MarketingBanner` with the same API. Update imports from `@easypost/easy-ui/Banner`.
- `Banner` is now a composed, in-page status message: `info`, `success`, `warning`, and `error` statuses; `sm`, `md`, and `lg` sizes; independent padding; `border` and `subtleFill` styles; `Banner.Title` (visually hideable), `Banner.Description`, `Banner.PrimaryAction`, and `Banner.SecondaryAction`; an optional dismiss button; and `autoFocus`.
- Add `EmergencyHome` and `BookmarkHeart` icons.
