---
"@easypost/easy-ui": patch
---

fix(Menu): drop the browser's default focus ring around `Menu` and `Select` lists opened by pointer. OverlayScrollbars passes the list's focus on to its scroll viewport, which the browser then outlined in blue; the focused item's highlight remains the indicator.
