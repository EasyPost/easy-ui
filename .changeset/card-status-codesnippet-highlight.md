---
"@easypost/easy-ui": patch
---

fix(Card, CodeSnippet): flagged `Card` with `status="danger"` or `status="success"` shows its left border again, using `negative.300` and `positive.300` (it pointed at `danger.300` and `success.300`, which the theme doesn't define, so the border was dropped). `CodeSnippet` now highlights code when imported on its own; before, its languages were only registered when `CodeBlock` was also loaded, so it rendered plain text and could cause hydration mismatches.
