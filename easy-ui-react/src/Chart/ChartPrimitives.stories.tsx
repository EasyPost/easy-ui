import { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { Card } from "../Card";
import { Text } from "../Text";
import { VerticalStack } from "../VerticalStack";
import { BarChart } from "./BarChart";
import { ChartLegend, useChartLegend } from "./ChartLegend";
import { DonutChart } from "./DonutChart";
import { foldSlices } from "./fold";
import { InlineBar } from "./InlineBar";
import { ProportionBar } from "./ProportionBar";
import { Sparkline } from "./Sparkline";
import { StatTile } from "./StatTile";
import { ChoroplethMap } from "./ChoroplethMap";
import { usStatesGeoJson, worldGeoJson } from "./geoData";
import { Histogram } from "./Histogram";
import {
  buildPoints,
  countryShipments,
  DAY,
  percentile,
  stateShipments,
  TODAY,
  transitDays,
} from "./storyData";

const meta: Meta = {
  title: "Components/Charts/Primitives",
  parameters: { chromatic: { prefersReducedMotion: "reduce" } },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 880 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj;

const trend = (seed: number, t = 0.2) =>
  buildPoints({
    seed,
    base: 1000,
    count: 30,
    step: DAY,
    end: TODAY,
    trend: t,
    weekendDip: 0.4,
  }).map(([, v]) => v);

/** Change is colored by meaning, set with `increaseIs`, never by sign. */
export const StatTiles: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 16,
      }}
    >
      <Card>
        <StatTile
          label="Labels purchased"
          value="295.2K"
          change={0.124}
          comparisonLabel="vs. prior 30 days"
          sparkline={trend(3)}
          sparklineType="area"
        />
      </Card>
      <Card>
        <StatTile
          label="Exceptions"
          value="1,904"
          change={0.182}
          increaseIs="bad"
          comparisonLabel="vs. prior 30 days"
          sparkline={trend(9, 0.4)}
          sparklineType="bar"
          color="negative"
        />
      </Card>
      <Card>
        <StatTile
          label="Median latency"
          value="182"
          unit="ms"
          change={-0.08}
          increaseIs="bad"
          comparisonLabel="vs. last week"
        />
      </Card>
      <Card>
        <StatTile
          label="Refunds"
          value="$0"
          change={0}
          comparisonLabel="vs. last week"
        />
      </Card>
      <Card>
        <StatTile label="Loading" value="" loading sparkline={[]} />
      </Card>
    </div>
  ),
};

/** Plain SVG, cheap enough for a column of table cells. Nulls leave gaps. */
export const Sparklines: Story = {
  render: () => {
    const gappy = trend(5).map((v, i) => (i > 12 && i < 17 ? null : v));
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "120px 200px",
          gap: 12,
          alignItems: "center",
        }}
      >
        <Text variant="body2">Line</Text>
        <Sparkline data={trend(3)} />
        <Text variant="body2">Area</Text>
        <Sparkline data={trend(7)} type="area" color="categorical.3" />
        <Text variant="body2">Bar</Text>
        <Sparkline data={trend(11)} type="bar" color="categorical.4" />
        <Text variant="body2">With a gap</Text>
        <Sparkline data={gappy} color="categorical.2" />
        <Text variant="body2">One point</Text>
        <Sparkline data={[4]} />
      </div>
    );
  },
};

/** Parts of a whole. Hover a legend item to bring its segment forward. */
export const ProportionBars: Story = {
  render: () => {
    const legend = useChartLegend();
    return (
      <VerticalStack gap="4">
        <ProportionBar
          aria-label="Trackers by status"
          data={[
            { name: "Delivered", value: 81240, color: "positive" },
            { name: "In transit", value: 21410, color: "neutral" },
            { name: "Delayed", value: 2240, color: "warning" },
            { name: "Exception", value: 1904, color: "negative" },
          ]}
          highlightedSeries={legend.highlightedSeries}
          getItemProps={(name) => ({
            onHoverChange: legend.getItemProps(name).onHoverChange,
          })}
        />
        <ProportionBar
          aria-label="Shipments by carrier"
          size="lg"
          legendValue="both"
          data={foldSlices([
            { name: "USPS", value: 110700 },
            { name: "UPS", value: 72800 },
            { name: "FedEx", value: 51200 },
            { name: "DHL Express", value: 24900 },
            { name: "Canada Post", value: 12100 },
            { name: "OnTrac", value: 9800 },
            { name: "LaserShip", value: 6400 },
          ])}
        />
        <ProportionBar aria-label="Empty" data={[{ name: "A", value: 0 }]} />
      </VerticalStack>
    );
  },
};

/** A bar behind a number, for comparing a column of values. */
export const InlineBars: Story = {
  render: () => (
    <div
      style={{ display: "grid", gridTemplateColumns: "160px 240px", gap: 8 }}
    >
      {[
        ["Reno, NV", 24000],
        ["Columbus, OH", 21400],
        ["Dallas–Fort Worth, TX", 18800],
        ["Toronto, ON", 5800],
        ["New site", 0],
      ].map(([name, value]) => (
        <React.Fragment key={name}>
          <Text variant="body2">{name}</Text>
          <InlineBar
            value={Number(value)}
            max={24000}
            label={Number(value).toLocaleString()}
          />
        </React.Fragment>
      ))}
    </div>
  ),
};

const carriers = ["USPS", "UPS", "FedEx", "DHL Express", "Canada Post"];

/** One series ranked horizontally, with value labels instead of an axis. */
export const BarsRanked: Story = {
  render: () => (
    <Card>
      <BarChart
        aria-label="Shipments by destination"
        orientation="horizontal"
        categories={[
          "United States",
          "Canada",
          "United Kingdom of Great Britain and Northern Ireland",
          "Australia",
          "Germany",
        ]}
        series={[
          { name: "Shipments", data: [182400, 21480, 9870, 6420, 5980] },
        ]}
      />
    </Card>
  ),
};

/** Several series grouped side by side; the prior period stays muted. */
export const BarsGrouped: Story = {
  render: () => (
    <Card>
      <VerticalStack gap="2">
        <ChartLegend>
          <ChartLegend.Item name="This period" color="categorical.1" />
          <ChartLegend.Item name="Prior period" color="muted" />
        </ChartLegend>
        <BarChart
          aria-label="Average label cost by carrier"
          categories={carriers}
          series={[
            {
              name: "This period",
              data: [7.42, 11.85, 12.3, 24.1, 13.95],
              color: "categorical.1",
            },
            {
              name: "Prior period",
              data: [7.18, 12.4, 12.05, 26.3, 13.2],
              color: "muted",
            },
          ]}
          valueFormatter={(v) => `$${v.toFixed(2)}`}
        />
      </VerticalStack>
    </Card>
  ),
};

/** Stacked by service, with an interactive legend. */
export const BarsStacked: Story = {
  render: () => {
    const services = ["Ground", "2-day", "Overnight"];
    const legend = useChartLegend(services);
    return (
      <Card>
        <VerticalStack gap="2">
          <ChartLegend>
            {services.map((name, i) => (
              <ChartLegend.Item
                key={name}
                color={`categorical.${i + 1}`}
                {...legend.getItemProps(name)}
              />
            ))}
          </ChartLegend>
          <BarChart
            aria-label="Shipments by carrier and service speed"
            categories={carriers}
            stacked
            series={[
              { name: "Ground", data: [42000, 31000, 22000, 0, 6100] },
              { name: "2-day", data: [18000, 9800, 8700, 5200, 2100] },
              { name: "Overnight", data: [3100, 4400, 5100, 9800, 800] },
            ]}
            {...legend.chartProps}
          />
        </VerticalStack>
      </Card>
    );
  },
};

/** A donut for one headline split. Fold the tail with `foldSlices()`. */
export const Donut: Story = {
  render: () => {
    const data = foldSlices(
      [
        { name: "Ground Advantage", value: 48210 },
        { name: "Priority Mail", value: 22140 },
        { name: "UPS Ground", value: 18890 },
        { name: "FedEx Home Delivery", value: 9420 },
        { name: "UPS 2nd Day Air", value: 4210 },
        { name: "Priority Mail Express", value: 2980 },
        { name: "Media Mail", value: 640 },
      ],
      6,
    );
    const legend = useChartLegend(data.map((d) => d.name));
    return (
      <Card>
        <div
          style={{
            display: "flex",
            gap: 32,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <DonutChart
            aria-label="Shipments by service"
            data={data}
            centerLabel="shipments"
            {...legend.chartProps}
          />
          <ChartLegend aria-label="Services">
            <VerticalStack gap="1">
              {data.map((d) => (
                <ChartLegend.Item
                  key={d.name}
                  color={d.color}
                  value={d.value.toLocaleString()}
                  {...legend.getItemProps(d.name)}
                />
              ))}
            </VerticalStack>
          </ChartLegend>
        </div>
      </Card>
    );
  },
};

const median = percentile(transitDays, 0.5);
const p95 = percentile(transitDays, 0.95);

/**
 * A `<Histogram />` shows how values spread. Pass raw `values` and it
 * buckets them on round-number edges, or pass `bins` already counted.
 * `markers` call out points like the median or p95.
 */
export const Histograms: Story = {
  render: () => (
    <Card>
      <VerticalStack gap="2">
        <VerticalStack gap="0.5">
          <Text variant="subtitle1">Days in transit</Text>
          <Text variant="body2" color="neutral.600">
            2,000 delivered shipments, last 30 days
          </Text>
        </VerticalStack>
        <Histogram
          aria-label="Shipments by days in transit"
          values={transitDays}
          binCount={14}
          xAxisLabel="Days in transit"
          yAxisLabel="Shipments"
          markers={[
            { value: median, label: `Median ${median}d` },
            { value: p95, label: `p95 ${p95}d`, color: "warning" },
          ]}
        />
      </VerticalStack>
    </Card>
  ),
};

const shipments = new Intl.NumberFormat("en-US");

/**
 * A `<ChoroplethMap />` shades regions on the sequential ramp. Easy UI ships
 * no geometry: pass GeoJSON for the regions you need. These use `us-atlas`
 * (pre-projected, so `projected`) and `world-atlas`, converted with
 * `topojson-client`. Regions without data keep a neutral fill.
 */
export const Maps: Story = {
  render: () => (
    <VerticalStack gap="3">
      <Card>
        <VerticalStack gap="2">
          <Text variant="subtitle1">Shipments by state</Text>
          <ChoroplethMap
            aria-label="Shipments by destination state"
            mapName="us-states"
            geoJson={usStatesGeoJson}
            projected
            data={stateShipments}
            valueLabel="Shipments"
            regionLabel="State"
            valueFormatter={(v) => shipments.format(v)}
            height={360}
          />
        </VerticalStack>
      </Card>
      <Card>
        <VerticalStack gap="2">
          <Text variant="subtitle1">Shipments by destination country</Text>
          <ChoroplethMap
            aria-label="Shipments by destination country"
            mapName="world"
            geoJson={worldGeoJson}
            data={countryShipments}
            valueLabel="Shipments"
            regionLabel="Country"
            valueFormatter={(v) => shipments.format(v)}
            height={360}
          />
        </VerticalStack>
      </Card>
    </VerticalStack>
  ),
};
