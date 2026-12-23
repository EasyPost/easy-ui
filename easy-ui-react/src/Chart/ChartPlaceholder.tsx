import ErrorIcon from "@easypost/easy-ui-icons/Error";
import React, { ReactNode } from "react";
import { Button } from "../Button";
import { Icon } from "../Icon";

import styles from "./ChartPlaceholder.module.scss";

export type ChartSkeletonShape =
  | "line"
  | "area"
  | "bar"
  | "barHorizontal"
  | "donut"
  | "heatmap"
  | "histogram"
  | "map";

const BARS = [38, 52, 45, 61, 57, 70, 64, 48, 55, 73, 66, 80].map((h, i) => ({
  offset: i * 10 + 2,
  size: h * 0.6,
}));

const ROWS = [92, 74, 63, 51, 40, 28];

// A rough bell curve, bars touching.
const BINS = [6, 12, 22, 34, 44, 48, 42, 32, 22, 14, 9, 5];

// Loose tiles suggesting regions, without drawing a particular map.
const REGIONS = [
  [4, 6, 22, 14],
  [28, 4, 18, 18],
  [50, 8, 26, 12],
  [80, 4, 16, 20],
  [100, 10, 16, 12],
  [8, 24, 26, 14],
  [38, 26, 20, 16],
  [62, 24, 30, 12],
  [96, 26, 18, 16],
  [20, 42, 30, 6],
  [56, 40, 24, 8],
];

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
  if (shape === "histogram") {
    return (
      <svg
        className={styles.skeleton}
        viewBox="0 0 120 50"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {BINS.map((size, i) => ({ size, x: i * 10 + 0.5 })).map(
          ({ size, x }) => (
            <rect key={x} x={x} y={50 - size} width={9} height={size} rx={1} />
          ),
        )}
      </svg>
    );
  }
  if (shape === "map") {
    return (
      <svg
        className={styles.skeleton}
        viewBox="0 0 120 50"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        {REGIONS.map(([x, y, width, height]) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={width}
            height={height}
            rx={2}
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
  /** Renders the error state, with this message or a default one. */
  error?: ReactNode;
  onRetry?: () => void;
};

/** Props every chart takes for its error state. */
export type ChartErrorProps = {
  /**
   * Shows an error in place of the chart. Pass `true` for the default
   * message, or a message of your own.
   */
  error?: boolean | ReactNode;
  /** Adds a "Try again" button to the error state. */
  onRetry?: () => void;
};

export const DEFAULT_ERROR_MESSAGE = "Couldn't load this data";

/** Resolves a chart's `error` prop to a message, or `undefined` if none. */
export function getErrorMessage(error: ChartErrorProps["error"]) {
  if (error === undefined || error === null || error === false) return;
  return error === true ? DEFAULT_ERROR_MESSAGE : error;
}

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
  error,
  onRetry,
}: ChartPlaceholderProps) {
  if (error !== undefined) {
    return (
      <div
        className={styles.placeholder}
        style={{ height }}
        role="group"
        aria-label={ariaLabel}
      >
        <div className={styles.error} role="alert">
          <span className={styles.errorIcon}>
            <Icon symbol={ErrorIcon} size="md" />
          </span>
          <span className={styles.errorMessage}>{error}</span>
          {onRetry && (
            <Button
              variant="outlined"
              color="support"
              size="sm"
              onPress={onRetry}
            >
              Try again
            </Button>
          )}
        </div>
      </div>
    );
  }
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
        <span className={styles.emptyMessage}>{emptyMessage}</span>
      </div>
    </div>
  );
}
