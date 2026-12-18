---
"@easypost/easy-ui": minor
---

feat(MultiSelect): build on React Aria's multi-select `ComboBox`

- Selecting an option keeps the dropdown open, so several can be picked in a row. Selected options show a check, and selecting one again removes it, so selected options no longer need to be passed as `disabledKeys`.
- The dropdown matches `ComboBox` and `Select`: the same surface, sizing, and options. `MultiSelect.Option` takes its text as `children` and styles it, and gains `description` and `iconAtStart`. `MultiSelect.OptionText` is deprecated and now renders its children as they are.
- The input is described by the selected pills, and the dropdown button is labeled by React Aria.
