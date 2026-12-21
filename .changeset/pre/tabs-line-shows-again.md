---
"@easypost/easy-ui": patch
---

fix(Tabs): show the line under TabNav and TabPanels again

Since alpha.164, the tab list's white background covered the line under the tabs, so it only showed under a scrolled bar's faded edges. The background now stops inside the list's see-through border, so the line shows across the whole bar.
