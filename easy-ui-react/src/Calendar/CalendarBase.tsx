import React, { ReactNode, HTMLAttributes, useState } from "react";
import { AriaButtonProps, DateValue, VisuallyHidden } from "react-aria";
import { CalendarDate } from "@internationalized/date";
import { VerticalStack } from "../VerticalStack";
import { Text } from "../Text";
import { CalendarState, RangeCalendarState } from "react-stately";
import { RefObject } from "@react-types/shared";
import { CalendarHeader, CalendarNavigation } from "./CalendarHeader";
import { CalendarGrid } from "./CalendarGrid";
import styles from "./Calendar.module.scss";

export type CalendarBaseStateProps = {
  /**
   * The minimum allowed date that a user may select.
   */
  minValue?: DateValue | null;
  /**
   * The maximum allowed date that a user may select.
   */
  maxValue?: DateValue | null;
  /**
   * Whether the calendar is disabled.
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Whether the calendar value is immutable.
   * @default false
   */
  isReadOnly?: boolean;
  /**
   * Callback that is called for each date of the calendar. If
   * it returns true, then the date is unavailable.
   */
  isDateUnavailable?: (date: DateValue) => boolean;
  /**
   * Whether the current selection is invalid according to application logic.
   */
  isInvalid?: boolean;
  /**
   * An error message to display when the selected value is invalid.
   */
  errorMessage?: ReactNode;
  /**
   * Display the days falling into the other months. Ignored when more than
   * one month is visible, so no day shows twice.
   * @default false
   */
  showDaysOutsideCurrentMonth?: boolean;
  /**
   * The number of months shown side by side. The previous and next buttons
   * move one month at a time.
   * @default 1
   */
  visibleMonths?: number;
};

export type MonthTransition = "next" | "previous" | null;

type CalendarBaseProps = {
  state: CalendarState | RangeCalendarState;
  isInvalid?: boolean;
  showDaysOutsideCurrentMonth?: boolean;
  visibleMonths?: number;
  errorMessage?: ReactNode;
  calendarProps: HTMLAttributes<HTMLElement>;
  nextButtonProps: AriaButtonProps;
  prevButtonProps: AriaButtonProps;
  errorMessageProps: HTMLAttributes<HTMLElement>;
  calendarRef: RefObject<HTMLDivElement | null>;
};

export function CalendarBase(props: CalendarBaseProps) {
  const {
    state,
    isInvalid,
    errorMessage,
    calendarProps,
    nextButtonProps,
    prevButtonProps,
    calendarRef,
    showDaysOutsideCurrentMonth,
    visibleMonths = 1,
  } = props;
  const transition = useMonthTransition(state.visibleRange.start);
  const months = [...new Array(visibleMonths).keys()].map((index) =>
    state.visibleRange.start.add({ months: index }),
  );

  return (
    <VerticalStack gap="1">
      <div {...calendarProps} className={styles.Calendar} ref={calendarRef}>
        <VisuallyHidden>
          <h2>{calendarProps["aria-label"]}</h2>
        </VisuallyHidden>
        <CalendarNavigation
          prevButtonProps={prevButtonProps}
          nextButtonProps={nextButtonProps}
        />
        <div className={styles.months}>
          {months.map((startDate) => (
            // Keyed by the first visible month too, so every month remounts,
            // and slides in, when the calendar pages
            <div
              key={`${state.visibleRange.start}-${startDate}`}
              className={styles.month}
            >
              <CalendarHeader
                state={state}
                startDate={startDate}
                transition={transition}
              />
              <CalendarGrid
                state={state}
                startDate={startDate}
                transition={transition}
                showDaysOutsideCurrentMonth={
                  visibleMonths === 1 && showDaysOutsideCurrentMonth
                }
              />
            </div>
          ))}
        </div>
      </div>
      {isInvalid && (
        <Text color="negative.500" variant="caption">
          {errorMessage}
        </Text>
      )}
    </VerticalStack>
  );
}

/**
 * Which way the visible months last moved, so the newly shown month can
 * slide in from that side. `null` until the months first change.
 */
function useMonthTransition(start: CalendarDate): MonthTransition {
  const [previousStart, setPreviousStart] = useState(start);
  const [transition, setTransition] = useState<MonthTransition>(null);
  if (start.compare(previousStart) !== 0) {
    setTransition(start.compare(previousStart) > 0 ? "next" : "previous");
    setPreviousStart(start);
  }
  return transition;
}
