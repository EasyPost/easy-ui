---
"@easypost/easy-ui": minor
---

feat(MultiSelect): build on React Aria's multi-select `ComboBox`

- Selecting an option keeps the dropdown open, so several can be picked in a row. Selected options show a check, and selecting one again removes it.
- **Drop `disabledKeys={selectedItems.map((item) => item.key)}`**, which the docs used to recommend. Selected options no longer need it, and keeping it now stops users deselecting from the list. Use `disabledKeys` only for options that can't be selected.
- The dropdown matches `ComboBox` and `Select`: the same surface, sizing, and options. `MultiSelect.Option` takes its text as `children` and styles it, and gains `description` and `iconAtStart`.
- **Type break:** `MultiSelect.Option`'s props now match `ComboBox.Option`'s: `id`, `aria-label`, `children`, `description`, `iconAtStart`, `textValue`, and `isDisabled`. The rest of React Aria's `ListBoxItemProps`, such as `onAction`, `href`, `value`, and `className`, are no longer accepted.
- `MultiSelect.OptionText` is deprecated and now renders its children as they are. Pass the text to `MultiSelect.Option` directly.
- The input is described by the selected pills, and the dropdown button is labeled by React Aria.
