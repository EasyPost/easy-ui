import { mergeRefs } from "@react-aria/utils";
import { BarChart as EBarChart } from "echarts/charts";
import type { ECharts, EChartsCoreOption } from "echarts/core";
import * as echarts from "echarts/core";
import React, {
  forwardRef,
  ReactNode,
  useCallback,
  useMemo,
  useState,
} from "react";
import {
  Chart,
  ChartEventHandler,
  ChartSize,
  DEFAULT_CHART_HEIGHT,
} from "./Chart";
import { ChartTableData } from "./ChartDataTable";
import {
  ChartErrorProps,
  ChartPlaceholder,
  getErrorMessage,
} from "./ChartPlaceholder";
import {
  ChartColor,
  ChartTheme,
  getCategoricalColor,
  withAlpha,
} from "./palette";
import { renderTooltip } from "./tooltip";
import { useSeriesHighlight } from "./useSeriesHighlight";

echarts.use([EBarChart]);

export type BarChartSeries = {
  /** Shown in the tooltip, and the key for `hiddenSeries`. */
  name: string;
  /** One value per category, in the order of `categories`. */
  data: (number | null)[];
  /**
   * A chart color role or any CSS color.
   * @default the next categorical slot, by the series' position
   */
  color?: ChartColor | string;
};

export type BarChartProps = {
  /** Describes the chart for assistive technology. */
  "aria-label": string;
  /** Category names, in display order. */
  categories: string[];
  /** One or more series of values. */
  series: BarChartSeries[];
  /**
   * `horizontal` suits ranked lists and long category names; `vertical`
   * suits short, ordered categories.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal";
  /**
   * Stacks series instead of grouping them side by side.
   * @default false
   */
  stacked?: boolean;
  /**
   * Height of the chart in pixels.
   * @default 280, or 32px per category for horizontal bars
   */
  height?: number;
  /** Labels the value axis. */
  valueAxisLabel?: string;
  /** Formats values on the axis, in the tooltip and on value labels. */
  valueFormatter?: (value: number) => string;
  /**
   * Writes each value at the end of its bar, and hides the value axis.
   * @default true for a single horizontal series
   */
  showValueLabels?: boolean;
  /**
   * The widest a category label can be, in pixels, before it's truncated.
   * @default 160 horizontal; vertical labels fit their category's width
   */
  categoryLabelWidth?: number;
  /** Names of series to leave off. Colors don't shift. */
  hiddenSeries?: string[];
  /** Name of a series to bring forward while the rest fade back. */
  highlightedSeries?: string | null;
  /** Shows a placeholder shaped like the chart while data loads. */
  loading?: boolean;
  /** Shown when there are no categories. */
  emptyMessage?: ReactNode;
  /**
   * Called with the bar a user clicked, for drilling into it. Also make the
   * drill-down reachable without a pointer, such as from a list.
   */
  onPress?: (event: BarChartPressEvent) => void;
  /** Shows the data as a table in place of the chart. */
  showDataTable?: boolean;
  /** Charts in the same group share a crosshair and tooltip. */
  group?: string;
} & ChartErrorProps;

/** The bar a user pressed. */
export type BarChartPressEvent = {
  category: string;
  series: string;
  value: number | null;
};

const compactNumber = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});
const groupedNumber = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

/**
 * A `<BarChart />` compares values across categories: carriers, services,
 * destinations, warehouses.
 *
 * One series is a ranked list; several are grouped side by side or stacked.
 * Go horizontal when names are long or there are more than a handful of
 * categories. Fold the tail into "Other" rather than adding bars past what
 * fits.
 *
 * @example
 * ```tsx
 * <BarChart
 *   aria-label="Shipments by destination"
 *   orientation="horizontal"
 *   categories={["California", "Texas", "New York"]}
 *   series={[{ name: "Shipments", data: [18420, 12980, 10210] }]}
 * />
 * ```
 */
export const BarChart = forwardRef<ECharts | null, BarChartProps>(
  (props, ref) => {
    const {
      "aria-label": ariaLabel,
      categories,
      series,
      orientation = "vertical",
      stacked = false,
      valueAxisLabel,
      valueFormatter,
      categoryLabelWidth,
      hiddenSeries,
      highlightedSeries,
      loading = false,
      emptyMessage,
      error,
      onRetry,
      onPress,
      showDataTable,
      group,
    } = props;
    const horizontal = orientation === "horizontal";
    const height =
      props.height ??
      (horizontal
        ? Math.max(120, categories.length * 32 + 24)
        : DEFAULT_CHART_HEIGHT);
    const showValueLabels =
      props.showValueLabels ?? (horizontal && series.length === 1);

    const [instance, setInstance] = useState<ECharts | null>(null);
    const chartRef = useMemo(
      () =>
        mergeRefs<ECharts | null>(
          (chart: ECharts | null) => setInstance(chart),
          ref,
        ),
      [ref],
    );

    const visibleSeries = useMemo(
      () =>
        series
          .map((s, i) => ({ ...s, color: s.color ?? getCategoricalColor(i) }))
          .filter((s) => !(hiddenSeries ?? []).includes(s.name)),
      [series, hiddenSeries],
    );

    useSeriesHighlight(instance, highlightedSeries, {
      names: visibleSeries.map((s) => s.name),
    });

    const option = useCallback(
      (theme: ChartTheme, size: ChartSize): EChartsCoreOption => {
        // Vertical labels get their category's slot, less a little air.
        const slotWidth = size.width
          ? Math.max(40, (size.width - 64) / Math.max(categories.length, 1) - 8)
          : 72;
        const formatAxis =
          valueFormatter ?? ((v: number) => compactNumber.format(v));
        const formatValue =
          valueFormatter ?? ((v: number) => groupedNumber.format(v));
        const topIndex = visibleSeries.length - 1;
        const end = horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0];
        const single = visibleSeries.length === 1;

        const categoryAxis = {
          type: "category",
          data: categories,
          inverse: horizontal,
          axisLine: { show: !horizontal },
          axisLabel: {
            width: categoryLabelWidth ?? (horizontal ? 160 : slotWidth),
            overflow: "truncate",
            // Show every label for a handful of categories (truncating long
            // ones); past that, let crowded labels drop out.
            interval: horizontal || categories.length <= 12 ? 0 : "auto",
            hideOverlap: !horizontal && categories.length > 12,
          },
        };
        const valueAxis = {
          type: "value",
          show: !showValueLabels,
          name: valueAxisLabel,
          nameLocation: "end",
          nameGap: horizontal ? 8 : 16,
          nameTextStyle: horizontal
            ? { align: "right", verticalAlign: "top", padding: [24, 0, 0, 0] }
            : { align: "left", padding: [0, 0, 0, -4] },
          axisLabel: { formatter: (v: number) => formatAxis(v) },
        };

        return {
          animationDuration: 400,
          grid: {
            left: 4,
            right: showValueLabels ? 64 : 16,
            top: !horizontal && valueAxisLabel ? 36 : 12,
            bottom: horizontal && valueAxisLabel && !showValueLabels ? 28 : 4,
            containLabel: true,
          },
          xAxis: horizontal ? valueAxis : categoryAxis,
          yAxis: horizontal ? categoryAxis : valueAxis,
          tooltip: {
            trigger: "axis",
            confine: true,
            axisPointer: {
              type: "shadow",
              shadowStyle: { color: withAlpha(theme.grid, 0.6) },
            },
            formatter: (params: unknown) =>
              renderTooltip({
                params,
                reverse: stacked && !horizontal,
                formatTitle: String,
                formatValue,
              }),
          },
          series: visibleSeries.map((s, index) => ({
            name: s.name,
            type: "bar",
            data: s.data,
            stack: stacked ? "total" : undefined,
            barGap: "16%",
            barCategoryGap: single ? "36%" : "28%",
            emphasis: { focus: "series" },
            blur: { itemStyle: { opacity: theme.dimmedOpacity } },
            itemStyle: {
              color: theme.resolve(s.color),
              borderColor: theme.surface,
              borderWidth: stacked ? 1 : 0,
              borderRadius: !stacked || index === topIndex ? end : 0,
            },
            showBackground: single && horizontal,
            backgroundStyle: {
              color: withAlpha(theme.grid, 0.5),
              borderRadius: end,
            },
            label: showValueLabels
              ? {
                  show: !stacked || index === topIndex,
                  position: horizontal ? "right" : "top",
                  color: theme.text,
                  fontFamily: theme.fontFamily,
                  fontSize: theme.fontSize.valueLabel,
                  formatter: (p: { value: number | null }) =>
                    p.value === null ? "" : formatValue(p.value),
                }
              : { show: false },
          })),
        };
      },
      [
        categories,
        visibleSeries,
        horizontal,
        stacked,
        valueAxisLabel,
        valueFormatter,
        showValueLabels,
        categoryLabelWidth,
      ],
    );

    const onEvents = useMemo<Record<string, ChartEventHandler> | undefined>(
      () =>
        onPress
          ? {
              click: (params) => {
                const p = params as {
                  name: string;
                  seriesName: string;
                  value: number | null;
                };
                onPress({
                  category: p.name,
                  series: p.seriesName,
                  value: p.value ?? null,
                });
              },
            }
          : undefined,
      [onPress],
    );

    const dataTable = useMemo<ChartTableData>(() => {
      const formatValue =
        valueFormatter ?? ((v: number) => groupedNumber.format(v));
      return {
        rowHeader: "Category",
        columns: visibleSeries.map((s) => s.name),
        rows: categories.map((category, index) => ({
          header: category,
          cells: visibleSeries.map((s) => {
            const value = s.data[index];
            return value === null || value === undefined
              ? "–"
              : formatValue(value);
          }),
        })),
      };
    }, [categories, visibleSeries, valueFormatter]);

    const errorMessage = getErrorMessage(error);
    if (errorMessage !== undefined || loading || categories.length === 0) {
      return (
        <ChartPlaceholder
          error={errorMessage}
          onRetry={onRetry}
          aria-label={ariaLabel}
          height={
            props.height ??
            (categories.length
              ? height
              : loading || errorMessage !== undefined
                ? DEFAULT_CHART_HEIGHT
                : 160)
          }
          loadingShape={
            loading ? (horizontal ? "barHorizontal" : "bar") : undefined
          }
          emptyMessage={emptyMessage}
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

BarChart.displayName = "BarChart";
