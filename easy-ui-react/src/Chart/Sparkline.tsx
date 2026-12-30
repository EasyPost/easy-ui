import React, { useId, useMemo } from "react";
import { ChartColor, getChartColorCss } from "./palette";

import styles from "./Sparkline.module.scss";

export type SparklineProps = {
  /** Values in order. `null` leaves a gap. */
  data: (number | null)[];
  /**
   * `line` for trends, `area` for a softer trend, `bar` for discrete
   * counts.
   * @default "line"
   */
  type?: "line" | "area" | "bar";
  /**
   * @default "categorical.1"
   */
  color?: ChartColor | string;
  /**
   * Height in pixels. Width fills the container.
   * @default 32
   */
  height?: number;
  /**
   * Describes the trend for assistive technology. Without it, the sparkline
   * is decorative and hidden from assistive technology, so the value it
   * illustrates must be in text nearby.
   */
  "aria-label"?: string;
};

const VIEW_WIDTH = 100;

/**
 * A `<Sparkline />` is a word-sized trend with no axes, for table cells and
 * stat tiles.
 *
 * It's plain SVG rather than a canvas chart, so a table can render a column
 * of them cheaply. It shows shape only; put the number it describes in text
 * beside it.
 */
export function Sparkline({
  data,
  type = "line",
  color = "categorical.1",
  height = 32,
  "aria-label": ariaLabel,
}: SparklineProps) {
  const gradientId = useId();
  const cssColor = getChartColorCss(color);

  const geometry = useMemo(() => {
    const values = data.filter((v): v is number => v !== null);
    if (!values.length) return null;
    const min = type === "bar" ? Math.min(0, ...values) : Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    // Keep 2px of headroom so the stroke and end dot don't clip.
    const pad = 2;
    const usable = height - pad * 2;
    const y = (v: number) => pad + usable - ((v - min) / range) * usable;
    const step = data.length > 1 ? VIEW_WIDTH / (data.length - 1) : 0;
    const x = (i: number) => (data.length > 1 ? i * step : VIEW_WIDTH / 2);

    if (type === "bar") {
      const slot = VIEW_WIDTH / data.length;
      const bars = data.map((v, i) =>
        v === null
          ? null
          : {
              key: i,
              x: i * slot + slot * 0.15,
              width: slot * 0.7,
              y: y(v),
              height: Math.max(1, height - pad - y(v)),
            },
      );
      return { kind: "bar" as const, bars };
    }

    // Split into runs at gaps so a missing value breaks the line.
    const runs: { x: number; y: number }[][] = [];
    let current: { x: number; y: number }[] = [];
    data.forEach((v, i) => {
      if (v === null) {
        if (current.length) runs.push(current);
        current = [];
      } else {
        current.push({ x: x(i), y: y(v) });
      }
    });
    if (current.length) runs.push(current);

    const line = runs
      .map((run) =>
        run.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" "),
      )
      .join(" ");
    const area = runs
      .filter((run) => run.length > 1)
      .map(
        (run) =>
          `M${run[0].x},${height} ` +
          run.map((p) => `L${p.x},${p.y}`).join(" ") +
          ` L${run[run.length - 1].x},${height} Z`,
      )
      .join(" ");

    let last: { x: number; y: number } | null = null;
    for (let i = data.length - 1; i >= 0; i--) {
      const v = data[i];
      if (v !== null) {
        last = { x: x(i), y: y(v) };
        break;
      }
    }
    return { kind: "line" as const, line, area, last };
  }, [data, type, height]);

  return (
    <span
      className={styles.Sparkline}
      style={{ height, color: cssColor }}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {geometry && (
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
          preserveAspectRatio="none"
          className={styles.svg}
        >
          {geometry.kind === "bar" ? (
            geometry.bars.map(
              (bar) =>
                bar && (
                  <rect
                    key={bar.key}
                    x={bar.x}
                    y={bar.y}
                    width={bar.width}
                    height={bar.height}
                    rx={0.6}
                    className={styles.bar}
                  />
                ),
            )
          ) : (
            <>
              {type === "area" && (
                <>
                  <defs>
                    <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="currentColor"
                        stopOpacity={0.24}
                      />
                      <stop
                        offset="100%"
                        stopColor="currentColor"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <path d={geometry.area} fill={`url(#${gradientId})`} />
                </>
              )}
              <path d={geometry.line} className={styles.line} />
            </>
          )}
        </svg>
      )}
      {geometry?.kind === "line" && geometry.last && (
        <span
          className={styles.dot}
          style={{
            left: `${(geometry.last.x / VIEW_WIDTH) * 100}%`,
            top: geometry.last.y,
          }}
        />
      )}
    </span>
  );
}
