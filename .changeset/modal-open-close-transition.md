---
"@easypost/easy-ui": minor
---

feat(Modal): animate opening and closing. On open, the backdrop fades in and the modal slides up just behind it. On close, the modal slides down first and the backdrop fades out behind it. The modal stays mounted until its exit animation finishes (via react-aria's `useExitAnimation`). With reduced motion, the modal fades without sliding.
