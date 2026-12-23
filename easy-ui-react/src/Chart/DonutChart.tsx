import { mergeRefs } from "@react-aria/utils";
import { PieChart } from "echarts/charts";
import type { ECharts, EChartsCoreOption } from "echarts/core";
import * as echarts from "echarts/core";
import React, {
  forwardRef,
  ReactNode,
  useCallback,
  useMemo,
  useState,
} from "react";
import { Chart, ChartEventHandler } from "./Chart";
import { ChartDataTable, ChartTableData } from "./ChartDataTable";
import {
  ChartErrorProps,
  ChartPlaceholder,
  getErrorMessage,
} from "./ChartPlaceholder";
import { ChartDatum } from "./fold";
import { ChartTheme, getCategoricalColor } from "./palette";
import { renderItemTooltip } from "./tooltip";
import { useSeriesHighlight } from "./useSeriesHighlight";

import styles from "./DonutChart.module.scss";

echarts.use([PieChart]);

export type DonutChartProps = {
  /** Describes the chart for assistive technology. */
  "aria-label": string;
  /**
   * Slices, largest first. Keep it to five or six; pass the data through
   * `foldSlices()` to fold the tail into "Other".
   */
  data: ChartDatum[];
  /**
   * Diameter in pixels.
   * @default 200
   */
  size?: number;
  /** Formats values in the tooltip and the default center value. */
  valueFormatter?: (value: number) => string;
  /**
   * The headline in the hole.
   * @default the formatted total
   */
  centerValue?: ReactNode;
  /** A short caption under the center value, like "shipments". */
  centerLabel?: ReactNode;
  /** Names of slices to leave off. Colors don't shift. */
  hiddenSeries?: string[];
  /** Name of a slice to bring forward while the rest fade back. */
  highlightedSeries?: string | null;
  /** Shows a placeholder ring while data loads. */
  loading?: boolean;
  /** Shown when every slice is zero. */
  emptyMessage?: ReactNode;
  /** Called with the slice a user clicked, for drilling into it. */
  onPress?: (event: { name: string; value: number }) => void;
  /** Shows the data as a table in place of the chart. */
  showDataTable?: boolean;
} & ChartErrorProps;

const groupedNumber = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

/**
 * A `<DonutChart />` shows how a whole splits into a few parts, with the
 * total in the middle.
 *
 * Reach for it sparingly: people compare lengths better than angles, so a
 * `<ProportionBar />` or `<BarChart />` usually reads faster. A donut earns
 * its place for one headline split with five or fewer parts.
 */
export const DonutChart = forwardRef<ECharts | null, DonutChartProps>(
  (props, ref) => {
    const {
      "aria-label": ariaLabel,
      data,
      size = 200,
      valueFormatter,
      centerValue,
      centerLabel,
      hiddenSeries,
      highlightedSeries,
      loading = false,
      emptyMessage = "Nothing to show yet",
      error,
      onRetry,
      onPress,
      showDataTable = false,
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

    const slices = useMemo(
      () =>
        data
          .map((d, i) => ({ ...d, color: d.color ?? getCategoricalColor(i) }))
          .filter((d) => !(hiddenSeries ?? []).includes(d.name)),
      [data, hiddenSeries],
    );
    const total = slices.reduce((sum, d) => sum + d.value, 0);
    const format = useMemo(
      () => valueFormatter ?? ((v: number) => groupedNumber.format(v)),
      [valueFormatter],
    );

    useSeriesHighlight(instance, highlightedSeries, {
      names: slices.map((s) => s.name),
      byDataName: true,
    });

    const option = useCallback(
      (theme: ChartTheme): EChartsCoreOption => ({
        animationDuration: 500,
        tooltip: {
          trigger: "item",
          confine: true,
          formatter: (p: {
            name: string;
            value: number;
            percent: number;
            color: string;
          }) =>
            renderItemTooltip({
              name: p.name,
              color: p.color,
              value: format(p.value),
              detail: `${Math.round(p.percent)}% of total`,
            }),
        },
        series: [
          {
            type: "pie",
            radius: ["64%", "92%"],
            padAngle: 1,
            minAngle: 2,
            avoidLabelOverlap: false,
            // `shape.border_radius.md`, as the bars use
            itemStyle: { borderRadius: 4 },
            label: { show: false },
            labelLine: { show: false },
            emphasis: { scale: true, scaleSize: 4, focus: "self" },
            blur: { itemStyle: { opacity: theme.dimmedOpacity } },
            data: slices.map((s) => ({
              name: s.name,
              value: s.value,
              itemStyle: { color: theme.resolve(s.color) },
            })),
          },
        ],
      }),
      [slices, format],
    );

    const onEvents = useMemo<Record<string, ChartEventHandler> | undefined>(
      () =>
        onPress
          ? {
              click: (params) => {
                const p = params as { name: string; value: number };
                onPress({ name: p.name, value: p.value });
              },
            }
          : undefined,
      [onPress],
    );

    const dataTable = useMemo<ChartTableData>(
      () => ({
        rowHeader: "Name",
        columns: ["Value", "Share"],
        rows: slices.map((s) => ({
          header: s.name,
          cells: [
            format(s.value),
            total ? `${Math.round((s.value / total) * 100)}%` : "–",
          ],
        })),
      }),
      [slices, format, total],
    );

    const errorMessage = getErrorMessage(error);
    if (errorMessage !== undefined || loading || total === 0) {
      return (
        <div className={styles.DonutChart} style={{ width: size }}>
          <ChartPlaceholder
            error={errorMessage}
            onRetry={onRetry}
            aria-label={ariaLabel}
            height={size}
            loadingShape={loading ? "donut" : undefined}
            emptyMessage={emptyMessage}
          />
        </div>
      );
    }

    if (showDataTable) {
      return <ChartDataTable aria-label={ariaLabel} data={dataTable} />;
    }

    return (
      <div className={styles.DonutChart} style={{ width: size }}>
        <Chart
          ref={chartRef}
          aria-label={ariaLabel}
          height={size}
          option={option}
          onEvents={onEvents}
          dataTable={dataTable}
        />
        <div className={styles.center} aria-hidden="true">
          <span className={styles.centerValue}>
            {centerValue ?? format(total)}
          </span>
          {centerLabel && (
            <span className={styles.centerLabel}>{centerLabel}</span>
          )}
        </div>
      </div>
    );
  },
);

DonutChart.displayName = "DonutChart";
