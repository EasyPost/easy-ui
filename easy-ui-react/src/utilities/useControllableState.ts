import { useCallback, useState } from "react";

/**
 * State that a component's parent can control, or leave to the component.
 *
 * With `value` set, the state is controlled: it's always `value`, and setting
 * it only calls `onChange`. Without it, the state starts at `defaultValue` and
 * the component keeps it, calling `onChange` as it changes.
 *
 * @returns the current value and a setter
 */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void,
): [T, (value: T) => void] {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : ownValue;

  const setValue = useCallback(
    (next: T) => {
      if (Object.is(next, current)) {
        return;
      }
      if (!isControlled) {
        setOwnValue(next);
      }
      onChange?.(next);
    },
    [current, isControlled, onChange],
  );

  return [current, setValue];
}
