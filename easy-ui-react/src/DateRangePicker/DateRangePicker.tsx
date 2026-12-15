import React, { ReactNode } from "react";
import {
  useDateRangePicker,
  DateValue,
  MappedDateValue,
  RangeValue,
} from "react-aria";
import { useDateRangePickerState } from "react-stately";
import { toCalendar, toCalendarDate } from "@internationalized/date";
import { RangeCalendar } from "../RangeCalendar";
import { DatePickerBase } from "../DatePicker/DatePickerBase";
import { NecessityIndicator } from "../InputField";
import { useMediaQuery } from "../utilities/useMediaQuery";
import { DateRangePreset, DateRangePresets } from "./DateRangePresets";
import styles from "./DateRangePicker.module.scss";

export type { DateRangePreset };

// Two months take about 626px with the popover's padding. From the md
// breakpoint, 640px, they'd overflow until the viewport left room on
// either side, so they wait until 720px.
const twoMonthsMediaQuery = "(min-width: 720px)";

export type DateRangePickerProps = {
  /**
   * Accessibility label for input field.
   */
  "aria-label"?: string;
  /**
   * The content to display as the label.
   */
  label?: string;
  /**
   * The default value (uncontrolled).
   */
  defaultValue?: RangeValue<DateValue> | null;
  /**
   * The current value (controlled).
   */
  value?: RangeValue<DateValue> | null;
  /**
   * Handler that is called when the value changes.
   */
  onChange?: (value: RangeValue<MappedDateValue<DateValue>> | null) => void;
  /**
   * The minimum allowed date that a user may select.
   */
  minValue?: DateValue;
  /**
   * The maximum allowed date that a user may select.
   */
  maxValue?: DateValue;
  /**
   * Whether the input is disabled.
   */
  isDisabled?: boolean;
  /**
   * Whether user input is required before form submission. Marks the label
   * as required.
   * @default false
   */
  isRequired?: boolean;
  /**
   * How the label marks whether the input is required. `"icon"` shows a `*`
   * on required inputs; `"label"` shows "(required)" or "(optional)".
   * @default icon
   */
  necessityIndicator?: NecessityIndicator;
  /**
   * Whether the input value is invalid.
   */
  isInvalid?: boolean;
  /**
   * An error message to display when the selected value is invalid.
   */
  errorMessage?: ReactNode;
  /**
   * Callback that is called for each date of the calendar. If
   * it returns true, then the date is unavailable.
   */
  isDateUnavailable?: (date: DateValue) => boolean;
  /**
   * Ranges the user can select in one press, listed beside the calendar
   * on large screens and above it on smaller ones,
   * such as "Last 7 days". Selecting one shows it in the calendar, which
   * stays open. The preset matching the current value shows as
   * selected.
   */
  presets?: DateRangePreset[];
  /**
   * The size of the DateRangePicker: 32px (`sm`), 40px (`md`), or 48px
   * (`lg`) tall, matching other fields. A `sm` picker opens a small calendar.
   * @default md
   */
  size?: "sm" | "md" | "lg";
};

/**
 * A `DateRangePicker` has a `DateField` and a calendar popover
 * to allow users to enter or select a date.
 *
 * @remarks
 * Use a DateRangePicker when you want to provide a view that
 * allows the users to select a date.
 *
 * @example
 * _Standalone:_
 * ```tsx
 * import { DateRangePicker } from "@easypost/easy-ui/DateRangePicker";
 *
 * function PageWithDateRangePicker() {
 *   return <DateRangePicker />;
 * }
 * ```
 *
 * @example
 * _Controlled:_
 * ```tsx
 * import { DateRangePicker } from "@easypost/easy-ui/DateRangePicker";
 *
 * function PageWithDateRangePicker() {
 *   const [date, setDate] = React.useState(null);
 *   return (
 *      <DateRangePicker value={date} onChange={setDate}
 *      aria-label="Date picker" />
 *    );
 * }
 * ```
 */
export function DateRangePicker(props: DateRangePickerProps) {
  const {
    label,
    size = "md",
    isDisabled,
    isInvalid,
    isRequired,
    necessityIndicator,
    errorMessage,
    "aria-label": ariaLabel,
    presets,
  } = props;
  // Two months side by side from 720px up, so a range across a
  // month boundary is visible at once
  const showsTwoMonths = useMediaQuery(twoMonthsMediaQuery);
  const datePickerRef = React.useRef(null);
  const state = useDateRangePickerState(props);
  const {
    groupProps,
    labelProps,
    startFieldProps,
    endFieldProps,
    buttonProps,
    dialogProps,
    calendarProps,
  } = useDateRangePicker(props, state, datePickerRef);

  const triggerProps = {
    datePickerRef,
    buttonProps,
    groupProps,
    startFieldProps,
    endFieldProps,
    isDisabled,
    size,
    isInvalid,
    errorMessage: errorMessage || calendarProps.errorMessage,
  };
  const overlayProps = { dialogProps };
  const { start, end } = state.value;
  const selectedRange = start && end ? { start, end } : null;
  // When the picker is invalid, its error shows under the field, so the
  // calendar stays valid rather than repeating it
  const hasPresets = !!presets && presets.length > 0;
  const calendar = (
    <RangeCalendar
      {...calendarProps}
      // With presets, leaving a half-chosen range for one drops the range
      // rather than finishing it at the last hovered day
      {...(hasPresets && { commitBehavior: "reset" })}
      visibleMonths={showsTwoMonths ? 2 : 1}
      isInvalid={false}
      size={size === "sm" ? "sm" : "md"}
    />
  );

  return (
    <DatePickerBase
      labelProps={labelProps}
      triggerProps={triggerProps}
      overlayProps={overlayProps}
      state={state}
      label={label}
      isRequired={isRequired}
      necessityIndicator={necessityIndicator}
      aria-label={ariaLabel}
    >
      {hasPresets ? (
        <div className={styles.withPresets}>
          <DateRangePresets
            presets={presets}
            value={selectedRange}
            onSelect={(value) => {
              // In the type of the picker's value, keeping any time and
              // time zone, so a preset doesn't change what onChange gets
              const { start, end } = state.value;
              state.setValue({
                start: toValueType(value.start, start ?? end),
                end: toValueType(value.end, end ?? start),
              });
            }}
          />
          {calendar}
        </div>
      ) : (
        calendar
      )}
    </DatePickerBase>
  );
}

/**
 * A preset's day in the calendar and type of `like`, such as a
 * `ZonedDateTime`, keeping its time and time zone.
 */
function toValueType(date: DateValue, like: DateValue | null) {
  if (!like) {
    return date;
  }
  const day = toCalendar(toCalendarDate(date), like.calendar);
  return like.set({
    era: day.era,
    year: day.year,
    month: day.month,
    day: day.day,
  });
}
