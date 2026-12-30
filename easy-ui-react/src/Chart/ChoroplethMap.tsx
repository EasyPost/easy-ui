import { MapChart } from "echarts/charts";
import { VisualMapComponent } from "echarts/components";
import type { ECharts, EChartsCoreOption } from "echarts/core";
import * as echarts from "echarts/core";
import React, { forwardRef, ReactNode, useCallback, useMemo } from "react";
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
import { ChartTheme } from "./palette";
import { renderItemTooltip } from "./tooltip";

echarts.use([MapChart, VisualMapComponent]);

/** A GeoJSON feature collection of the regions to draw. */
export type ChoroplethGeoJSON = {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    properties: Record<string, unknown> | null;
    geometry: unknown;
  }[];
};

export type ChoroplethDatum = {
  /** Matches the region's `nameProperty` in the GeoJSON. */
  name: string;
  value: number;
};

export type ChoroplethMapProps = {
  /** Describes the chart for assistive technology. */
  "aria-label": string;
  /**
   * Region outlines as GeoJSON. Easy UI ships no geometry, so apps only pay
   * for the maps they draw. `us-atlas` and `world-atlas`, converted with
   * `topojson-client`, are good sources.
   */
  geoJson: ChoroplethGeoJSON;
  /**
   * A unique name for this geometry. ECharts registers maps globally, so
   * two different maps must not share one.
   */
  mapName: string;
  /** Values by region. Regions without one are drawn as "no data". */
  data: ChoroplethDatum[];
  /**
   * The GeoJSON feature property that holds each region's name.
   * @default "name"
   */
  nameProperty?: string;
  /**
   * Set when the GeoJSON is already projected to screen coordinates, like
   * `us-atlas`'s Albers files, so it's drawn as is. Otherwise coordinates
   * are longitude and latitude.
   */
  projected?: boolean;
  /** Names the value in the tooltip and table, like `Shipments`. */
  valueLabel?: string;
  /**
   * Names the region column in the table.
   * @default "Region"
   */
  regionLabel?: string;
  /** Formats values in the tooltip and table. */
  valueFormatter?: (value: number) => string;
  /**
   * Height of the chart in pixels. The map keeps its aspect ratio within it.
   * @default 280
   */
  height?: number;
  /**
   * Labels the low and high ends of the color scale.
   * @default ["Fewer", "More"]
   */
  scaleLabels?: [low: string, high: string];
  /** Shows a placeholder while data loads. */
  loading?: boolean;
  /**
   * Shown when no region has a value.
   * @default "No data for this time range"
   */
  emptyMessage?: ReactNode;
  /** Called with the region a user clicked, for drilling into it. */
  onPress?: (event: { name: string; value: number | null }) => void;
  /** Shows the data as a table in place of the chart. */
  showDataTable?: boolean;
} & ChartErrorProps;

const groupedNumber = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

const IDENTITY_PROJECTION = {
  project: (point: number[]) => point,
  unproject: (point: number[]) => point,
};

/** Width over height of the geometry's bounding box. */
function getAspectRatio(geoJson: ChoroplethGeoJSON) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const visit = (coords: unknown): void => {
    if (!Array.isArray(coords)) return;
    if (typeof coords[0] === "number") {
      const [x, y] = coords as number[];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      return;
    }
    coords.forEach(visit);
  };
  geoJson.features.forEach((f) =>
    visit((f.geometry as { coordinates?: unknown } | null)?.coordinates),
  );
  const width = maxX - minX;
  const height = maxY - minY;
  return width > 0 && height > 0 ? width / height : 1;
}

// Room below the map for the color scale.
const SCALE_SPACE = 44;
const INSET = 4;

// ECharts keeps maps in a global registry by name.
const registered = new Map<string, ChoroplethGeoJSON>();

function ensureMap(mapName: string, geoJson: ChoroplethGeoJSON) {
  // Registering on every render would make ECharts re-parse the geometry;
  // only register a name's first, or changed, geometry.
  if (registered.get(mapName) === geoJson) return;
  echarts.registerMap(
    mapName,
    geoJson as unknown as Parameters<typeof echarts.registerMap>[1],
  );
  registered.set(mapName, geoJson);
}

/**
 * A `<ChoroplethMap />` shades regions by value, like shipments by state
 * or by destination country. It uses the sequential ramp: one hue, light
 * to dark. Regions without data stay a neutral fill.
 *
 * Bring your own geometry as GeoJSON. Prefer a ranked `<BarChart />` when
 * exact comparison matters more than geography: big regions draw the eye
 * whatever their value.
 *
 * @example
 * ```tsx
 * import { feature } from "topojson-client";
 * import states from "us-atlas/states-albers-10m.json";
 *
 * const geoJson = feature(states, states.objects.states);
 *
 * <ChoroplethMap
 *   aria-label="Shipments by state"
 *   mapName="us-states"
 *   geoJson={geoJson}
 *   projected
 *   data={[{ name: "California", value: 18420 }, ...]}
 * />
 * ```
 */
export const ChoroplethMap = forwardRef<ECharts | null, ChoroplethMapProps>(
  (props, ref) => {
    const {
      "aria-label": ariaLabel,
      geoJson,
      mapName,
      data,
      nameProperty,
      projected = false,
      valueLabel = "Value",
      regionLabel = "Region",
      valueFormatter,
      height = DEFAULT_CHART_HEIGHT,
      scaleLabels = ["Fewer", "More"],
      loading = false,
      emptyMessage,
      error,
      onRetry,
      onPress,
      showDataTable,
    } = props;

    ensureMap(mapName, geoJson);

    // ECharts squashes raw longitude and latitude to 0.75 height as a rough
    // projection. Projected geometry already has its shape.
    const aspectScale = projected ? 1 : 0.75;
    const aspect = useMemo(
      () => getAspectRatio(geoJson) * aspectScale,
      [geoJson, aspectScale],
    );

    const format = useMemo(
      () => valueFormatter ?? ((v: number) => groupedNumber.format(v)),
      [valueFormatter],
    );

    const option = useCallback(
      (theme: ChartTheme, size: ChartSize): EChartsCoreOption => {
        const values = data.map((d) => d.value);
        // Given a box, ECharts stretches the map to fill it. Fit it inside
        // instead, keeping its shape: ECharts sizes a map by its larger side.
        const boxWidth = Math.max(1, size.width - INSET * 2);
        const boxHeight = Math.max(1, size.height - INSET - SCALE_SPACE);
        const mapWidth = Math.min(boxWidth, boxHeight * aspect);
        const layoutSize = Math.max(mapWidth, mapWidth / aspect);
        return {
          animation: false,
          tooltip: {
            trigger: "item",
            confine: true,
            formatter: (p: { name: string; value: number; color: string }) =>
              renderItemTooltip({
                title: p.name,
                name: valueLabel,
                color: Number.isFinite(p.value)
                  ? p.color
                  : theme.incompleteFill,
                value: Number.isFinite(p.value) ? format(p.value) : "No data",
              }),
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
            // Regions without a value keep the neutral fill.
            outOfRange: { color: theme.incompleteFill },
          },
          series: [
            {
              type: "map",
              map: mapName,
              nameProperty,
              projection: projected ? IDENTITY_PROJECTION : undefined,
              aspectScale,
              roam: false,
              selectedMode: false,
              layoutCenter: [size.width / 2, INSET + boxHeight / 2],
              layoutSize,
              data,
              label: { show: false },
              itemStyle: {
                areaColor: theme.incompleteFill,
                borderColor: theme.surface,
                borderWidth: 1,
              },
              // Hover outlines the region rather than recoloring it, so its
              // value still reads.
              emphasis: {
                label: { show: false },
                itemStyle: {
                  areaColor: "inherit",
                  borderColor: theme.text,
                  borderWidth: 1.5,
                },
              },
            },
          ],
        };
      },
      [
        data,
        mapName,
        nameProperty,
        projected,
        aspectScale,
        aspect,
        valueLabel,
        format,
        scaleLabels,
      ],
    );

    const onEvents = useMemo<Record<string, ChartEventHandler> | undefined>(
      () =>
        onPress
          ? {
              click: (params) => {
                const p = params as { name: string; value: number };
                onPress({
                  name: p.name,
                  value: Number.isFinite(p.value) ? p.value : null,
                });
              },
            }
          : undefined,
      [onPress],
    );

    const dataTable = useMemo<ChartTableData>(
      () => ({
        rowHeader: regionLabel,
        columns: [valueLabel],
        rows: [...data]
          .sort((a, b) => b.value - a.value)
          .map((d) => ({ header: d.name, cells: [format(d.value)] })),
      }),
      [data, regionLabel, valueLabel, format],
    );

    const errorMessage = getErrorMessage(error);
    if (errorMessage !== undefined || loading || data.length === 0) {
      return (
        <ChartPlaceholder
          aria-label={ariaLabel}
          height={height}
          loadingShape={loading ? "map" : undefined}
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

ChoroplethMap.displayName = "ChoroplethMap";
