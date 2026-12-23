import { Meta, StoryObj } from "@storybook/react-vite";
import React, {
  createContext,
  ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import { Button } from "../Button";
import { Card } from "../Card";
import { DataGrid } from "../DataGrid";
import { HorizontalStack } from "../HorizontalStack";
import { Text } from "../Text";
import { Toggle } from "../Toggle";
import { classNames } from "../utilities/css";
import { VerticalStack } from "../VerticalStack";
import { BarChart } from "./BarChart";
import { ChartLegend, useChartLegend } from "./ChartLegend";
import { DonutChart } from "./DonutChart";
import { foldSeries, foldSlices } from "./fold";
import { Heatmap, HeatmapCell } from "./Heatmap";
import { InlineBar } from "./InlineBar";
import { ProportionBar } from "./ProportionBar";
import { Sparkline } from "./Sparkline";
import { StatTile } from "./StatTile";
import { ChoroplethMap } from "./ChoroplethMap";
import { usStatesGeoJson } from "./geoData";
import { Histogram } from "./Histogram";
import {
  buildPoints,
  DAY,
  HOUR,
  NOW,
  percentile,
  stateShipments,
  TODAY,
  transitDays,
} from "./storyData";
import { TimeseriesChart, TimeseriesSeries } from "./TimeseriesChart";
// The AppShell dashboard's own panel, so the two stay in step.
import appShellStyles from "../AppShell/dashboard/Dashboard.module.scss";
import styles from "./DashboardStories.module.scss";

const meta: Meta = {
  title: "Components/Charts/Dashboard",
  parameters: {
    layout: "fullscreen",
    chromatic: { prefersReducedMotion: "reduce" },
  },
};

export default meta;

type Period = 7 | 30 | 90;

const number = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});
const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 1,
});

const sum = (s: TimeseriesSeries) =>
  s.data.reduce((total, [, v]) => total + (v ?? 0), 0);

// Nine carriers: more than the six categorical slots, so the chart folds
// the smallest into "Other".
const CARRIERS = [
  ["USPS", 4200],
  ["UPS", 2600],
  ["FedEx", 1900],
  ["DHL Express", 900],
  ["Canada Post", 450],
  ["OnTrac", 380],
  ["LaserShip", 260],
  ["Purolator", 140],
  ["Australia Post", 90],
] as const;

const SERVICES = [
  ["Ground Advantage", 48210],
  ["Priority Mail", 22140],
  ["UPS Ground", 18890],
  ["FedEx Home Delivery", 9420],
  ["UPS 2nd Day Air", 4210],
  ["Priority Mail Express", 2980],
  ["FedEx 2Day", 2410],
  ["DHL Express Worldwide", 1890],
  ["UPS Next Day Air Saver", 1210],
  ["Media Mail", 640],
  ["First-Class Package International", 410],
] as const;

// Long names on purpose: the horizontal bar chart truncates them.
const DESTINATIONS = [
  ["United States", 182400],
  ["Canada", 21480],
  ["United Kingdom of Great Britain and Northern Ireland", 9870],
  ["Australia", 6420],
  ["Germany", 5980],
  ["Mexico", 4310],
  ["Japan", 2870],
  ["Netherlands", 2110],
  ["France", 1940],
  ["Korea, Republic of", 1220],
] as const;

const WAREHOUSES = [
  "Reno, NV",
  "Columbus, OH",
  "Dallas–Fort Worth, TX",
  "Allentown, PA",
  "Atlanta, GA",
  "Ontario, CA",
  "Kent, WA",
  "Toronto, ON",
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, h) =>
  h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`,
);

function buildDashboard(period: Period, empty: boolean) {
  const scale = period / 30;

  const carrierSeries: TimeseriesSeries[] = CARRIERS.map(([name, base], i) => ({
    name,
    data: empty
      ? []
      : buildPoints({
          seed: 3 + i * 4,
          base,
          count: period,
          step: DAY,
          end: TODAY,
          weekendDip: 0.55,
          trend: 0.15,
        }),
  }));

  // Hourly latency: 2,160 points at 90 days. A six-hour metrics outage
  // leaves a gap rather than a misleading line to zero.
  const latencyRaw = [
    ["p50", 180, "categorical.1"],
    ["p95", 520, "categorical.2"],
    ["p99", 760, "categorical.4"],
  ] as const;
  const gapStart = NOW - Math.round(period * 0.4) * DAY;
  const latency: TimeseriesSeries[] = latencyRaw.map(
    ([name, base, color], i) => ({
      name,
      color,
      data: empty
        ? []
        : buildPoints({
            seed: 31 + i * 6,
            base,
            count: period * 24,
            step: HOUR,
            dailyWave: 0.25,
            noise: 0.18,
          }).map(([t, v]) =>
            t >= gapStart && t < gapStart + 6 * HOUR ? [t, null] : [t, v],
          ),
    }),
  );

  const labels = carrierSeries.reduce((total, s) => total + sum(s), 0);
  const labelTrend = empty
    ? []
    : carrierSeries[0].data.map((_, i) =>
        carrierSeries.reduce((total, s) => total + (s.data[i]?.[1] ?? 0), 0),
      );

  const services = foldSlices(
    SERVICES.map(([name, value]) => ({
      name,
      value: empty ? 0 : Math.round(value * scale),
    })),
    6,
  );

  const destinations = DESTINATIONS.map(([name, value]) => ({
    name,
    value: Math.round(value * scale),
  }));

  const costCarriers = ["USPS", "UPS", "FedEx", "DHL Express", "Canada Post"];
  const costThis = [7.42, 11.85, 12.3, 24.1, 13.95];
  const costPrior = [7.18, 12.4, 12.05, 26.3, 13.2];

  const heatmap: HeatmapCell[] = empty
    ? []
    : DAYS.flatMap((_, d) =>
        HOURS.map((_, h): HeatmapCell => {
          const workday = d < 5 ? 1 : 0.35;
          const curve = Math.max(0, Math.sin(((h - 6) / 14) * Math.PI));
          const wobble = ((d * 7 + h * 13) % 10) / 40;
          return [
            h,
            d,
            Math.round((curve * workday + wobble * curve) * 1000 * scale),
          ];
        }),
      );

  const warehouses = WAREHOUSES.map((name, i) => {
    const trend = buildPoints({
      seed: 71 + i * 3,
      base: 1000 - i * 90,
      count: 14,
      step: DAY,
      end: TODAY,
      weekendDip: 0.4,
      trend: i % 3 === 0 ? 0.3 : i % 3 === 1 ? -0.25 : 0,
    }).map(([, v]) => v);
    const shipped = Math.round((24000 - i * 2600) * scale);
    return {
      key: name,
      warehouse: name,
      shipped,
      trend,
      onTime: 0.97 - i * 0.012,
      exceptions: Math.round((40 + ((i * 37) % 90)) * scale),
    };
  });

  return {
    carrierSeries,
    latency,
    labels,
    labelTrend,
    services,
    destinations,
    costCarriers,
    costThis,
    costPrior,
    heatmap,
    warehouses: empty ? [] : warehouses,
  };
}

type ContainerStyle = "panel" | "card";
const ContainerStyleContext = createContext<ContainerStyle>("panel");

/**
 * The container around each chart. Charts draw no chrome of their own, so
 * any container works; `panel` is the AppShell dashboard's borderless white
 * panel, `card` is today's `<Card>`.
 */
function Surface({ children }: { children: ReactNode }) {
  const style = useContext(ContainerStyleContext);
  return style === "card" ? (
    <Card>{children}</Card>
  ) : (
    <section className={classNames(appShellStyles.panel, styles.panelFill)}>
      {children}
    </section>
  );
}

function Panel({
  title,
  description,
  children,
  wide = false,
  actions,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
  actions?: ReactNode;
}) {
  return (
    <div className={wide ? styles.wide : undefined}>
      <Surface>
        <VerticalStack gap="2">
          <HorizontalStack align="space-between" blockAlign="start" gap="2">
            <VerticalStack gap="0.5">
              <Text variant="subtitle1">{title}</Text>
              {description && (
                <Text variant="body2" color="neutral.600">
                  {description}
                </Text>
              )}
            </VerticalStack>
            {actions}
          </HorizontalStack>
          {children}
        </VerticalStack>
      </Surface>
    </div>
  );
}

/**
 * A shipping overview that exercises every chart primitive at once.
 *
 * Stress points: switch periods (90 days puts 2,160 hourly points on the
 * latency chart), nine carriers and eleven services that fold into "Other",
 * truncated country names, a metrics gap, loading and empty states, and a
 * narrow container that collapses the grid to one column.
 */
export const ShippingOverview: StoryObj = {
  render: () => {
    const [period, setPeriod] = useState<Period>(30);
    const [loading, setLoading] = useState(false);
    const [empty, setEmpty] = useState(false);
    const [narrow, setNarrow] = useState(false);
    const [failed, setFailed] = useState(false);
    const [tables, setTables] = useState(false);
    const [container, setContainer] = useState<ContainerStyle>("panel");

    const data = useMemo(() => buildDashboard(period, empty), [period, empty]);
    const carriers = useMemo(
      () => foldSeries(data.carrierSeries, 6),
      [data.carrierSeries],
    );
    const carrierLegend = useChartLegend(carriers.map((s) => s.name));
    const serviceLegend = useChartLegend(data.services.map((s) => s.name));
    const statusLegend = useChartLegend();
    const statusMix = empty
      ? []
      : [
          { name: "Delivered", value: 81240, color: "positive" },
          { name: "In transit", value: 21410, color: "neutral" },
          { name: "Out for delivery", value: 6020, color: "sequential.3" },
          { name: "Delayed", value: 2240, color: "warning" },
          { name: "Exception", value: 1904, color: "negative" },
        ];
    const maxShipped = Math.max(...data.warehouses.map((w) => w.shipped), 1);
    const rangeLabel = `Last ${period} days`;
    // Shared by every canvas chart: loading, a failed load, or a table view.
    const chartState = {
      loading,
      error: failed,
      onRetry: () => setFailed(false),
      showDataTable: tables,
    };
    const states = empty
      ? []
      : stateShipments.map((d) => ({
          ...d,
          value: Math.round((d.value * period) / 30),
        }));
    const transit = empty ? [] : transitDays;

    return (
      <div
        className={classNames(
          styles.page,
          container === "card" && styles.pageCards,
        )}
        style={{ maxWidth: narrow ? 420 : 1440 }}
      >
        <ContainerStyleContext.Provider value={container}>
          <VerticalStack gap="3">
            <HorizontalStack
              align="space-between"
              blockAlign="center"
              gap="2"
              wrap
            >
              <VerticalStack gap="0.5">
                <Text variant="heading4" as="h1">
                  Shipping overview
                </Text>
                <Text variant="body2" color="neutral.600">
                  {rangeLabel} · sample data
                </Text>
              </VerticalStack>
              <HorizontalStack gap="2" blockAlign="center" wrap>
                <HorizontalStack gap="1">
                  {([7, 30, 90] as Period[]).map((p) => (
                    <Button
                      key={p}
                      size="sm"
                      variant={p === period ? "filled" : "outlined"}
                      color={p === period ? "primary" : "support"}
                      onPress={() => setPeriod(p)}
                    >
                      {p}D
                    </Button>
                  ))}
                </HorizontalStack>
                <Toggle isSelected={loading} onChange={setLoading}>
                  Loading
                </Toggle>
                <Toggle isSelected={empty} onChange={setEmpty}>
                  Empty
                </Toggle>
                <Toggle isSelected={failed} onChange={setFailed}>
                  Error
                </Toggle>
                <Toggle isSelected={tables} onChange={setTables}>
                  Tables
                </Toggle>
                <Toggle isSelected={narrow} onChange={setNarrow}>
                  Narrow
                </Toggle>
                <Toggle
                  isSelected={container === "card"}
                  onChange={(on) => setContainer(on ? "card" : "panel")}
                >
                  Card style
                </Toggle>
              </HorizontalStack>
            </HorizontalStack>

            <div className={styles.stats}>
              <Surface>
                <StatTile
                  loading={loading}
                  label="Labels purchased"
                  value={empty ? "—" : compact.format(data.labels)}
                  change={empty ? null : 0.124}
                  comparisonLabel={`vs. prior ${period} days`}
                  sparkline={data.labelTrend}
                  sparklineType="area"
                />
              </Surface>
              <Surface>
                <StatTile
                  loading={loading}
                  label="Postage spend"
                  value={
                    empty ? "—" : compactCurrency.format(data.labels * 9.12)
                  }
                  change={empty ? null : 0.031}
                  increaseIs="neutral"
                  comparisonLabel={`vs. prior ${period} days`}
                  sparkline={data.labelTrend.map((v) =>
                    v === null ? null : v * 9.12,
                  )}
                  color="categorical.4"
                />
              </Surface>
              <Surface>
                <StatTile
                  loading={loading}
                  label="On-time delivery"
                  value={empty ? "—" : "94.2"}
                  unit={empty ? undefined : "%"}
                  change={empty ? null : -1.3}
                  changeFormatter={(c) => `${c.toFixed(1)} pts`}
                  comparisonLabel={`vs. prior ${period} days`}
                />
              </Surface>
              <Surface>
                <StatTile
                  loading={loading}
                  label="Exceptions"
                  value={
                    empty
                      ? "—"
                      : number.format(Math.round(1904 * (period / 30)))
                  }
                  change={empty ? null : 0.182}
                  increaseIs="bad"
                  comparisonLabel={`vs. prior ${period} days`}
                  sparkline={
                    empty
                      ? undefined
                      : buildPoints({
                          seed: 91,
                          base: 60,
                          count: period,
                          step: DAY,
                          trend: 0.4,
                        }).map(([, v]) => v)
                  }
                  sparklineType="bar"
                  color="negative"
                />
              </Surface>
            </div>

            <div className={styles.grid}>
              <Panel
                wide
                title="Shipments by carrier"
                description={`${rangeLabel}, by label purchase date. Smaller carriers fold into Other.`}
              >
                <ChartLegend aria-label="Carriers">
                  {carriers.map((s) =>
                    loading ? (
                      <ChartLegend.Item key={s.name} loading />
                    ) : (
                      <ChartLegend.Item
                        key={s.name}
                        color={s.color}
                        value={compact.format(sum(s))}
                        {...carrierLegend.getItemProps(s.name)}
                      />
                    ),
                  )}
                </ChartLegend>
                <TimeseriesChart
                  aria-label={`Shipments per day by carrier, ${rangeLabel.toLowerCase()}`}
                  data={carriers}
                  type="bar"
                  height={260}
                  yAxisMinInterval={1}
                  incompleteAfter={TODAY - DAY}
                  {...chartState}
                  emptyMessage="No shipments in this period"
                  {...carrierLegend.chartProps}
                />
              </Panel>

              <Panel title="Service mix" description={rangeLabel}>
                <HorizontalStack gap="3" blockAlign="center" wrap>
                  <DonutChart
                    aria-label={`Shipments by service, ${rangeLabel.toLowerCase()}`}
                    data={data.services}
                    size={168}
                    centerValue={compact.format(
                      data.services.reduce((t, s) => t + s.value, 0),
                    )}
                    centerLabel="shipments"
                    {...chartState}
                    emptyMessage="No shipments"
                    {...serviceLegend.chartProps}
                  />
                  <div style={{ flex: "1 1 160px", minWidth: 0 }}>
                    <ChartLegend aria-label="Services">
                      <VerticalStack gap="1">
                        {data.services.map((s) =>
                          loading ? (
                            <ChartLegend.Item key={s.name} loading />
                          ) : (
                            <ChartLegend.Item
                              key={s.name}
                              color={s.color}
                              value={compact.format(s.value)}
                              {...serviceLegend.getItemProps(s.name)}
                            />
                          ),
                        )}
                      </VerticalStack>
                    </ChartLegend>
                  </div>
                </HorizontalStack>
              </Panel>

              <Panel title="Top destinations" description={rangeLabel}>
                <BarChart
                  aria-label={`Shipments by destination country, ${rangeLabel.toLowerCase()}`}
                  orientation="horizontal"
                  categories={empty ? [] : data.destinations.map((d) => d.name)}
                  series={[
                    {
                      name: "Shipments",
                      data: data.destinations.map((d) => d.value),
                    },
                  ]}
                  valueFormatter={(v) => compact.format(v)}
                  categoryLabelWidth={120}
                  {...chartState}
                  emptyMessage="No shipments"
                />
              </Panel>

              <Panel
                title="Average label cost"
                description="This period vs. prior"
              >
                <ChartLegend aria-label="Periods">
                  <ChartLegend.Item name="This period" color="categorical.1" />
                  <ChartLegend.Item name="Prior period" color="muted" />
                </ChartLegend>
                <BarChart
                  aria-label="Average label cost by carrier, this period vs. prior"
                  categories={empty ? [] : data.costCarriers}
                  series={[
                    {
                      name: "This period",
                      data: data.costThis,
                      color: "categorical.1",
                    },
                    {
                      name: "Prior period",
                      data: data.costPrior,
                      color: "muted",
                    },
                  ]}
                  valueFormatter={(v) => currency.format(v)}
                  height={240}
                  {...chartState}
                  emptyMessage="No labels purchased"
                />
              </Panel>

              <Panel title="Delivery health" description={rangeLabel}>
                <VerticalStack gap="3">
                  <VerticalStack gap="1">
                    <Text variant="body2" weight="semibold">
                      Tracking status
                    </Text>
                    <ProportionBar
                      aria-label="Trackers by status"
                      data={statusMix}
                      legendValue="percent"
                      loading={loading}
                      emptyMessage="No trackers yet"
                      highlightedSeries={statusLegend.highlightedSeries}
                      getItemProps={(name) => ({
                        onHoverChange:
                          statusLegend.getItemProps(name).onHoverChange,
                      })}
                    />
                  </VerticalStack>
                  <VerticalStack gap="1">
                    <Text variant="body2" weight="semibold">
                      Address verification
                    </Text>
                    <ProportionBar
                      aria-label="Addresses by verification result"
                      size="sm"
                      data={
                        empty
                          ? []
                          : [
                              {
                                name: "Verified",
                                value: 9420,
                                color: "positive",
                              },
                              {
                                name: "Corrected",
                                value: 1210,
                                color: "neutral",
                              },
                              { name: "Failed", value: 186, color: "negative" },
                            ]
                      }
                      legendValue="both"
                      valueFormatter={(v) => compact.format(v)}
                      loading={loading}
                    />
                  </VerticalStack>
                  <VerticalStack gap="1">
                    <HorizontalStack align="space-between">
                      <Text variant="body2" weight="semibold">
                        Monthly label quota
                      </Text>
                      <Text variant="body2" color="neutral.600">
                        {empty ? "0" : "184K"} of 250K
                      </Text>
                    </HorizontalStack>
                    <ProportionBar
                      aria-label="Monthly label quota used"
                      size="sm"
                      showLegend={false}
                      data={[
                        {
                          name: "Used",
                          value: empty ? 0 : 184000,
                          color: "categorical.1",
                        },
                        {
                          name: "Remaining",
                          value: empty ? 250000 : 66000,
                          color: "var(--ezui-c-chart-grid)",
                        },
                      ]}
                      loading={loading}
                    />
                  </VerticalStack>
                </VerticalStack>
              </Panel>

              <Panel
                wide
                title="Rate API latency"
                description={`${rangeLabel}, hourly percentiles. A metrics outage leaves a gap.`}
              >
                <ChartLegend aria-label="Percentiles">
                  {data.latency.map((s) =>
                    loading ? (
                      <ChartLegend.Item key={s.name} loading />
                    ) : (
                      <ChartLegend.Item
                        key={s.name}
                        name={s.name}
                        color={s.color}
                        value={`${s.data[s.data.length - 1]?.[1] ?? "—"} ms`}
                      />
                    ),
                  )}
                </ChartLegend>
                <TimeseriesChart
                  aria-label={`Rate API latency percentiles, ${rangeLabel.toLowerCase()}`}
                  data={data.latency}
                  height={240}
                  valueFormatter={(v) => `${number.format(v)} ms`}
                  thresholds={[{ value: 1000, label: "SLA · 1,000 ms" }]}
                  markers={[
                    {
                      timestamp: NOW - Math.round(period * 0.7) * DAY,
                      label: "Deploy v4.18",
                    },
                    {
                      timestamp: NOW - Math.round(period * 0.2) * DAY,
                      label: "Carrier API degraded",
                      color: "alert",
                    },
                  ]}
                  tooltipFooter="Hourly percentiles of rate requests."
                  {...chartState}
                  emptyMessage="No requests in this period"
                />
              </Panel>

              <Panel
                title="Label purchases by hour"
                description="Local time, all warehouses"
              >
                <Heatmap
                  aria-label="Label purchases by day of week and hour"
                  xCategories={HOURS}
                  yCategories={DAYS}
                  data={data.heatmap}
                  valueLabel="Labels"
                  {...chartState}
                  emptyMessage="No purchases in this period"
                />
              </Panel>

              <Panel
                wide
                title="Shipments by state"
                description={`${rangeLabel}, US destinations`}
              >
                <ChoroplethMap
                  aria-label={`Shipments by destination state, ${rangeLabel.toLowerCase()}`}
                  mapName="us-states"
                  geoJson={usStatesGeoJson}
                  projected
                  data={states}
                  valueLabel="Shipments"
                  regionLabel="State"
                  valueFormatter={(v) => number.format(v)}
                  height={300}
                  emptyMessage="No shipments in this period"
                  {...chartState}
                />
              </Panel>

              <Panel
                title="Days in transit"
                description="Delivered shipments, label to delivery"
              >
                <Histogram
                  aria-label="Delivered shipments by days in transit"
                  values={transit}
                  binCount={14}
                  xAxisLabel="Days"
                  yAxisLabel="Shipments"
                  height={300}
                  markers={
                    transit.length
                      ? [
                          {
                            value: percentile(transit, 0.5),
                            label: "Median",
                          },
                          {
                            value: percentile(transit, 0.95),
                            label: "p95",
                            color: "warning",
                          },
                        ]
                      : undefined
                  }
                  emptyMessage="No deliveries in this period"
                  {...chartState}
                />
              </Panel>

              <div className={styles.full}>
                <Surface>
                  <VerticalStack gap="2">
                    <VerticalStack gap="0.5">
                      <Text variant="subtitle1">Warehouses</Text>
                      <Text variant="body2" color="neutral.600">
                        {rangeLabel}. Sparklines show the last 14 days.
                      </Text>
                    </VerticalStack>
                    <DataGrid
                      aria-label="Warehouse performance"
                      columns={[
                        { key: "warehouse", name: "Warehouse" },
                        { key: "shipped", name: "Shipped" },
                        { key: "trend", name: "14-day trend" },
                        { key: "onTime", name: "On time" },
                        { key: "exceptions", name: "Exceptions" },
                      ]}
                      rows={loading ? [] : data.warehouses}
                      renderColumnCell={(column) => column.name as string}
                      renderRowCell={(cell, columnKey, row) => {
                        if (columnKey === "shipped") {
                          return (
                            <InlineBar
                              value={row.shipped as number}
                              max={maxShipped}
                              label={number.format(row.shipped as number)}
                            />
                          );
                        }
                        if (columnKey === "trend") {
                          const trend = row.trend as (number | null)[];
                          const rising =
                            (trend[trend.length - 1] ?? 0) >= (trend[0] ?? 0);
                          return (
                            <div style={{ width: 120 }}>
                              <Sparkline
                                data={trend}
                                height={28}
                                color={
                                  rising ? "categorical.1" : "categorical.2"
                                }
                              />
                            </div>
                          );
                        }
                        if (columnKey === "onTime") {
                          return percent.format(cell as number);
                        }
                        if (columnKey === "exceptions") {
                          return number.format(cell as number);
                        }
                        return String(cell);
                      }}
                    />
                    {loading && (
                      <Text variant="body2" color="neutral.600">
                        Loading warehouses…
                      </Text>
                    )}
                    {!loading && empty && (
                      <Text variant="body2" color="neutral.600">
                        No warehouse activity in this period.
                      </Text>
                    )}
                  </VerticalStack>
                </Surface>
              </div>
            </div>
            <HorizontalStack gap="1" blockAlign="center">
              <Text variant="caption" color="neutral.600">
                Generated {new Date(NOW).toUTCString()} ·{" "}
                {number.format(
                  data.latency.reduce((t, s) => t + s.data.length, 0) +
                    data.carrierSeries.reduce((t, s) => t + s.data.length, 0),
                )}{" "}
                points plotted
              </Text>
            </HorizontalStack>
          </VerticalStack>
        </ContainerStyleContext.Provider>
      </div>
    );
  },
};
