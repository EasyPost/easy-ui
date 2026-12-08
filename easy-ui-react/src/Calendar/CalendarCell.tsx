import React from "react";
import { has } from "lodash";
import { useCalendarCell, useLocale } from "react-aria";
import { CalendarState, RangeCalendarState } from "react-stately";
import {
  CalendarDate,
  isSameDay,
  isToday,
  getDayOfWeek,
} from "@internationalized/date";
import { classNames } from "../utilities/css";

import styles from "./CalendarCell.module.scss";

export type CalendarCellProps = {
  state: CalendarState | RangeCalendarState;
  /**
   * The date that this cell represents.
   */
  date: CalendarDate;
  /**
   * Whether the date falls outside the month its grid shows.
   * @default false
   */
  isOutsideMonth?: boolean;
};

export function CalendarCell({
  state,
  date,
  isOutsideMonth = false,
}: CalendarCellProps) {
  const ref = React.useRef(null);
  const { locale } = useLocale();
  const {
    cellProps,
    buttonProps,
    isSelected,
    isDisabled,
    isUnavailable,
    formattedDate,
  } = useCalendarCell({ date }, state, ref);
  const isRangeCalendar = has(state, "highlightedRange");
  const highlightedRange = isRangeCalendar
    ? (state as RangeCalendarState).highlightedRange
    : null;
  const isNextMonth = date.compare(state.visibleRange.end) > 0;
  const isPreviousMonth = date.compare(state.visibleRange.start) < 0;

  const handleMonthNavigation = (e: React.MouseEvent<HTMLDivElement>) => {
    // Handle month navigation for dates outside current month
    if (
      isNextMonth &&
      !isUnavailable &&
      !state.isDisabled &&
      !state.isReadOnly
    ) {
      state.focusNextPage();
    } else if (
      isPreviousMonth &&
      !isUnavailable &&
      !state.isDisabled &&
      !state.isReadOnly
    ) {
      state.focusPreviousPage();
    }

    // Call react-aria's onClick handler to properly handle date selection
    if (buttonProps.onClick) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      buttonProps.onClick(e as any);
    }
  };

  // A range, including one still being chosen, shows as a band behind its
  // days. The band starts and ends at the range's ends, and breaks at the
  // ends of each week and month.
  const isRangeStart =
    !!highlightedRange && isSameDay(date, highlightedRange.start);
  const isRangeEnd =
    !!highlightedRange && isSameDay(date, highlightedRange.end);
  const isInRange = isRangeCalendar && isSelected;
  const isRangeMiddle = isInRange && !isRangeStart && !isRangeEnd;
  const isSingleDayRange = isRangeStart && isRangeEnd;
  const dayOfWeek = getDayOfWeek(date, locale);
  const isRowStart = dayOfWeek === 0 || date.day === 1;
  const isRowEnd =
    dayOfWeek === 6 || date.day === date.calendar.getDaysInMonth(date);
  const joinsNextDay = isInRange && isRangeStart && !isRangeEnd && !isRowEnd;
  const joinsPreviousDay =
    isInRange && isRangeEnd && !isRangeStart && !isRowStart;

  return (
    <td {...cellProps} className={styles.CellContainer}>
      <div
        className={classNames(
          styles.band,
          isRangeMiddle && styles.rangeMiddle,
          isRangeMiddle && isRowStart && styles.roundedStart,
          isRangeMiddle && isRowEnd && styles.roundedEnd,
          joinsNextDay && styles.rangeStart,
          joinsPreviousDay && styles.rangeEnd,
        )}
      >
        <div
          {...buttonProps}
          ref={ref}
          className={classNames(
            styles.CalendarCell,
            isToday(date, state.timeZone) && styles.isToday,
            isSelected && styles.isSelected,
            isRangeMiddle && styles.isRangeMiddle,
            joinsNextDay && !isSingleDayRange && styles.joinsNextDay,
            joinsPreviousDay && !isSingleDayRange && styles.joinsPreviousDay,
            (state.isDisabled || isDisabled) && styles.isDisabled,
            isUnavailable && styles.isUnavailable,
            state.isReadOnly && styles.isReadOnly,
            isOutsideMonth && styles.isOutsideCurrentMonth,
          )}
          onClick={handleMonthNavigation}
        >
          {formattedDate}
        </div>
      </div>
    </td>
  );
}
