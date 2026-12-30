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
import { Chart, ChartEventHandler, DEFAULT_CHART_HEIGHT } from "./Chart";
import {
  ChartColor,
  ChartTheme,
  getCategoricalColor,
  withAlpha,
} from "./palette";
import { ChartTableData } from "./ChartDataTable";
import {
  ChartErrorProps,
  ChartPlaceholder,
  getErrorMessage,
} from "./ChartPlaceholder";
import { renderTooltip } from "./tooltip";
import { useSeriesHighlight } from "./useSeriesHighlight";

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
   * @default the next categorical slot, by the series' position in `data`;
   * `muted` for a comparison
   */
  color?: ChartColor | string;
  /**
   * Draws the series as a dashed line that never stacks, for a prior period
   * or a target. Shift its timestamps onto the current period so the two
   * line up. Comparisons don't take a categorical color slot.
   */
  comparison?: boolean;
};

/** The point in time a user pressed, and every visible series' value. */
export type TimeseriesPressEvent = {
  timestamp: number;
  values: { name: string; value: number | null }[];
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
  /**
   * Called with the point in time nearest a click, for drilling into it.
   * Also make the drill-down reachable without a pointer, such as from the
   * data table or a list.
   */
  onPress?: (event: TimeseriesPressEvent) => void;
  /** Shows the data as a table in place of the chart. */
  showDataTable?: boolean;
  /**
   * Charts in the same group share a crosshair and tooltip. Use it for
   * charts over the same time range.
   */
  group?: string;
} & ChartErrorProps;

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
      emptyMessage,
      error,
      onRetry,
      onPress,
      showDataTable,
      group,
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
    const coloredSeries = useMemo(() => {
      let slot = 0;
      return data.map((series) => ({
        ...series,
        color:
          series.color ??
          (series.comparison ? "muted" : getCategoricalColor(slot++)),
      }));
    }, [data]);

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
        const dense =
          Math.max(0, ...visibleSeries.map((s) => s.data.length)) > 45;
        // The top of the stack gets the rounded end; comparisons don't stack.
        const topIndex = visibleSeries.reduce(
          (top, s, index) => (s.comparison ? top : index),
          -1,
        );

        const series: object[] = visibleSeries.map((s, index) => {
          const color = theme.resolve(s.color);
          const common = {
            name: s.name,
            data: s.data,
            stack: stacked && !s.comparison ? "total" : undefined,
            emphasis: { focus: "series" },
            blur: {
              lineStyle: { opacity: theme.dimmedOpacity },
              itemStyle: { opacity: theme.dimmedOpacity },
              areaStyle: { opacity: theme.dimmedOpacity * 0.4 },
            },
          };
          if (isBar && !s.comparison) {
            const rounded = !stacked || index === topIndex;
            return {
              ...common,
              type: "bar",
              itemStyle: {
                color,
                // A hairline of surface between stacked segments keeps
                // neighboring colors from bleeding together.
                borderColor: theme.surface,
                // Dense bars are only a few pixels wide; a gap would wash
                // out their color, so drop it past ~45 bars.
                borderWidth: stacked && !dense ? 1 : 0,
                borderRadius: rounded ? [4, 4, 0, 0] : 0,
              },
            };
          }
          return {
            ...common,
            type: "line",
            // Thousands of points can't all fit in the pixels available.
            // LTTB downsampling keeps the peaks and dips that matter.
            sampling: "lttb",
            itemStyle: { color },
            lineStyle: {
              color,
              width: 2,
              type: s.comparison ? [4, 4] : "solid",
            },
            showSymbol: s.data.length === 1,
            z: s.comparison ? 1 : 2,
            areaStyle:
              type === "area" && !s.comparison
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
                    fontSize: theme.fontSize.annotation,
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
                    fontSize: theme.fontSize.annotation,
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
                    fontSize: theme.fontSize.annotation,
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
                formatTitle: (value) => formatTimestamp(Number(value)),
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
      if (!instance || instance.isDisposed() || !onTimeRangeChange) return;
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

    useSeriesHighlight(instance, highlightedSeries, {
      names: visibleSeries.map((s) => s.name),
    });

    // The crosshair already snaps to the nearest point in time; a click
    // reports whichever point it's on.
    useEffect(() => {
      if (!instance || instance.isDisposed() || !onPress) return;
      let timestamp: number | null = null;
      const onAxisPointer = (params: unknown) => {
        const value = (params as { axesInfo?: { value?: number }[] })
          .axesInfo?.[0]?.value;
        timestamp = typeof value === "number" ? value : null;
      };
      const onClick = () => {
        if (timestamp === null) return;
        const at = timestamp;
        onPress({
          timestamp: at,
          values: visibleSeries.map((s) => ({
            name: s.name,
            value: s.data.find((p) => p[0] === at)?.[1] ?? null,
          })),
        });
      };
      const zr = instance.getZr();
      instance.on("updateAxisPointer", onAxisPointer);
      zr.on("click", onClick);
      return () => {
        if (instance.isDisposed()) return;
        instance.off("updateAxisPointer", onAxisPointer);
        zr.off("click", onClick);
      };
    }, [instance, onPress, visibleSeries]);

    const dataTable = useMemo<ChartTableData>(() => {
      const formatValue =
        valueFormatter ?? ((v: number) => groupedNumber.format(v));
      const formatTimestamp =
        timestampFormatter ?? getDefaultTimestampFormatter(getStep(data));
      const timestamps = Array.from(
        new Set(visibleSeries.flatMap((s) => s.data.map((p) => p[0]))),
      ).sort((a, b) => a - b);
      const lookup = visibleSeries.map(
        (s) => new Map(s.data.map(([t, v]) => [t, v])),
      );
      return {
        rowHeader: getStep(data) >= DAY ? "Date" : "Time",
        columns: visibleSeries.map((s) => s.name),
        rows: timestamps.map((t) => ({
          header: formatTimestamp(t),
          cells: lookup.map((values) => {
            const value = values.get(t);
            return value === null || value === undefined
              ? "–"
              : formatValue(value);
          }),
        })),
      };
    }, [data, visibleSeries, valueFormatter, timestampFormatter]);

    const errorMessage = getErrorMessage(error);
    if (
      errorMessage !== undefined ||
      loading ||
      data.every((s) => s.data.length === 0)
    ) {
      return (
        <ChartPlaceholder
          aria-label={ariaLabel}
          height={height}
          loadingShape={loading ? type : undefined}
          emptyMessage={emptyMessage}
          error={errorMessage}
          onRetry={onRetry}
        />
      );
    }

    return (
      <Chart
        ref={chartRef}
        aria-label={ariaLabel}
        height={height}
        option={option}
        onEvents={onEvents}
        dataTable={dataTable}
        showDataTable={showDataTable}
        group={group}
      />
    );
  },
);

TimeseriesChart.displayName = "TimeseriesChart";
