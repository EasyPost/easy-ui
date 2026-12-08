import React from "react";
import { DateValue, RangeValue } from "react-aria";
import { isSameDay } from "@internationalized/date";
import { UnstyledButton } from "../UnstyledButton";
import { classNames } from "../utilities/css";
import styles from "./DateRangePicker.module.scss";

export type DateRangePreset = {
  /**
   * The preset's name, such as "Last 7 days".
   */
  label: string;
  /**
   * The range the preset selects.
   */
  value: RangeValue<DateValue>;
};

type DateRangePresetsProps = {
  presets: DateRangePreset[];
  value: RangeValue<DateValue> | null;
  onSelect: (value: RangeValue<DateValue>) => void;
};

/**
 * Ranges a user can pick in one press, beside the calendar. Picking one
 * shows it in the calendar, leaving the calendar open to adjust it.
 */
export function DateRangePresets({
  presets,
  value,
  onSelect,
}: DateRangePresetsProps) {
  return (
    <ul className={styles.presets} aria-label="Presets">
      {presets.map((preset) => {
        const isActive = !!value && isSameRange(value, preset.value);
        return (
          <li key={preset.label}>
            <UnstyledButton
              className={classNames(
                styles.preset,
                isActive && styles.presetActive,
              )}
              // Marks the preset matching the value. Pressing it again
              // doesn't undo it, so it isn't a toggle.
              aria-current={isActive || undefined}
              onPress={() => onSelect(preset.value)}
            >
              {preset.label}
            </UnstyledButton>
          </li>
        );
      })}
    </ul>
  );
}

function isSameRange(a: RangeValue<DateValue>, b: RangeValue<DateValue>) {
  return isSameDay(a.start, b.start) && isSameDay(a.end, b.end);
}
