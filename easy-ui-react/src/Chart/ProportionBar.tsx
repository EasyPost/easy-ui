import React, { ReactNode } from "react";
import { classNames } from "../utilities/css";
import { ChartLegend, ChartLegendItemProps } from "./ChartLegend";
import { ChartDatum } from "./fold";
import { getCategoricalColor, getChartColorCss } from "./palette";

import styles from "./ProportionBar.module.scss";

export type ProportionBarProps = {
  /** Describes the whole, like "Tracking status, last 30 days". */
  "aria-label": string;
  /** The parts, in display order. */
  data: ChartDatum[];
  /** Formats each part's value in the legend. */
  valueFormatter?: (value: number) => string;
  /**
   * Names each part beneath the bar with its share. Without a legend the
   * bar is described to assistive technology as one image.
   * @default true
   */
  showLegend?: boolean;
  /**
   * What the legend shows beside each name.
   * @default "percent"
   */
  legendValue?: "percent" | "value" | "both";
  /**
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** Name of a part to bring forward while the rest fade back. */
  highlightedSeries?: string | null;
  /**
   * Spread onto each legend item, usually `getItemProps` from
   * `useChartLegend()`, so hovering a name highlights its segment.
   */
  getItemProps?: (name: string) => Partial<ChartLegendItemProps>;
  /** Shows a placeholder while data loads. */
  loading?: boolean;
  /** Shown in place of the bar when every part is zero. */
  emptyMessage?: ReactNode;
};

const percent = new Intl.NumberFormat(undefined, {
  style: "percent",
  maximumFractionDigits: 1,
});
const grouped = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

/**
 * A `<ProportionBar />` splits one bar into parts of a whole: a status mix,
 * a carrier share, a quota used.
 *
 * It reads faster than a donut (lengths beat angles) and fits anywhere a
 * line of text does. It's plain HTML, so it costs nothing to render many.
 */
export function ProportionBar({
  "aria-label": ariaLabel,
  data,
  valueFormatter,
  showLegend = true,
  legendValue = "percent",
  size = "md",
  highlightedSeries,
  getItemProps,
  loading = false,
  emptyMessage = "Nothing to show yet",
}: ProportionBarProps) {
  const parts = data.map((d, i) => ({
    ...d,
    color: d.color ?? getCategoricalColor(i),
  }));
  const total = parts.reduce((sum, d) => sum + Math.max(d.value, 0), 0);
  const format = valueFormatter ?? ((v: number) => grouped.format(v));
  const share = (v: number) => (total ? Math.max(v, 0) / total : 0);

  const description = parts
    .map((p) => `${p.name} ${percent.format(share(p.value))}`)
    .join(", ");

  if (loading) {
    return (
      <div
        className={classNames(styles.ProportionBar, styles[size])}
        aria-busy="true"
        aria-label={`${ariaLabel} (loading)`}
        role="img"
      >
        <div className={classNames(styles.track, styles.loading)} />
        {showLegend && (
          <ChartLegend>
            {parts.slice(0, 3).map((p) => (
              <ChartLegend.Item key={p.name} loading />
            ))}
          </ChartLegend>
        )}
      </div>
    );
  }

  return (
    <div className={classNames(styles.ProportionBar, styles[size])}>
      {total === 0 ? (
        <div className={styles.empty}>{emptyMessage}</div>
      ) : (
        <div
          className={styles.track}
          role={showLegend ? undefined : "img"}
          aria-label={showLegend ? undefined : `${ariaLabel}: ${description}`}
          aria-hidden={showLegend ? true : undefined}
        >
          {parts
            .filter((p) => p.value > 0)
            .map((p) => (
              <span
                key={p.name}
                className={classNames(
                  styles.segment,
                  highlightedSeries &&
                    highlightedSeries !== p.name &&
                    styles.dimmed,
                )}
                style={{
                  flexGrow: p.value,
                  background: getChartColorCss(p.color),
                }}
              />
            ))}
        </div>
      )}
      {showLegend && (
        <ChartLegend aria-label={ariaLabel}>
          {parts.map((p) => {
            const pct = percent.format(share(p.value));
            const value =
              legendValue === "percent"
                ? pct
                : legendValue === "value"
                  ? format(p.value)
                  : `${format(p.value)} · ${pct}`;
            return (
              <ChartLegend.Item
                key={p.name}
                name={p.name}
                color={p.color}
                value={value}
                {...getItemProps?.(p.name)}
              />
            );
          })}
        </ChartLegend>
      )}
    </div>
  );
}
