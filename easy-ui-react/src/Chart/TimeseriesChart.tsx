import { mergeRefs } from "@react-aria/utils";
import { BarChart, LineChart } from "echarts/charts";
import {
  BrushComponent,
  MarkAreaComponent,
  MarkLineComponent,
  ToolboxComponent,
} from "echarts/components";
import type { ECharts, EChartsCoreOption } from "echarts/core";
import * as echarts from "echarts/core";
import React, {
  forwardRef,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Text } from "../Text";
import { Chart, ChartEventHandler, DEFAULT_CHART_HEIGHT } from "./Chart";
import {
  ChartColor,
  ChartTheme,
  getCategoricalColor,
  withAlpha,
} from "./palette";
import { renderTooltip } from "./tooltip";

import styles from "./TimeseriesChart.module.scss";

echarts.use([
  LineChart,
  BarChart,
  BrushComponent,
  MarkAreaComponent,
  MarkLineComponent,
  // Brush selection depends on the toolbox model, even with it hidden.
  ToolboxComponent,
]);

/** A point in time and its value. `null` leaves a gap in the line. */
export type TimeseriesPoint = [timestamp: number, value: number | null];

export type TimeseriesSeries = {
  /** Shown in the tooltip, and the key for `hiddenSeries`. */
  name: string;
  /** Points ordered by time. Timestamps are milliseconds. */
  data: TimeseriesPoint[];
  /**
   * A chart color role or any CSS color.
   * @default the next categorical slot, by the series' position in `data`
   */
  color?: ChartColor | string;
};

export type TimeseriesMarker = {
  /** When the event happened, in milliseconds. */
  timestamp: number;
  /** Short label drawn at the top of the line. */
  label: string;
  /**
   * @default "muted"
   */
  color?: ChartColor | string;
};

export type TimeseriesThreshold = {
  value: number;
  /** Label drawn above the line. Defaults to the formatted value. */
  label?: string;
  /**
   * @default "negative"
   */
  color?: ChartColor | string;
};

export type TimeseriesChartProps = {
  /** Describes the chart for assistive technology. */
  "aria-label": string;
  /** The series to plot. */
  data: TimeseriesSeries[];
  /**
   * How values are drawn. `area` is a line with a soft fill beneath it.
   * @default "line"
   */
  type?: "line" | "area" | "bar";
  /**
   * Stacks series on top of each other.
   * @default true for bars, false otherwise
   */
  stacked?: boolean;
  /**
   * Height of the chart in pixels.
   * @default 280
   */
  height?: number;
  /** Labels the value axis, drawn above it. */
  yAxisLabel?: string;
  /**
   * The smallest step between value axis ticks. Use `1` for counts so the
   * axis never shows fractions.
   */
  yAxisMinInterval?: number;
  /**
   * Formats values on the axis, in the tooltip and on threshold labels.
   * @default compact numbers on the axis, grouped numbers in the tooltip
   */
  valueFormatter?: (value: number) => string;
  /**
   * Formats the timestamp at the top of the tooltip.
   * @default a date, plus a time when points are less than a day apart
   */
  timestampFormatter?: (timestamp: number) => string;
  /** A short note at the bottom of the tooltip. */
  tooltipFooter?: string;
  /** Vertical lines marking events, like a deploy or a carrier outage. */
  markers?: TimeseriesMarker[];
  /** Horizontal lines marking limits, like an SLA or a quota. */
  thresholds?: TimeseriesThreshold[];
  /**
   * Shades the range after this timestamp to show data still coming in,
   * like the current day.
   */
  incompleteAfter?: number;
  /** Names of series to leave off the chart. Colors don't shift. */
  hiddenSeries?: string[];
  /** Name of a series to bring forward while the rest fade back. */
  highlightedSeries?: string | null;
  /**
   * Turns on click-and-drag range selection across the time axis. Called
   * with the selected range in milliseconds.
   */
  onTimeRangeChange?: (from: number, to: number) => void;
  /** Shows a placeholder shaped like the chart while data loads. */
  loading?: boolean;
  /**
   * Shown when no series has any points.
   * @default "No data for this time range"
   */
  emptyMessage?: ReactNode;
};

const ANNOTATIONS = "__ezui_annotations__";
const DAY = 24 * 60 * 60 * 1000;

const compactNumber = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});
const groupedNumber = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

function getStep(data: TimeseriesSeries[]) {
  const points = data.find((s) => s.data.length > 1)?.data;
  return points ? Math.abs(points[1][0] - points[0][0]) : DAY;
}

function getDefaultTimestampFormatter(step: number) {
  const format = new Intl.DateTimeFormat(
    undefined,
    step >= DAY
      ? { weekday: "short", month: "short", day: "numeric", year: "numeric" }
      : {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        },
  );
  return (timestamp: number) => format.format(timestamp);
}

/**
 * A `<TimeseriesChart />` plots one or more measures over time as lines,
 * areas or stacked bars.
 *
 * It's built on `<Chart />` with Easy UI's defaults baked in: categorical
 * colors in a fixed order, a crosshair tooltip, a recessive grid and a single
 * value axis. Legends live outside the canvas; pair it with
 * `<ChartLegend />` and `useChartLegend()`.
 *
 * The ref exposes the underlying ECharts instance.
 *
 * @example
 * ```tsx
 * <TimeseriesChart
 *   aria-label="Labels purchased per day"
 *   data={[{ name: "Labels", data: [[1734048000000, 1820], ...] }]}
 * />
 * ```
 */
export const TimeseriesChart = forwardRef<ECharts | null, TimeseriesChartProps>(
  (props, ref) => {
    const {
      "aria-label": ariaLabel,
      data,
      type = "line",
      stacked = type === "bar",
      height = DEFAULT_CHART_HEIGHT,
      yAxisLabel,
      yAxisMinInterval,
      valueFormatter,
      timestampFormatter,
      tooltipFooter,
      markers,
      thresholds,
      incompleteAfter,
      hiddenSeries,
      highlightedSeries,
      onTimeRangeChange,
      loading = false,
      emptyMessage = "No data for this time range",
    } = props;

    const [instance, setInstance] = useState<ECharts | null>(null);
    const chartRef = useMemo(
      () =>
        mergeRefs<ECharts | null>(
          (chart: ECharts | null) => setInstance(chart),
          ref,
        ),
      [ref],
    );

    // Colors follow the series, not its position on screen: hiding one
    // series must not repaint the others.
    const coloredSeries = useMemo(
      () =>
        data.map((series, index) => ({
          ...series,
          color: series.color ?? getCategoricalColor(index),
        })),
      [data],
    );

    const visibleSeries = useMemo(
      () => coloredSeries.filter((s) => !(hiddenSeries ?? []).includes(s.name)),
      [coloredSeries, hiddenSeries],
    );

    const option = useCallback(
      (theme: ChartTheme): EChartsCoreOption => {
        const formatAxisValue =
          valueFormatter ?? ((v: number) => compactNumber.format(v));
        const formatTooltipValue =
          valueFormatter ?? ((v: number) => groupedNumber.format(v));
        const formatTimestamp =
          timestampFormatter ?? getDefaultTimestampFormatter(getStep(data));

        const isBar = type === "bar";
        const topIndex = visibleSeries.length - 1;

        const series: object[] = visibleSeries.map((s, index) => {
          const color = theme.resolve(s.color);
          const common = {
            name: s.name,
            data: s.data,
            stack: stacked ? "total" : undefined,
            emphasis: { focus: "series" },
            blur: {
              lineStyle: { opacity: 0.2 },
              itemStyle: { opacity: 0.2 },
              areaStyle: { opacity: 0.08 },
            },
          };
          if (isBar) {
            const rounded = !stacked || index === topIndex;
            return {
              ...common,
              type: "bar",
              itemStyle: {
                color,
                // A hairline of surface between stacked segments keeps
                // neighboring colors from bleeding together.
                borderColor: theme.surface,
                borderWidth: stacked ? 1 : 0,
                borderRadius: rounded ? [4, 4, 0, 0] : 0,
              },
            };
          }
          return {
            ...common,
            type: "line",
            itemStyle: { color },
            lineStyle: { color, width: 2 },
            showSymbol: s.data.length === 1,
            areaStyle:
              type === "area"
                ? {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                      { offset: 0, color: withAlpha(color, 0.28) },
                      { offset: 1, color: withAlpha(color, 0.02) },
                    ]),
                  }
                : undefined,
          };
        });

        const timestamps = data.flatMap((s) => s.data.map((p) => p[0]));
        const minTimestamp = Math.min(...timestamps);
        const maxTimestamp = Math.max(...timestamps);
        const maxThreshold = Math.max(
          ...(thresholds ?? []).map((t) => t.value),
        );

        if (markers?.length || thresholds?.length || incompleteAfter) {
          series.push({
            name: ANNOTATIONS,
            type: "line",
            silent: true,
            tooltip: { show: false },
            emphasis: { disabled: true },
            showSymbol: false,
            lineStyle: { opacity: 0 },
            // An invisible point at the highest threshold keeps it inside
            // the value axis without hand-tuning the axis maximum.
            data: Number.isFinite(maxThreshold)
              ? [[minTimestamp, maxThreshold]]
              : [],
            markLine: {
              silent: true,
              symbol: ["none", "none"],
              animation: false,
              data: [
                ...(markers ?? []).map((m) => ({
                  xAxis: m.timestamp,
                  lineStyle: {
                    color: theme.resolve(m.color ?? "muted"),
                    type: "dashed",
                    width: 1,
                  },
                  label: {
                    formatter: m.label,
                    position: "insideEndTop",
                    color: theme.textSubdued,
                    fontFamily: theme.fontFamily,
                    fontSize: 11,
                  },
                })),
                ...(thresholds ?? []).map((t) => ({
                  yAxis: t.value,
                  lineStyle: {
                    color: theme.resolve(t.color ?? "negative"),
                    type: "dashed",
                    width: 1,
                  },
                  label: {
                    formatter: t.label ?? formatTooltipValue(t.value),
                    position: "insideEndTop",
                    color: theme.textSubdued,
                    fontFamily: theme.fontFamily,
                    fontSize: 11,
                  },
                })),
              ],
            },
            markArea: incompleteAfter
              ? {
                  silent: true,
                  itemStyle: { color: withAlpha(theme.incompleteFill, 0.8) },
                  label: {
                    show: true,
                    position: "insideTopRight",
                    formatter: "Incomplete",
                    color: theme.textSubdued,
                    fontFamily: theme.fontFamily,
                    fontSize: 11,
                  },
                  data: [
                    [
                      { xAxis: incompleteAfter },
                      { xAxis: Math.max(maxTimestamp, incompleteAfter) },
                    ],
                  ],
                }
              : undefined,
          });
        }

        const brushColor = theme.resolve("sequential.3");

        return {
          animationDuration: 400,
          grid: {
            left: 4,
            right: 16,
            top: yAxisLabel ? 36 : 16,
            bottom: 4,
            containLabel: true,
          },
          xAxis: {
            type: "time",
            boundaryGap: isBar ? ["2%", "2%"] : false,
            axisLabel: { hideOverlap: true },
          },
          yAxis: {
            type: "value",
            minInterval: yAxisMinInterval,
            name: yAxisLabel,
            nameLocation: "end",
            nameGap: 16,
            nameTextStyle: { align: "left", padding: [0, 0, 0, -4] },
            axisLabel: { formatter: (v: number) => formatAxisValue(v) },
          },
          tooltip: {
            trigger: "axis",
            confine: true,
            axisPointer: isBar
              ? {
                  type: "shadow",
                  shadowStyle: { color: withAlpha(theme.grid, 0.6) },
                }
              : {
                  type: "line",
                  lineStyle: { color: theme.axis, width: 1 },
                },
            formatter: (params: unknown) =>
              renderTooltip({
                params,
                exclude: ANNOTATIONS,
                // Stacked bars read top-down, so list the top segment first.
                reverse: isBar && stacked,
                formatTimestamp,
                formatValue: formatTooltipValue,
                footer: tooltipFooter,
              }),
          },
          toolbox: { show: false },
          brush: onTimeRangeChange
            ? {
                xAxisIndex: 0,
                brushType: "lineX",
                brushMode: "single",
                transformable: false,
                brushStyle: {
                  color: withAlpha(brushColor, 0.12),
                  borderColor: withAlpha(brushColor, 0.5),
                  borderWidth: 1,
                },
                outOfBrush: { colorAlpha: 1 },
              }
            : undefined,
          series,
        };
      },
      [
        data,
        visibleSeries,
        type,
        stacked,
        yAxisLabel,
        yAxisMinInterval,
        valueFormatter,
        timestampFormatter,
        tooltipFooter,
        markers,
        thresholds,
        incompleteAfter,
        onTimeRangeChange,
      ],
    );

    // Arm the brush so a plain drag selects a range, no toolbox needed.
    useEffect(() => {
      if (!instance || !onTimeRangeChange) return;
      instance.dispatchAction({
        type: "takeGlobalCursor",
        key: "brush",
        brushOption: { brushType: "lineX", brushMode: "single" },
      });
    }, [instance, onTimeRangeChange, option]);

    const onEvents = useMemo<Record<string, ChartEventHandler> | undefined>(
      () =>
        onTimeRangeChange
          ? {
              brushEnd: (params) => {
                const area = (params as { areas?: { coordRange?: number[] }[] })
                  .areas?.[0];
                const range = area?.coordRange;
                if (range && range.length === 2) {
                  const [from, to] = range;
                  onTimeRangeChange(Math.round(from), Math.round(to));
                }
                instance?.dispatchAction({ type: "brush", areas: [] });
              },
            }
          : undefined,
      [onTimeRangeChange, instance],
    );

    useEffect(() => {
      if (!instance) return;
      const names = visibleSeries.map((s) => s.name);
      if (names.length) {
        instance.dispatchAction({ type: "downplay", seriesName: names });
      }
      if (highlightedSeries && names.includes(highlightedSeries)) {
        instance.dispatchAction({
          type: "highlight",
          seriesName: highlightedSeries,
        });
      }
    }, [instance, highlightedSeries, visibleSeries]);

    if (loading) {
      return (
        <div
          className={styles.placeholder}
          style={{ height }}
          role="img"
          aria-label={`${ariaLabel} (loading)`}
          aria-busy="true"
        >
          <ChartSkeleton type={type} />
        </div>
      );
    }

    if (data.every((s) => s.data.length === 0)) {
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

    return (
      <Chart
        ref={chartRef}
        aria-label={ariaLabel}
        height={height}
        option={option}
        onEvents={onEvents}
      />
    );
  },
);

TimeseriesChart.displayName = "TimeseriesChart";

const SKELETON_BARS = [38, 52, 45, 61, 57, 70, 64, 48, 55, 73, 66, 80].map(
  (height, i) => ({ x: i * 10 + 2, height: height * 0.6 }),
);

function ChartSkeleton({ type }: { type: "line" | "area" | "bar" }) {
  return (
    <svg
      className={styles.skeleton}
      viewBox="0 0 120 50"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {type === "bar" ? (
        SKELETON_BARS.map(({ x, height }) => (
          <rect
            key={x}
            x={x}
            y={50 - height}
            width={6}
            height={height}
            rx={1}
          />
        ))
      ) : (
        <path d="M0 38 C 12 30, 20 34, 30 26 S 50 30, 60 20 S 80 24, 90 14 S 110 18, 120 10 L 120 50 L 0 50 Z" />
      )}
    </svg>
  );
}
