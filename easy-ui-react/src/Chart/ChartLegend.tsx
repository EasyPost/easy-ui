import React, {
  createContext,
  CSSProperties,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { classNames, variationName } from "../utilities/css";
import { ChartColor, getChartColorCss } from "./palette";

import styles from "./ChartLegend.module.scss";

type LegendSize = "sm" | "lg";

const LegendSizeContext = createContext<LegendSize>("sm");

export type ChartLegendProps = {
  /** `ChartLegend.Item`s. */
  children: ReactNode;
  /**
   * `sm` is a compact row for multi-series charts. `lg` gives each series a
   * headline value, for dashboard cards.
   * @default "sm"
   */
  size?: LegendSize;
  /** Names the legend for assistive technology. */
  "aria-label"?: string;
};

export type ChartLegendItemProps = {
  /** Series name. Match it to the series' `name` on the chart. */
  name?: string;
  /** The series' chart color role or CSS color. */
  color?: ChartColor | string;
  /** A formatted value, like a total or the latest reading. */
  value?: ReactNode;
  /** Unit shown after the value, like `ms` or `%`. */
  unit?: string;
  /**
   * `dashed` matches a comparison series, like a prior period.
   * @default "dot"
   */
  swatch?: "dot" | "dashed";
  /** Dims the item to show its series is hidden. */
  inactive?: boolean;
  /** Renders a placeholder while data loads. */
  loading?: boolean;
  /**
   * Makes the item a toggle button. Usually from `useChartLegend()`.
   */
  onPress?: () => void;
  /**
   * Called as the pointer or focus enters and leaves the item. Usually from
   * `useChartLegend()`, to bring the series forward on the chart.
   */
  onHoverChange?: (isHovered: boolean) => void;
};

/**
 * A `<ChartLegend />` names the series on a chart and can carry each one's
 * headline value.
 *
 * Legends sit outside the chart canvas so they're real, focusable text.
 * Wire them to a chart with `useChartLegend()` to let users hover a series
 * to bring it forward and press one to hide it.
 *
 * @example
 * ```tsx
 * const legend = useChartLegend();
 *
 * <ChartLegend>
 *   <ChartLegend.Item name="USPS" color="categorical.1" value="12,400"
 *     {...legend.getItemProps("USPS")} />
 * </ChartLegend>
 * <TimeseriesChart {...legend.chartProps} ... />
 * ```
 */
export function ChartLegend({
  children,
  size = "sm",
  "aria-label": ariaLabel = "Legend",
}: ChartLegendProps) {
  return (
    <LegendSizeContext.Provider value={size}>
      <div
        role="group"
        aria-label={ariaLabel}
        className={classNames(
          styles.ChartLegend,
          styles[variationName("size", size)],
        )}
      >
        {children}
      </div>
    </LegendSizeContext.Provider>
  );
}

function ChartLegendItem(props: ChartLegendItemProps) {
  const {
    name,
    color = "muted",
    swatch = "dot",
    value,
    unit,
    inactive = false,
    loading = false,
    onPress,
    onHoverChange,
  } = props;
  const size = useContext(LegendSizeContext);

  if (loading) {
    return (
      <div className={styles.item} aria-hidden="true">
        <span className={styles.header}>
          <span
            className={classNames(styles.skeletonBlock, styles.skeletonName)}
          />
        </span>
        {size === "lg" && (
          <span
            className={classNames(styles.skeletonBlock, styles.skeletonValue)}
          />
        )}
      </div>
    );
  }

  const header = (
    <span className={styles.header}>
      <span
        className={classNames(
          styles.swatch,
          swatch === "dashed" && styles.dashed,
        )}
        style={
          { "--ezui-chart-swatch": getChartColorCss(color) } as CSSProperties
        }
        aria-hidden="true"
      />
      <span className={styles.name}>{name}</span>
    </span>
  );

  const content = (
    <>
      {header}
      {value !== undefined && (
        <span className={styles.value}>
          {value}
          {unit && <span className={styles.unit}>{unit}</span>}
        </span>
      )}
    </>
  );

  const className = classNames(
    styles.item,
    onPress && styles.interactive,
    inactive && styles.inactive,
  );

  const hoverHandlers = onHoverChange
    ? {
        onPointerEnter: () => onHoverChange(true),
        onPointerLeave: () => onHoverChange(false),
        onFocus: () => onHoverChange(true),
        onBlur: () => onHoverChange(false),
      }
    : {};

  if (onPress) {
    return (
      <button
        type="button"
        className={className}
        aria-pressed={!inactive}
        onClick={onPress}
        {...hoverHandlers}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={className} {...hoverHandlers}>
      {content}
    </div>
  );
}

ChartLegendItem.displayName = "ChartLegend.Item";

ChartLegend.Item = ChartLegendItem;

/**
 * Connects a `<ChartLegend />` to a `<TimeseriesChart />`: hovering an item
 * brings its series forward, pressing it hides or shows the series. The last
 * visible series can't be hidden, so the chart never goes blank.
 *
 * Spread `chartProps` on the chart and `getItemProps(name)` on each item.
 */
export function useChartLegend(seriesNames?: string[]) {
  const [hiddenSeries, setHiddenSeries] = useState<string[]>([]);
  const [highlightedSeries, setHighlightedSeries] = useState<string | null>(
    null,
  );

  const toggle = useCallback(
    (name: string) => {
      setHiddenSeries((hidden) => {
        if (hidden.includes(name)) {
          return hidden.filter((n) => n !== name);
        }
        const total = seriesNames?.length;
        if (total !== undefined && hidden.length + 1 >= total) {
          return hidden;
        }
        return [...hidden, name];
      });
    },
    [seriesNames],
  );

  const getItemProps = useCallback(
    (name: string): Partial<ChartLegendItemProps> => ({
      name,
      inactive: hiddenSeries.includes(name),
      onPress: () => toggle(name),
      onHoverChange: (isHovered) =>
        setHighlightedSeries(
          isHovered && !hiddenSeries.includes(name) ? name : null,
        ),
    }),
    [hiddenSeries, toggle],
  );

  const chartProps = useMemo(
    () => ({ hiddenSeries, highlightedSeries }),
    [hiddenSeries, highlightedSeries],
  );

  return { chartProps, getItemProps, hiddenSeries, highlightedSeries };
}
