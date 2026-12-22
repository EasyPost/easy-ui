import React, { ReactNode } from "react";
import { Text } from "../Text";

import styles from "./ChartPlaceholder.module.scss";

export type ChartSkeletonShape =
  "line" | "area" | "bar" | "barHorizontal" | "donut" | "heatmap";

const BARS = [38, 52, 45, 61, 57, 70, 64, 48, 55, 73, 66, 80].map((h, i) => ({
  offset: i * 10 + 2,
  size: h * 0.6,
}));

const ROWS = [92, 74, 63, 51, 40, 28];

function Skeleton({ shape }: { shape: ChartSkeletonShape }) {
  if (shape === "donut") {
    return (
      <svg className={styles.skeleton} viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="38" fill="none" strokeWidth="16" />
      </svg>
    );
  }
  if (shape === "barHorizontal") {
    return (
      <svg
        className={styles.skeleton}
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {ROWS.map((width, i) => (
          <rect
            key={width}
            x={0}
            y={i * 10 + 2}
            width={width}
            height={6}
            rx={1}
          />
        ))}
      </svg>
    );
  }
  if (shape === "heatmap") {
    return (
      <svg
        className={styles.skeleton}
        viewBox="0 0 120 49"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {Array.from({ length: 7 }, (_, row) =>
          Array.from({ length: 24 }, (_, col) => (
            <rect
              key={`${row}-${col}`}
              x={col * 5}
              y={row * 7}
              width={4.4}
              height={6.2}
              rx={0.6}
            />
          )),
        )}
      </svg>
    );
  }
  return (
    <svg
      className={styles.skeleton}
      viewBox="0 0 120 50"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {shape === "bar" ? (
        BARS.map(({ offset, size }) => (
          <rect
            key={offset}
            x={offset}
            y={50 - size}
            width={6}
            height={size}
            rx={1}
          />
        ))
      ) : (
        <path d="M0 38 C 12 30, 20 34, 30 26 S 50 30, 60 20 S 80 24, 90 14 S 110 18, 120 10 L 120 50 L 0 50 Z" />
      )}
    </svg>
  );
}

type ChartPlaceholderProps = {
  "aria-label": string;
  height: number | string;
  /** Renders a skeleton in this shape. Without it, renders the empty state. */
  loadingShape?: ChartSkeletonShape;
  emptyMessage?: ReactNode;
};

/**
 * Stands in for a chart while it loads (a skeleton shaped like the chart) or
 * when there's nothing to plot (a message instead of bare axes).
 *
 * @private
 */
export function ChartPlaceholder({
  "aria-label": ariaLabel,
  height,
  loadingShape,
  emptyMessage = "No data for this time range",
}: ChartPlaceholderProps) {
  if (loadingShape) {
    return (
      <div
        className={styles.placeholder}
        style={{ height }}
        role="img"
        aria-label={`${ariaLabel} (loading)`}
        aria-busy="true"
      >
        <Skeleton shape={loadingShape} />
      </div>
    );
  }
  return (
    <div
      className={styles.placeholder}
      style={{ height }}
      role="img"
      aria-label={ariaLabel}
    >
      <div className={styles.empty}>
        <Text variant="body2" color="neutral.600">
          {emptyMessage}
        </Text>
      </div>
    </div>
  );
}
