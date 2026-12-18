---
"@easypost/easy-ui": patch
---

fix(Modal): give a modal reopened while it animates closed fresh content

A modal closed and opened again within its exit animation stayed mounted, so its content kept the state it set up during the last opening (a form could reopen holding the item just saved). `Modal.Trigger` and `ModalContainer` now remount the modal's content on each opening, while the surface animates straight back open.
