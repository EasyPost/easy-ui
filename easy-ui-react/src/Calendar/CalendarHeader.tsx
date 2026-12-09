import React from "react";
import { CalendarState, RangeCalendarState } from "react-stately";
import { AriaButtonProps, useDateFormatter } from "react-aria";
import { CalendarDate } from "@internationalized/date";
import ChevronRight400 from "@easypost/easy-ui-icons/ChevronRight400";
import { Text } from "../Text";
import { Icon } from "../Icon";
import { useCalendarSize } from "./CalendarSizeContext";
import { UnstyledButton } from "../UnstyledButton";
import { classNames } from "../utilities/css";
import type { MonthTransition } from "./CalendarBase";

import styles from "./Calendar.module.scss";

export type CalendarHeaderProps = {
  state: CalendarState | RangeCalendarState;
  /**
   * The first day of the month the header titles.
   */
  startDate: CalendarDate;
  /**
   * Which way the months last moved.
   */
  transition: MonthTransition;
};

/**
 * The month and year above one month's grid.
 */
export function CalendarHeader({
  state,
  startDate,
  transition,
}: CalendarHeaderProps) {
  const monthDateFormatter = useDateFormatter({
    month: "long",
    year: "numeric",
    timeZone: state.timeZone,
  });
  const size = useCalendarSize();
  const title = monthDateFormatter.format(startDate.toDate(state.timeZone));

  return (
    <div
      className={classNames(styles.caption, transitionClassName(transition))}
    >
      <Text
        variant={size === "sm" ? "subtitle2" : "subtitle1"}
        color="neutral.000"
      >
        {title}
      </Text>
    </div>
  );
}

export type CalendarNavigationProps = {
  /**
   * Props for the previous button.
   */
  prevButtonProps: AriaButtonProps;
  /**
   * Props for the next button.
   */
  nextButtonProps: AriaButtonProps;
};

/**
 * The previous and next buttons, at the end of the first row of captions.
 */
export function CalendarNavigation({
  prevButtonProps: {
    onFocusChange: _onFocusChangePrevButton,
    ...restPrevButtonProps
  },
  nextButtonProps: {
    onFocusChange: _onFocusChangeNextButton,
    ...restNextButtonProps
  },
}: CalendarNavigationProps) {
  const iconSize = useCalendarSize() === "sm" ? "sm" : "md";
  return (
    <div className={styles.navigation}>
      <UnstyledButton
        {...restPrevButtonProps}
        className={classNames(styles.navigationButton, styles.previous)}
      >
        <Icon symbol={ChevronRight400} size={iconSize} />
      </UnstyledButton>
      <UnstyledButton
        {...restNextButtonProps}
        className={styles.navigationButton}
      >
        <Icon symbol={ChevronRight400} size={iconSize} />
      </UnstyledButton>
    </div>
  );
}

export function transitionClassName(transition: MonthTransition) {
  if (transition === "next") {
    return styles.enterNext;
  }
  if (transition === "previous") {
    return styles.enterPrevious;
  }
  return undefined;
}
