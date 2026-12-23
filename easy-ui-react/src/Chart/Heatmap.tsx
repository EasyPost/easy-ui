import { HeatmapChart } from "echarts/charts";
import { VisualMapComponent } from "echarts/components";
import type { ECharts, EChartsCoreOption } from "echarts/core";
import * as echarts from "echarts/core";
import React, { forwardRef, ReactNode, useCallback, useMemo } from "react";
import { Chart, ChartEventHandler } from "./Chart";
import { ChartTableData } from "./ChartDataTable";
import {
  ChartErrorProps,
  ChartPlaceholder,
  getErrorMessage,
} from "./ChartPlaceholder";
import { ChartTheme } from "./palette";
import { renderItemTooltip } from "./tooltip";

echarts.use([HeatmapChart, VisualMapComponent]);

/** A cell: indexes into `xCategories` and `yCategories`, then its value. */
export type HeatmapCell = [x: number, y: number, value: number];

export type HeatmapProps = {
  /** Describes the chart for assistive technology. */
  "aria-label": string;
  /** Column names, like hours. */
  xCategories: string[];
  /** Row names, like days of the week. */
  yCategories: string[];
  data: HeatmapCell[];
  /** What a value counts, for the tooltip. Like "labels". */
  valueLabel?: string;
  /** Formats values in the tooltip. */
  valueFormatter?: (value: number) => string;
  /**
   * Height of the chart in pixels.
   * @default 32px per row, plus the scale
   */
  height?: number;
  /**
   * Captions for the ends of the scale.
   * @default ["Fewer", "More"]
   */
  scaleLabels?: [low: string, high: string];
  /** Shows a placeholder grid while data loads. */
  loading?: boolean;
  /** Shown when there are no cells. */
  emptyMessage?: ReactNode;
  /** Called with the cell a user clicked, for drilling into it. */
  onPress?: (event: { x: string; y: string; value: number }) => void;
  /** Shows the data as a table in place of the chart. */
  showDataTable?: boolean;
} & ChartErrorProps;

const groupedNumber = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

/**
 * A `<Heatmap />` shows magnitude across two dimensions, like hour of day by
 * day of week. It uses the sequential ramp: one hue, light to dark.
 */
export const Heatmap = forwardRef<ECharts | null, HeatmapProps>(
  (props, ref) => {
    const {
      "aria-label": ariaLabel,
      xCategories,
      yCategories,
      data,
      valueLabel,
      valueFormatter,
      scaleLabels = ["Fewer", "More"],
      loading = false,
      emptyMessage,
      error,
      onRetry,
      onPress,
      showDataTable,
    } = props;
    const height = props.height ?? yCategories.length * 32 + 72;

    const option = useCallback(
      (theme: ChartTheme): EChartsCoreOption => {
        const format =
          valueFormatter ?? ((v: number) => groupedNumber.format(v));
        const values = data.map((d) => d[2]);
        return {
          animation: false,
          grid: { left: 4, right: 4, top: 4, bottom: 44, containLabel: true },
          tooltip: {
            confine: true,
            formatter: (p: { value: HeatmapCell; color: string }) =>
              renderItemTooltip({
                title: `${yCategories[p.value[1]]} · ${xCategories[p.value[0]]}`,
                name: valueLabel ?? "Value",
                color: p.color,
                value: format(p.value[2]),
              }),
          },
          xAxis: {
            type: "category",
            data: xCategories,
            axisLine: { show: false },
            axisLabel: { hideOverlap: true },
          },
          yAxis: {
            type: "category",
            data: yCategories,
            inverse: true,
            axisLine: { show: false },
            splitLine: { show: false },
          },
          visualMap: {
            min: Math.min(0, ...values),
            max: Math.max(1, ...values),
            orient: "horizontal",
            left: "center",
            bottom: 0,
            itemWidth: 10,
            itemHeight: 160,
            calculable: false,
            text: [scaleLabels[1], scaleLabels[0]],
            textStyle: {
              color: theme.textSubdued,
              fontFamily: theme.fontFamily,
              fontSize: theme.fontSize.axis,
            },
            inRange: { color: theme.sequential },
          },
          series: [
            {
              type: "heatmap",
              data,
              itemStyle: {
                borderColor: theme.surface,
                borderWidth: 2,
                borderRadius: 3,
              },
              emphasis: {
                itemStyle: { borderColor: theme.text, borderWidth: 1 },
              },
            },
          ],
        };
      },
      [data, xCategories, yCategories, valueLabel, valueFormatter, scaleLabels],
    );

    const onEvents = useMemo<Record<string, ChartEventHandler> | undefined>(
      () =>
        onPress
          ? {
              click: (params) => {
                const [x, y, value] = (params as { value: HeatmapCell }).value;
                onPress({ x: xCategories[x], y: yCategories[y], value });
              },
            }
          : undefined,
      [onPress, xCategories, yCategories],
    );

    // Rows read like the chart: one per y category, one column per x.
    const dataTable = useMemo<ChartTableData>(() => {
      const format = valueFormatter ?? ((v: number) => groupedNumber.format(v));
      const cells = new Map(data.map(([x, y, v]) => [`${x}:${y}`, v]));
      return {
        rowHeader: "",
        columns: xCategories,
        rows: yCategories.map((yName, y) => ({
          header: yName,
          cells: xCategories.map((_, x) => {
            const value = cells.get(`${x}:${y}`);
            return value === undefined ? "–" : format(value);
          }),
        })),
      };
    }, [data, xCategories, yCategories, valueFormatter]);

    const errorMessage = getErrorMessage(error);
    if (errorMessage !== undefined || loading || data.length === 0) {
      return (
        <ChartPlaceholder
          error={errorMessage}
          onRetry={onRetry}
          aria-label={ariaLabel}
          height={height}
          loadingShape={loading ? "heatmap" : undefined}
          emptyMessage={emptyMessage}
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

Heatmap.displayName = "Heatmap";
