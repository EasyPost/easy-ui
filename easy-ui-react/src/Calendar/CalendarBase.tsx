import React, {
  ReactNode,
  HTMLAttributes,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AriaButtonProps, DateValue, VisuallyHidden } from "react-aria";
import {
  CalendarDate,
  startOfMonth,
  toCalendar,
  toCalendarDate,
} from "@internationalized/date";
import { VerticalStack } from "../VerticalStack";
import { Text } from "../Text";
import { CalendarState, RangeCalendarState } from "react-stately";
import { RefObject } from "@react-types/shared";
import { CalendarHeader, CalendarNavigation } from "./CalendarHeader";
import { CalendarGrid } from "./CalendarGrid";
import { classNames, variationName } from "../utilities/css";
import { CalendarSize, CalendarSizeContext } from "./CalendarSizeContext";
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
   * The number of months shown side by side, a whole number of at least 1.
   * The previous and next buttons move one month at a time. When the
   * keyboard moves focus past the visible months, the focused day's month
   * comes first, or last when moving back, so the view can move by more
   * than a month.
   * @default 1
   */
  visibleMonths?: number;
  /**
   * The size of the days and header. `"sm"` pairs with small fields and
   * buttons, such as a small `<DatePicker />`.
   * @default "md"
   */
  size?: CalendarSize;
};

/**
 * `visibleMonths` as a whole number of at least 1, so a stray 0 or
 * fraction still renders a month.
 */
export function getVisibleMonths(visibleMonths: number | undefined) {
  return visibleMonths !== undefined && Number.isFinite(visibleMonths)
    ? Math.max(1, Math.floor(visibleMonths))
    : 1;
}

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
  size?: CalendarSize;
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
    size = "md",
  } = props;
  const visibleMonths = getVisibleMonths(props.visibleMonths);
  useShowSelection(state);
  const transition = useMonthTransition(state.visibleRange.start);
  const months = [...new Array(visibleMonths).keys()].map((index) =>
    state.visibleRange.start.add({ months: index }),
  );

  return (
    <CalendarSizeContext.Provider value={size}>
      <VerticalStack gap="1">
        <div
          {...calendarProps}
          className={classNames(
            styles.Calendar,
            styles[variationName("size", size)],
          )}
          data-calendar-size={size}
          ref={calendarRef}
        >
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
    </CalendarSizeContext.Provider>
  );
}

/**
 * When the selection changes from outside the calendar, such as by a preset
 * or a controlled value, pages to it if it isn't already in view, with the
 * month it starts in first. Choosing days in the calendar leaves the months
 * where they are.
 */
function useShowSelection(state: CalendarState | RangeCalendarState) {
  const { value } = state;
  const selected = value && "start" in value ? value.start : value;
  // In the calendar system the months are shown in, which for a range can
  // differ from its value's
  const selectedStart = selected
    ? toCalendar(toCalendarDate(selected), state.visibleRange.start.calendar)
    : null;
  const selectedKey = selectedStart?.toString();
  const visibleStartKey = state.visibleRange.start.toString();
  // A range that had an anchor on the previous render was just finished in
  // the calendar, so the months stay where the user left them
  const anchorDate = "anchorDate" in state ? state.anchorDate : null;
  const previousAnchorRef = useRef(anchorDate);
  // Paging back to an earlier selection, which can take more than one step
  const pagingBackRef = useRef<{
    firstMonth: CalendarDate;
    day: CalendarDate;
  } | null>(null);

  // Focusing a later day puts its month first, so paging forward is one
  // step. Focusing an earlier day puts its month last, so paging back aims
  // a later day at the last month, or steps back a month at a time when
  // the selection's month is already partly in view. Each step runs before
  // paint, so only the final months show, sliding in once.
  const stepBack = () => {
    const target = pagingBackRef.current;
    if (!target) {
      return;
    }
    const firstVisible = state.visibleRange.start;
    if (target.firstMonth.compare(firstVisible) >= 0) {
      pagingBackRef.current = null;
      state.setFocusedDate(target.day);
      return;
    }
    // At minValue the months can't move back, so the paging ends there
    if (state.isPreviousVisibleRangeInvalid()) {
      pagingBackRef.current = null;
      return;
    }
    const extraMonths = (state.visibleDuration.months ?? 1) - 1;
    const lastMonth = target.firstMonth.add({ months: extraMonths });
    if (lastMonth.compare(firstVisible) < 0) {
      state.setFocusedDate(lastMonth);
    } else {
      state.focusPreviousPage();
    }
  };

  useLayoutEffect(() => {
    if (!selectedStart || previousAnchorRef.current) {
      return;
    }
    if (selectedStart.compare(state.visibleRange.end) > 0) {
      state.setFocusedDate(selectedStart);
    } else if (selectedStart.compare(state.visibleRange.start) < 0) {
      pagingBackRef.current = {
        firstMonth: startOfMonth(selectedStart),
        day: selectedStart,
      };
      stepBack();
    }
    // Runs when the selected day changes, not when the visible months do,
    // so paging away from the selection still works
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey]);

  // Continues paging back once the previous step has moved the months
  useLayoutEffect(() => {
    stepBack();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleStartKey]);

  // Runs after the effects above, so they see the previous render's anchor
  useLayoutEffect(() => {
    previousAnchorRef.current = anchorDate;
  });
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
