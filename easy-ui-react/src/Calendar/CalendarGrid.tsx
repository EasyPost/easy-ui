import React from "react";
import { useCalendarGrid, useLocale } from "react-aria";
import { CalendarState, RangeCalendarState } from "react-stately";
import {
  CalendarDate,
  getWeeksInMonth,
  isSameMonth,
} from "@internationalized/date";
import { Text } from "../Text";
import { CalendarCell } from "./CalendarCell";
import { transitionClassName } from "./CalendarHeader";
import type { MonthTransition } from "./CalendarBase";
import styles from "./CalendarGrid.module.scss";

export type CalendarGridProps = {
  state: CalendarState | RangeCalendarState;
  /**
   * The first day of the month the grid shows.
   */
  startDate: CalendarDate;
  /**
   * Which way the months last moved.
   */
  transition?: MonthTransition;
  weekdayStyle?: "narrow" | "short" | "long";
  showDaysOutsideCurrentMonth?: boolean;
};

export function CalendarGrid({
  state,
  startDate,
  transition = null,
  weekdayStyle,
  showDaysOutsideCurrentMonth,
}: CalendarGridProps) {
  const { locale } = useLocale();
  const { gridProps, headerProps, weekDays } = useCalendarGrid(
    {
      startDate,
      endDate: startDate.add({ months: 1 }).subtract({ days: 1 }),
      weekdayStyle,
    },
    state,
  );

  // Get the number of weeks in the month so we can render the proper number of rows.
  const weeksInMonth = getWeeksInMonth(startDate, locale);
  return (
    <table {...gridProps} className={styles.CalendarGrid}>
      <thead {...headerProps} className={styles.CalendarGridHeader}>
        <tr>
          {weekDays.map((day, index) => (
            // eslint-disable-next-line @eslint-react/no-array-index-key -- narrow weekday labels repeat (e.g. two "T"s)
            <th key={index}>
              <Text variant="caption" color="primary.600">
                {day}
              </Text>
            </th>
          ))}
        </tr>
      </thead>
      <tbody className={transitionClassName(transition)}>
        {[...new Array(weeksInMonth).keys()].map((weekIndex) => (
          <tr key={weekIndex}>
            {state
              .getDatesInWeek(weekIndex, startDate)
              .map((date: CalendarDate | null, i: number) => {
                const isOutsideMonth = !!date && !isSameMonth(startDate, date);
                return date &&
                  (!isOutsideMonth || showDaysOutsideCurrentMonth) ? (
                  <CalendarCell
                    // eslint-disable-next-line @eslint-react/no-array-index-key -- cells are positional within a week
                    key={i}
                    state={state}
                    date={date}
                    isOutsideMonth={isOutsideMonth}
                  />
                ) : (
                  // eslint-disable-next-line @eslint-react/no-array-index-key -- cells are positional within a week
                  <td key={i} />
                );
              })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
