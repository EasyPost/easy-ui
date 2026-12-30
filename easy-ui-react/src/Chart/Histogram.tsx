import { CustomChart } from "echarts/charts";
import { MarkLineComponent } from "echarts/components";
import type {
  CustomSeriesRenderItemAPI,
  CustomSeriesRenderItemParams,
} from "echarts";
import type { ECharts, EChartsCoreOption } from "echarts/core";
import * as echarts from "echarts/core";
import React, { forwardRef, ReactNode, useCallback, useMemo } from "react";
import { Chart, ChartEventHandler, DEFAULT_CHART_HEIGHT } from "./Chart";
import { ChartTableData } from "./ChartDataTable";
import {
  ChartErrorProps,
  ChartPlaceholder,
  getErrorMessage,
} from "./ChartPlaceholder";
import { ChartColor, ChartTheme } from "./palette";
import { renderItemTooltip } from "./tooltip";

echarts.use([CustomChart, MarkLineComponent]);

/** A bucket of values: everything from `from` up to, not including, `to`. */
export type HistogramBin = { from: number; to: number; count: number };

export type HistogramMarker = {
  /** Where the line sits on the value axis. */
  value: number;
  /** Short label drawn at the top of the line, like `Median` or `p95`. */
  label: string;
  /**
   * @default "muted"
   */
  color?: ChartColor | string;
};

export type HistogramProps = {
  /** Describes the chart for assistive technology. */
  "aria-label": string;
  /**
   * Raw values to bucket. Pass `bins` instead when the data is already
   * bucketed, such as by the server.
   */
  values?: number[];
  /** Pre-bucketed counts, in order. Takes precedence over `values`. */
  bins?: HistogramBin[];
  /**
   * Roughly how many buckets to split `values` into. Edges snap to round
   * numbers, so the count can differ a little.
   * @default about 1 + log2(n), between 5 and 30
   */
  binCount?: number;
  /** Formats bucket edges on the axis, in the tooltip and in the table. */
  valueFormatter?: (value: number) => string;
  /** Formats counts. */
  countFormatter?: (count: number) => string;
  /** Labels the value axis, like `Days in transit`. */
  xAxisLabel?: string;
  /**
   * Labels the count axis, drawn above it.
   * @default "Count"
   */
  yAxisLabel?: string;
  /** Vertical lines marking points in the distribution. */
  markers?: HistogramMarker[];
  /**
   * @default "categorical.1"
   */
  color?: ChartColor | string;
  /**
   * Height of the chart in pixels.
   * @default 280
   */
  height?: number;
  /** Shows a placeholder shaped like the chart while data loads. */
  loading?: boolean;
  /**
   * Shown when there are no values.
   * @default "No data for this time range"
   */
  emptyMessage?: ReactNode;
  /** Called with the bucket a user clicked, for drilling into it. */
  onPress?: (bin: HistogramBin) => void;
  /** Shows the data as a table in place of the chart. */
  showDataTable?: boolean;
} & ChartErrorProps;

const groupedNumber = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

/** The nearest 1, 2 or 5 times a power of ten at or above `rough`. */
function niceStep(rough: number) {
  const power = 10 ** Math.floor(Math.log10(rough));
  const fraction = rough / power;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

/**
 * Buckets values into bins with round-number edges.
 *
 * @example
 * binValues([1, 2, 2, 3, 8]) // [{ from: 0, to: 2, count: 1 }, ...]
 */
export function binValues(values: number[], binCount?: number): HistogramBin[] {
  const finite = values.filter((v) => Number.isFinite(v));
  if (finite.length === 0) return [];
  let min = Infinity;
  let max = -Infinity;
  for (const v of finite) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const target =
    binCount ??
    Math.min(30, Math.max(5, Math.ceil(Math.log2(finite.length) + 1)));
  const step = niceStep(max > min ? (max - min) / target : 1);
  const start = Math.floor(min / step) * step;
  const count = Math.max(1, Math.floor((max - start) / step) + 1);
  const bins = Array.from({ length: count }, (_, i) => ({
    from: start + i * step,
    to: start + (i + 1) * step,
    count: 0,
  }));
  for (const v of finite) {
    bins[Math.min(count - 1, Math.floor((v - start) / step))].count += 1;
  }
  return bins;
}

/**
 * A `<Histogram />` shows how values are distributed: delivery times,
 * package weights, label costs. Bars touch the buckets they count, on a
 * continuous axis.
 *
 * Pass raw `values` to bucket them with round-number edges, or `bins` if
 * the data is already bucketed. Mark the median or a percentile with
 * `markers`.
 *
 * @example
 * ```tsx
 * <Histogram
 *   aria-label="Days in transit"
 *   values={transitDays}
 *   markers={[{ value: median, label: "Median" }]}
 * />
 * ```
 */
export const Histogram = forwardRef<ECharts | null, HistogramProps>(
  (props, ref) => {
    const {
      "aria-label": ariaLabel,
      values,
      binCount,
      valueFormatter,
      countFormatter,
      xAxisLabel,
      yAxisLabel = "Count",
      markers,
      color = "categorical.1",
      height = DEFAULT_CHART_HEIGHT,
      loading = false,
      emptyMessage,
      error,
      onRetry,
      onPress,
      showDataTable,
    } = props;

    const bins = useMemo(
      () => props.bins ?? binValues(values ?? [], binCount),
      [props.bins, values, binCount],
    );
    const formatEdge = useMemo(
      () => valueFormatter ?? ((v: number) => groupedNumber.format(v)),
      [valueFormatter],
    );
    const formatCount = useMemo(
      () => countFormatter ?? ((v: number) => groupedNumber.format(v)),
      [countFormatter],
    );
    const rangeLabel = useCallback(
      (bin: HistogramBin) => `${formatEdge(bin.from)}–${formatEdge(bin.to)}`,
      [formatEdge],
    );

    const option = useCallback(
      (theme: ChartTheme): EChartsCoreOption => {
        const fill = theme.resolve(color);
        return {
          animationDuration: 400,
          grid: {
            left: 4,
            right: 16,
            top: 36,
            bottom: xAxisLabel ? 28 : 4,
            containLabel: true,
          },
          xAxis: {
            type: "value",
            min: bins[0]?.from,
            max: bins[bins.length - 1]?.to,
            name: xAxisLabel,
            nameLocation: "middle",
            nameGap: 28,
            splitLine: { show: false },
            // The last edge rarely lands on a tick, so its label would
            // crowd the one before it.
            axisLabel: {
              hideOverlap: true,
              showMaxLabel: false,
              formatter: formatEdge,
            },
          },
          yAxis: {
            type: "value",
            minInterval: 1,
            name: yAxisLabel,
            nameLocation: "end",
            nameGap: 16,
            nameTextStyle: { align: "left", padding: [0, 0, 0, -4] },
            axisLabel: { formatter: formatCount },
          },
          tooltip: {
            trigger: "item",
            confine: true,
            formatter: (p: { value: [number, number, number] }) =>
              renderItemTooltip({
                title: rangeLabel({
                  from: p.value[0],
                  to: p.value[1],
                  count: 0,
                }),
                name: yAxisLabel,
                color: fill,
                value: formatCount(p.value[2]),
              }),
          },
          series: [
            {
              type: "custom",
              name: yAxisLabel,
              data: bins.map((b) => [b.from, b.to, b.count]),
              encode: { x: [0, 1], y: 2 },
              renderItem: (
                _params: CustomSeriesRenderItemParams,
                api: CustomSeriesRenderItemAPI,
              ) => {
                const [x0, top] = api.coord([api.value(0), api.value(2)]);
                const [x1, base] = api.coord([api.value(1), 0]);
                // A 2px surface gap between neighbors keeps buckets
                // countable without breaking the continuous read.
                const width = Math.max(1, x1 - x0 - 2);
                const barHeight = base - top;
                return {
                  type: "rect",
                  shape: {
                    x: x0 + 1,
                    y: top,
                    width,
                    height: barHeight,
                    r: barHeight > 4 ? [4, 4, 0, 0] : 0,
                  },
                  style: { fill },
                  emphasis: { style: { fill, opacity: 0.85 } },
                };
              },
              markLine: markers?.length
                ? {
                    silent: true,
                    symbol: ["none", "none"],
                    animation: false,
                    data: markers.map((m) => ({
                      xAxis: m.value,
                      lineStyle: {
                        color: theme.resolve(m.color ?? "muted"),
                        type: "dashed",
                        width: 1,
                      },
                      label: {
                        formatter: m.label,
                        // Upright above the plot, rather than along the line.
                        position: "end",
                        color: theme.textSubdued,
                        fontFamily: theme.fontFamily,
                        fontSize: theme.fontSize.annotation,
                      },
                    })),
                  }
                : undefined,
            },
          ],
        };
      },
      [
        bins,
        color,
        markers,
        xAxisLabel,
        yAxisLabel,
        formatEdge,
        formatCount,
        rangeLabel,
      ],
    );

    const onEvents = useMemo<Record<string, ChartEventHandler> | undefined>(
      () =>
        onPress
          ? {
              click: (params) => {
                const [from, to, count] = (
                  params as { value: [number, number, number] }
                ).value;
                onPress({ from, to, count });
              },
            }
          : undefined,
      [onPress],
    );

    const dataTable = useMemo<ChartTableData>(
      () => ({
        rowHeader: xAxisLabel ?? "Range",
        columns: [yAxisLabel],
        rows: bins.map((b) => ({
          header: rangeLabel(b),
          cells: [formatCount(b.count)],
        })),
      }),
      [bins, xAxisLabel, yAxisLabel, rangeLabel, formatCount],
    );

    const errorMessage = getErrorMessage(error);
    if (errorMessage !== undefined || loading || bins.length === 0) {
      return (
        <ChartPlaceholder
          aria-label={ariaLabel}
          height={height}
          loadingShape={loading ? "histogram" : undefined}
          emptyMessage={emptyMessage}
          error={errorMessage}
          onRetry={onRetry}
        />
      );
    }

    return (
      <Chart
        ref={ref}
        aria-label={ariaLabel}
        height={height}
        option={option}
        onEvents={onEvents}
        dataTable={dataTable}
        showDataTable={showDataTable}
      />
    );
  },
);

Histogram.displayName = "Histogram";
