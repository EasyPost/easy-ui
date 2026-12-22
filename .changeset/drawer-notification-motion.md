---
"@easypost/easy-ui": minor
---

feat(Drawer, Notification): animate with CSS keyframes and React Aria's exit animation hooks, as Modal and the popups do, in place of `react-transition-group`. Both now honor `prefers-reduced-motion` (fade without moving) and use the `motion.easing.*` tokens. The drawer's open and close are staggered like Modal's, with a 250ms enter and 150ms exit; the `--ezui-c-drawer-animation-duration` custom property is replaced by `--ezui-c-drawer-enter-duration` and `--ezui-c-drawer-exit-duration`. Notifications enter in `motion.duration.medium` and leave in `motion.duration.fast`. A closing drawer or leaving notification is `inert`, and the drawer keeps the page's scroll locked until its exit finishes. `react-transition-group` is no longer a dependency. An animation interrupted partway, by closing a drawer, modal, or notification before it finishes entering or reopening one mid-exit, now continues from where it was instead of jumping
