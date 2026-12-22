import React, { ReactNode } from "react";
import { ChartColor, getChartColorCss } from "./palette";

import styles from "./InlineBar.module.scss";

export type InlineBarProps = {
  value: number;
  /** The value of a full bar, usually the largest value in the column. */
  max: number;
  /** The value as text, shown beside the bar. */
  label?: ReactNode;
  /**
   * @default "categorical.1"
   */
  color?: ChartColor | string;
};

/**
 * An `<InlineBar />` puts a bar behind a number in a table cell, so a
 * column of values can be compared at a glance.
 *
 * The bar is decorative; the label carries the value.
 */
export function InlineBar({
  value,
  max,
  label,
  color = "categorical.1",
}: InlineBarProps) {
  const fraction = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  return (
    <span className={styles.InlineBar}>
      <span className={styles.track} aria-hidden="true">
        <span
          className={styles.fill}
          style={{
            width: `${fraction * 100}%`,
            background: getChartColorCss(color),
          }}
        />
      </span>
      {label !== undefined && <span className={styles.label}>{label}</span>}
    </span>
  );
}
