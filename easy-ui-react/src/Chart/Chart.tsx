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
import { ChartDataTable, ChartTableData } from "./ChartDataTable";
import { ChartTheme, readChartTheme } from "./palette";

import styles from "./Chart.module.scss";

// Everything a chart needs regardless of type. Chart types register their own
// modules (`echarts.use([...])`) so an app only bundles what it renders.
echarts.use([AriaComponent, GridComponent, TooltipComponent, CanvasRenderer]);

export const DEFAULT_CHART_HEIGHT = 280;

/** How long a chart waits for web fonts before drawing in the fallback. */
const FONT_WAIT_MS = 1000;

/** The CSS font shorthand canvas text is drawn in, for `document.fonts`. */
function getCanvasFont(element: Element | null) {
  if (!element) return undefined;
  const theme = readChartTheme(element);
  return `${theme.fontSize.axis}px ${theme.fontFamily}`;
}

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
  /**
   * The chart's data as a table. Screen readers get the table in place of
   * the canvas, which they can't read, and `showDataTable` shows it to
   * everyone. Easy UI's charts fill this in for you.
   */
  dataTable?: ChartTableData;
  /** Shows `dataTable` in place of the chart. */
  showDataTable?: boolean;
  /**
   * Charts that share a group share a crosshair and tooltip: hovering one
   * shows the same point on the others. Use it for charts over the same
   * time range, stacked one above another.
   */
  group?: string;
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
    // The same floating surface as Menu and Popover: `shadow.popup` carries
    // its own 1px edge, so there's no border. The tooltip is HTML inside the
    // chart, so it can use the tokens' CSS variables; its type comes from
    // the `.tooltip*` classes.
    tooltip: {
      backgroundColor: theme.surface,
      borderWidth: 0,
      padding: [8, 12],
      textStyle: { color: theme.text, fontFamily: theme.fontFamily },
      extraCssText:
        "border-radius: var(--ezui-shape-border-radius-lg); box-shadow: var(--ezui-shadow-popup);",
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
    dataTable,
    showDataTable = false,
    group,
  } = props;
  const tableShown = showDataTable && !!dataTable;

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

  // Canvas text keeps whatever font it was drawn in. Rather than draw in the
  // fallback and redraw (a visible flash, and a replayed entry animation),
  // wait for web fonts before the first draw, up to a second.
  // `document.fonts.status` can read "loaded" before the page has asked for
  // the font at all, so ask for the chart's own font.
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    const font = getCanvasFont(containerRef.current);
    if (!fonts || !font || fonts.check(font)) {
      setFontsReady(true);
      return;
    }
    let active = true;
    const done = () => {
      if (active) setFontsReady(true);
    };
    fonts.load(font).then(done, done);
    const timeout = setTimeout(done, FONT_WAIT_MS);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || !fontsReady) return;
    const resolvedTheme = readChartTheme(element);
    const chart = echarts.init(element, createEChartsTheme(resolvedTheme), {
      renderer: "canvas",
    });
    // Measure now, so the first option applies at the real size instead of
    // applying once and again when the observer first reports.
    setSize({ width: element.clientWidth, height: element.clientHeight });
    setTheme(resolvedTheme);
    setInstance(chart);

    // If the wait timed out and the chart drew in the fallback font, re-lay
    // it out in place once the font arrives: no new canvas, no replayed
    // animation.
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    const font = getCanvasFont(element);
    const drewInFallback = !!fonts && !!font && !fonts.check(font);
    const onFontsLoaded = () => {
      if (chart.isDisposed() || !font || !fonts?.check(font)) return;
      fonts.removeEventListener("loadingdone", onFontsLoaded);
      chart.resize();
    };
    if (drewInFallback) fonts?.addEventListener("loadingdone", onFontsLoaded);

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
      fonts?.removeEventListener("loadingdone", onFontsLoaded);
      chart.dispose();
      setInstance(null);
    };
    // The canvas unmounts while the table is shown, so it's rebuilt after.
  }, [themeVersion, tableShown, fontsReady]);

  useEffect(() => {
    if (!instance || instance.isDisposed()) return;
    instance.group = group ?? "";
    if (group) echarts.connect(group);
  }, [instance, group]);

  useEffect(() => {
    // The instance can be disposed in this same commit, when the canvas
    // unmounts for the data table.
    if (!instance || instance.isDisposed() || !theme) return;
    const resolved =
      typeof option === "function"
        ? option(theme, {
            width: size.width || containerRef.current?.clientWidth || 0,
            height: size.height || containerRef.current?.clientHeight || 0,
          })
        : option;
    // The hook only reports after mount; read the query directly so the
    // first draw already honors it.
    const reduceMotion =
      prefersReducedMotion ||
      (typeof window !== "undefined" &&
        !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    instance.setOption(
      {
        ...resolved,
        // Reduced motion outranks the option: series draw in place. Set
        // explicitly both ways, since setOption merges into the last value.
        animation: reduceMotion ? false : (resolved.animation ?? true),
        aria: {
          // With a data table, screen readers read that instead.
          enabled: !dataTable,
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
    dataTable,
  ]);

  useEffect(() => {
    if (!instance || instance.isDisposed() || !onEvents) return;
    const entries = Object.entries(onEvents).filter(
      (entry): entry is [string, ChartEventHandler] => !!entry[1],
    );
    entries.forEach(([name, handler]) => instance.on(name, handler));
    return () => {
      if (instance.isDisposed()) return;
      entries.forEach(([name, handler]) => instance.off(name, handler));
    };
  }, [instance, onEvents]);

  if (tableShown) {
    return (
      <ChartDataTable
        aria-label={ariaLabel}
        data={dataTable}
        maxHeight={height}
      />
    );
  }

  const canvas = (
    <div
      ref={containerRef}
      className={styles.Chart}
      style={{ height }}
      aria-hidden={dataTable ? true : undefined}
      data-testid="chart"
    />
  );
  if (!dataTable) return canvas;
  return (
    <div className={styles.root}>
      {canvas}
      <ChartDataTable aria-label={ariaLabel} data={dataTable} visuallyHidden />
    </div>
  );
});

Chart.displayName = "Chart";
