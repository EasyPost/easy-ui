import ArrowDropDownIcon from "@easypost/easy-ui-icons/ArrowDropDown";
import ArrowDropUpIcon from "@easypost/easy-ui-icons/ArrowDropUp";
import React, { ReactNode } from "react";
import { Icon } from "../Icon";
import { classNames } from "../utilities/css";
import { ChartColor, getChartColorCss } from "./palette";
import { Sparkline, SparklineProps } from "./Sparkline";

import styles from "./StatTile.module.scss";

export type StatTileProps = {
  /** What's measured, like "Labels purchased". */
  label: ReactNode;
  /** The formatted headline value. */
  value: ReactNode;
  /** A unit after the value, like `ms` or `%`. */
  unit?: string;
  /**
   * Change against the comparison period, as a fraction: `0.124` is +12.4%.
   * Use `changeFormatter` for percentage points or absolute changes.
   */
  change?: number | null;
  /** Formats `change`. Gets the absolute value; the arrow shows direction. */
  changeFormatter?: (change: number) => string;
  /** What the change compares against, like "vs. prior 30 days". */
  comparisonLabel?: string;
  /**
   * Whether a rise is good news. Colors the change: exceptions going up is
   * bad, spend going up may be neither.
   * @default "good"
   */
  increaseIs?: "good" | "bad" | "neutral";
  /** A trend drawn under the value. */
  sparkline?: (number | null)[];
  /**
   * @default "line"
   */
  sparklineType?: SparklineProps["type"];
  /** Ties the tile to a series: colors a dot by the label and the sparkline. */
  color?: ChartColor | string;
  /** Shows placeholders while data loads. */
  loading?: boolean;
};

const percent = new Intl.NumberFormat(undefined, {
  style: "percent",
  maximumFractionDigits: 1,
});

/**
 * A `<StatTile />` is a headline number: the value, how it changed, and
 * optionally its recent trend. It's the most-used element on a dashboard.
 *
 * Change is never color alone: an arrow and the words "up" or "down"
 * (announced to assistive technology) carry the direction.
 */
export function StatTile({
  label,
  value,
  unit,
  change,
  changeFormatter = (c) => percent.format(c),
  comparisonLabel,
  increaseIs = "good",
  sparkline,
  sparklineType = "line",
  color,
  loading = false,
}: StatTileProps) {
  if (loading) {
    return (
      <div className={styles.StatTile} aria-busy="true">
        <span
          className={classNames(styles.skeleton, styles.skeletonLabel)}
          style={{ width: "50%" }}
        />
        <span
          className={classNames(styles.skeleton, styles.skeletonValue)}
          style={{ width: "70%" }}
        />
        <span
          className={classNames(styles.skeleton, styles.skeletonChange)}
          style={{ width: "40%" }}
        />
        {sparkline && (
          <span
            className={classNames(styles.skeleton, styles.skeletonSparkline)}
          />
        )}
      </div>
    );
  }

  const hasChange = typeof change === "number" && Number.isFinite(change);
  const direction =
    !hasChange || change === 0 ? "flat" : change > 0 ? "up" : "down";
  const sentiment =
    direction === "flat" || increaseIs === "neutral"
      ? "neutral"
      : (direction === "up") === (increaseIs === "good")
        ? "good"
        : "bad";

  return (
    <div className={styles.StatTile}>
      <span className={styles.label}>
        {color && (
          <span
            className={styles.dot}
            style={{ background: getChartColorCss(color) }}
            aria-hidden="true"
          />
        )}
        {label}
      </span>
      <span className={styles.value}>
        {value}
        {unit && <span className={styles.unit}>{unit}</span>}
      </span>
      {(hasChange || comparisonLabel) && (
        <span className={styles.changeRow}>
          {hasChange && (
            <span
              className={classNames(
                styles.change,
                styles[sentiment as "good" | "bad" | "neutral"],
              )}
            >
              {direction !== "flat" && (
                <Icon
                  symbol={
                    direction === "up" ? ArrowDropUpIcon : ArrowDropDownIcon
                  }
                  size="sm"
                />
              )}
              <span className={styles.visuallyHidden}>
                {direction === "up"
                  ? "Up "
                  : direction === "down"
                    ? "Down "
                    : "No change, "}
              </span>
              {changeFormatter(Math.abs(change))}
            </span>
          )}
          {comparisonLabel && (
            <span className={styles.comparison}>{comparisonLabel}</span>
          )}
        </span>
      )}
      {sparkline && (
        <span className={styles.sparkline}>
          <Sparkline
            data={sparkline}
            type={sparklineType}
            color={color ?? "categorical.1"}
            height={36}
          />
        </span>
      )}
    </div>
  );
}
