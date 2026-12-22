import type { EChartsCoreOption, ECharts, SetOptionOpts } from "echarts/core";
import * as echarts from "echarts/core";
import {
  AriaComponent,
  GridComponent,
  TooltipComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useMediaQuery } from "../utilities/useMediaQuery";
import { ChartTheme, readChartTheme } from "./palette";

import styles from "./Chart.module.scss";

// Everything a chart needs regardless of type. Chart types register their own
// modules (`echarts.use([...])`) so an app only bundles what it renders.
echarts.use([AriaComponent, GridComponent, TooltipComponent, CanvasRenderer]);

export const DEFAULT_CHART_HEIGHT = 280;

export type ChartOption =
  | EChartsCoreOption
  | ((theme: ChartTheme, size: ChartSize) => EChartsCoreOption);

/** The chart's rendered size, for options that adapt to space. */
export type ChartSize = { width: number; height: number };

export type ChartEventHandler = (params: unknown) => void;

export type ChartProps = {
  /**
   * An ECharts option object, or a function that receives the resolved
   * chart theme and returns one. Use the function form to color series with
   * chart roles such as `theme.resolve("categorical.2")`, or to adapt to
   * the chart's measured size (the function re-runs when it resizes).
   *
   * Memoize it: a new option object re-applies it to the chart.
   */
  option: ChartOption;
  /**
   * Height of the chart in pixels, or any CSS length.
   * @default 280
   */
  height?: number | string;
  /**
   * Describes the chart for assistive technology. ECharts adds a generated
   * summary of the series after it.
   */
  "aria-label"?: string;
  /**
   * ECharts events to listen for, keyed by event name (`click`,
   * `mouseover`, `brushEnd`, ...).
   */
  onEvents?: Partial<Record<string, ChartEventHandler>>;
  /**
   * Options for `setOption()`. Series are replaced rather than merged by
   * default, so a series dropped from `option` leaves the chart.
   * @default { lazyUpdate: true, replaceMerge: ["series"] }
   */
  setOptionOptions?: SetOptionOpts;
};

/**
 * Builds an ECharts theme from Easy UI's chart tokens, so every chart gets
 * the same type, axes, grid and tooltip without per-chart styling.
 */
export function createEChartsTheme(theme: ChartTheme) {
  const axisLabel = {
    color: theme.textSubdued,
    fontFamily: theme.fontFamily,
    fontSize: theme.fontSize.axis,
  };
  const axisCommon = {
    axisLabel,
    axisTick: { show: false },
    axisLine: { show: true, lineStyle: { color: theme.axis } },
    splitLine: { show: false, lineStyle: { color: theme.grid } },
    nameTextStyle: { ...axisLabel },
  };
  return {
    color: theme.categorical,
    backgroundColor: "transparent",
    textStyle: { fontFamily: theme.fontFamily, color: theme.text },
    categoryAxis: axisCommon,
    timeAxis: axisCommon,
    logAxis: axisCommon,
    valueAxis: {
      ...axisCommon,
      axisLine: { show: false },
      splitLine: { show: true, lineStyle: { color: theme.grid } },
    },
    tooltip: {
      backgroundColor: theme.surface,
      borderColor: theme.axis,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: {
        color: theme.text,
        fontFamily: theme.fontFamily,
        fontSize: 13,
      },
      extraCssText:
        "border-radius: 8px; box-shadow: 0 8px 20px -4px rgba(0, 8, 36, 0.14), 0 2px 4px -1px rgba(0, 8, 36, 0.06);",
    },
    line: {
      lineStyle: { width: 2 },
      symbol: "circle",
      symbolSize: 8,
      showSymbol: false,
    },
    bar: { barMaxWidth: 32 },
    pie: {
      itemStyle: { borderColor: theme.surface, borderWidth: 2 },
    },
  };
}

/**
 * A `<Chart />` renders any Apache ECharts visualization, styled by Easy UI's
 * chart tokens.
 *
 * It owns the ECharts instance: creating it, applying option updates,
 * binding events, resizing with its container and disposing of it. The ref
 * exposes the instance for imperative calls like `dispatchAction`.
 *
 * Prefer `<TimeseriesChart />` for data over time. Reach for `<Chart />` when
 * you need a chart type it doesn't cover; register that type with
 * `echarts.use()` from `echarts/core` first.
 *
 * @example
 * ```tsx
 * import * as echarts from "echarts/core";
 * import { PieChart } from "echarts/charts";
 * echarts.use([PieChart]);
 *
 * <Chart
 *   aria-label="Shipments by carrier"
 *   option={{ series: [{ type: "pie", data }] }}
 * />
 * ```
 */
export const Chart = forwardRef<ECharts | null, ChartProps>((props, ref) => {
  const {
    option,
    height = DEFAULT_CHART_HEIGHT,
    "aria-label": ariaLabel,
    onEvents,
    setOptionOptions,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const [instance, setInstance] = useState<ECharts | null>(null);
  const [theme, setTheme] = useState<ChartTheme | null>(null);
  const [themeVersion, setThemeVersion] = useState(0);
  const [size, setSize] = useState<ChartSize>({ width: 0, height: 0 });
  // Only option functions depend on size; objects shouldn't re-apply on
  // every resize.
  const sizeKey =
    typeof props.option === "function" ? `${size.width}x${size.height}` : "";
  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
  );

  useImperativeHandle(ref, () => instance as ECharts, [instance]);

  // A color scheme change can swap the tokens beneath the chart. Canvas
  // holds resolved colors, so the chart has to be rebuilt to pick them up.
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!query) return;
    const onChange = () => setThemeVersion((v) => v + 1);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Canvas text drawn before the web font loads stays in the fallback font,
  // so redraw once fonts are ready.
  useEffect(() => {
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    if (!fonts || fonts.status === "loaded") return;
    let active = true;
    fonts.ready.then(() => {
      if (active) setThemeVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const resolvedTheme = readChartTheme(element);
    const chart = echarts.init(element, createEChartsTheme(resolvedTheme), {
      renderer: "canvas",
    });
    setTheme(resolvedTheme);
    setInstance(chart);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            chart.resize();
            setSize((prev) =>
              prev.width === element.clientWidth &&
              prev.height === element.clientHeight
                ? prev
                : { width: element.clientWidth, height: element.clientHeight },
            );
          })
        : null;
    observer?.observe(element);

    return () => {
      observer?.disconnect();
      chart.dispose();
      setInstance(null);
    };
  }, [themeVersion]);

  useEffect(() => {
    if (!instance || !theme) return;
    const resolved =
      typeof option === "function"
        ? option(theme, {
            width: size.width || containerRef.current?.clientWidth || 0,
            height: size.height || containerRef.current?.clientHeight || 0,
          })
        : option;
    instance.setOption(
      {
        ...resolved,
        // Reduced motion outranks the option: series draw in place. Set
        // explicitly both ways, since setOption merges into the last value.
        animation: prefersReducedMotion ? false : (resolved.animation ?? true),
        aria: {
          enabled: true,
          ...(ariaLabel ? { label: { description: ariaLabel } } : {}),
          ...(resolved.aria as object | undefined),
        },
      },
      { lazyUpdate: true, replaceMerge: ["series"], ...setOptionOptions },
    );
    // A tooltip open over the old data would describe points that are gone.
    instance.dispatchAction({ type: "hideTip" });
    // `size` is read through `sizeKey` so object options skip resizes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    instance,
    theme,
    option,
    ariaLabel,
    setOptionOptions,
    sizeKey,
    prefersReducedMotion,
  ]);

  useEffect(() => {
    if (!instance || !onEvents) return;
    const entries = Object.entries(onEvents).filter(
      (entry): entry is [string, ChartEventHandler] => !!entry[1],
    );
    entries.forEach(([name, handler]) => instance.on(name, handler));
    return () => {
      entries.forEach(([name, handler]) => instance.off(name, handler));
    };
  }, [instance, onEvents]);

  return (
    <div
      ref={containerRef}
      className={styles.Chart}
      style={{ height }}
      data-testid="chart"
    />
  );
});

Chart.displayName = "Chart";
