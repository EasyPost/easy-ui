---
"@easypost/easy-ui": patch
---

fix(Modal): keep a closing modal as it closed, and give a reopened one fresh content

A modal closed and opened again within its exit animation stayed mounted, so its content kept the state it set up during the last opening (a form could reopen holding the item just saved). `Modal.Trigger` and `ModalContainer` now remount the modal's content on each opening, while the surface animates straight back open.

A closing `Modal.Trigger` modal also now shows what it showed when it closed, as `ModalContainer`'s already did, so what the parent changes on close (clearing the item being edited, or a pending flag turning false) no longer shows in the modal as it animates out. Content that reads changing state through its own hooks or context still re-renders as it closes.
