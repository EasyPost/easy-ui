import { ChartColor, getCategoricalColor } from "./palette";
import type { TimeseriesPoint, TimeseriesSeries } from "./TimeseriesChart";

export type ChartDatum = {
  name: string;
  value: number;
  color?: ChartColor | string;
};

export type ColoredChartDatum = ChartDatum & { color: ChartColor | string };

/**
 * Keeps the largest `max - 1` items and folds the rest into one "Other",
 * then assigns categorical colors in order. Only folds when it removes more
 * than one item, so you never see "Other" standing in for a single entry.
 *
 * Use it once and feed the result to both the chart and its legend, so
 * the two always agree on names and colors.
 */
export function foldSlices(
  data: ChartDatum[],
  max = 6,
  otherLabel = "Other",
): ColoredChartDatum[] {
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const kept = sorted.length > max ? sorted.slice(0, max - 1) : sorted;
  const rest = sorted.slice(kept.length);
  const colored: ColoredChartDatum[] = kept.map((d, i) => ({
    ...d,
    color: d.color ?? getCategoricalColor(i),
  }));
  if (rest.length) {
    colored.push({
      name: otherLabel,
      value: rest.reduce((sum, d) => sum + d.value, 0),
      color: "muted",
    });
  }
  return colored;
}

/**
 * Keeps the `max - 1` series with the largest totals and sums the rest,
 * point by point, into "Other". Series keep their position, so their
 * categorical color, when nothing is folded.
 */
export function foldSeries(
  series: TimeseriesSeries[],
  max = 6,
  otherLabel = "Other",
): TimeseriesSeries[] {
  if (series.length <= max) {
    return series.map((s, i) => ({
      ...s,
      color: s.color ?? getCategoricalColor(i),
    }));
  }
  const total = (s: TimeseriesSeries) =>
    s.data.reduce((sum, [, v]) => sum + (v ?? 0), 0);
  const ranked = [...series].sort((a, b) => total(b) - total(a));
  const kept = ranked.slice(0, max - 1).map((s, i) => ({
    ...s,
    color: s.color ?? getCategoricalColor(i),
  }));
  const rest = ranked.slice(max - 1);
  const sums = new Map<number, number>();
  rest.forEach((s) =>
    s.data.forEach(([t, v]) => sums.set(t, (sums.get(t) ?? 0) + (v ?? 0))),
  );
  const other: TimeseriesPoint[] = [...sums.entries()].sort(
    (a, b) => a[0] - b[0],
  );
  return [...kept, { name: otherLabel, data: other, color: "muted" }];
}
