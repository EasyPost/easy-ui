import React from "react";
import { useCalendarGrid } from "react-aria";
import { CalendarState, RangeCalendarState } from "react-stately";
import { CalendarDate, isSameMonth } from "@internationalized/date";
import { Text } from "../Text";
import { CalendarCell } from "./CalendarCell";
import { transitionClassName } from "./CalendarHeader";
import type { MonthTransition } from "./CalendarBase";
import styles from "./CalendarGrid.module.scss";

/**
 * Every month shows the most weeks any month can span, so the calendar keeps
 * its height as it pages. A popover opened above its field would otherwise
 * move its previous and next buttons out from under the pointer.
 */
const WEEKS_SHOWN = 6;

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
  const { gridProps, headerProps, weekDays } = useCalendarGrid(
    {
      startDate,
      endDate: startDate.add({ months: 1 }).subtract({ days: 1 }),
      weekdayStyle,
    },
    state,
  );

  return (
    <table {...gridProps} className={styles.CalendarGrid}>
      <thead {...headerProps} className={styles.CalendarGridHeader}>
        <tr>
          {weekDays.map((day, index) => (
            // eslint-disable-next-line @eslint-react/no-array-index-key -- narrow weekday labels repeat (e.g. two "T"s)
            <th key={index}>
              <Text variant="caption" color="neutral.600">
                {day}
              </Text>
            </th>
          ))}
        </tr>
      </thead>
      <tbody className={transitionClassName(transition)}>
        {[...new Array(WEEKS_SHOWN).keys()].map((weekIndex) => (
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
