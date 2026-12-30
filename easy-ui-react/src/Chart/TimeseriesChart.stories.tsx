import { Meta, StoryObj } from "@storybook/react-vite";
import React, { useState } from "react";
import { Button } from "../Button";
import { Card } from "../Card";
import { HorizontalStack } from "../HorizontalStack";
import { Text } from "../Text";
import { Toggle } from "../Toggle";
import { VerticalStack } from "../VerticalStack";
import { ChartLegend, useChartLegend } from "./ChartLegend";
import { getCategoricalColor } from "./palette";
import {
  apiRequests,
  carrierVolume,
  DAY,
  HOUR,
  labelsPurchased,
  labelsPurchasedPartial,
  labelsPurchasedPrior,
  lastValue,
  latency,
  NOW,
  sumSeries,
  TODAY,
  trackingStatus,
} from "./storyData";
import { TimeseriesChart, TimeseriesChartProps } from "./TimeseriesChart";

type Story = StoryObj<typeof TimeseriesChart>;

const meta: Meta<typeof TimeseriesChart> = {
  title: "Components/Charts/TimeseriesChart",
  component: TimeseriesChart,
  args: {
    "aria-label": "API requests per hour by resource",
    data: apiRequests,
    type: "line",
    height: 280,
  },
  argTypes: {
    type: { control: "inline-radio", options: ["line", "area", "bar"] },
    data: { control: false },
  },
  parameters: {
    chromatic: { prefersReducedMotion: "reduce" },
    controls: {
      include: ["type", "stacked", "height", "yAxisLabel", "loading"],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 880 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

const number = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function ChartCard({
  title,
  description,
  children,
  actions,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <Card>
      <VerticalStack gap="2">
        <HorizontalStack blockAlign="start" align="space-between" gap="2">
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
    </Card>
  );
}

const Template = (args: TimeseriesChartProps) => {
  const legend = useChartLegend(args.data.map((s) => s.name));
  return (
    <VerticalStack gap="1.5">
      <ChartLegend aria-label="Resources">
        {args.data.map((series, i) => (
          <ChartLegend.Item
            key={series.name}
            color={series.color ?? getCategoricalColor(i)}
            value={number.format(lastValue(series))}
            {...legend.getItemProps(series.name)}
          />
        ))}
      </ChartLegend>
      <TimeseriesChart {...args} {...legend.chartProps} />
    </VerticalStack>
  );
};

/**
 * Lines are the default. Hover the legend to bring a series forward; press
 * an item to hide its series.
 */
export const Line: Story = {
  render: Template.bind({}),
  args: {
    yAxisLabel: "Requests / hr",
  },
};

/**
 * `type="area"` adds a soft fill under the line, good for a single headline
 * measure.
 */
export const Area: Story = {
  render: (args) => {
    const [series] = labelsPurchased;
    return (
      <ChartCard title="Labels purchased" description="Last 30 days">
        <ChartLegend size="lg">
          <ChartLegend.Item
            name="Total"
            color="categorical.1"
            value={number.format(sumSeries(series))}
          />
          <ChartLegend.Item
            name="Daily average"
            color="muted"
            value={number.format(Math.round(sumSeries(series) / 30))}
          />
        </ChartLegend>
        <TimeseriesChart {...args} />
      </ChartCard>
    );
  },
  args: {
    "aria-label": "Labels purchased per day, last 30 days",
    data: labelsPurchased,
    type: "area",
    yAxisMinInterval: 1,
  },
};

/**
 * `type="bar"` stacks by default. Colors follow carriers in a fixed order,
 * so hiding one never repaints the rest.
 */
export const StackedBars: Story = {
  render: (args) => {
    const legend = useChartLegend(args.data.map((s) => s.name));
    return (
      <ChartCard
        title="Shipments by carrier"
        description="Last 21 days, by label purchase date"
      >
        <ChartLegend aria-label="Carriers">
          {args.data.map((series, i) => (
            <ChartLegend.Item
              key={series.name}
              color={getCategoricalColor(i)}
              value={compact.format(sumSeries(series))}
              {...legend.getItemProps(series.name)}
            />
          ))}
        </ChartLegend>
        <TimeseriesChart {...args} {...legend.chartProps} />
      </ChartCard>
    );
  },
  args: {
    "aria-label": "Shipments per day by carrier, last 21 days",
    data: carrierVolume,
    type: "bar",
    yAxisMinInterval: 1,
  },
};

/**
 * Status colors carry polarity. They're reserved for good/bad data and
 * always come with a label.
 */
export const StatusColors: Story = {
  render: (args) => (
    <ChartCard title="Tracking status" description="Last 14 days">
      <ChartLegend size="lg" aria-label="Tracking statuses">
        {args.data.map((series) => (
          <ChartLegend.Item
            key={series.name}
            name={series.name}
            color={series.color}
            value={compact.format(sumSeries(series))}
          />
        ))}
      </ChartLegend>
      <TimeseriesChart {...args} />
    </ChartCard>
  ),
  args: {
    "aria-label": "Trackers per day by status, last 14 days",
    data: trackingStatus,
    type: "bar",
  },
};

/**
 * `markers` flag events in time; `thresholds` flag limits. Tooltips take a
 * custom value format and a footer.
 */
export const MarkersAndThresholds: Story = {
  render: (args) => (
    <ChartCard
      title="Rate request latency"
      description="Last 72 hours, five-minute percentiles"
    >
      <ChartLegend aria-label="Percentiles">
        {args.data.map((series) => (
          <ChartLegend.Item
            key={series.name}
            name={series.name}
            color={series.color}
            value={`${lastValue(series)} ms`}
          />
        ))}
      </ChartLegend>
      <TimeseriesChart {...args} />
    </ChartCard>
  ),
  args: {
    "aria-label": "Rate request latency percentiles, last 72 hours",
    data: latency,
    yAxisLabel: "Latency",
    valueFormatter: (v: number) => `${number.format(v)} ms`,
    tooltipFooter: "Percentiles use a five-minute rolling window.",
    thresholds: [{ value: 1000, label: "SLA · 1,000 ms" }],
    markers: [
      { timestamp: NOW - 52 * HOUR, label: "Deploy v4.18" },
      {
        timestamp: NOW - 20 * HOUR,
        label: "Carrier API degraded",
        color: "alert",
      },
    ],
  },
};

/** `incompleteAfter` shades data that's still coming in, like today. */
export const IncompleteData: Story = {
  render: (args) => (
    <ChartCard
      title="Labels purchased"
      description="Today is still in progress"
    >
      <TimeseriesChart {...args} />
    </ChartCard>
  ),
  args: {
    "aria-label": "Labels purchased per day, last 30 days",
    data: labelsPurchasedPartial,
    type: "bar",
    stacked: false,
    incompleteAfter: TODAY - DAY,
  },
};

/** `onTimeRangeChange` turns on click-and-drag selection across time. */
export const TimeRangeSelection: Story = {
  render: (args) => {
    const [range, setRange] = useState<[number, number] | null>(null);
    const format = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
    });
    const data = range
      ? args.data.map((s) => ({
          ...s,
          data: s.data.filter(([t]) => t >= range[0] && t <= range[1]),
        }))
      : args.data;
    return (
      <ChartCard
        title="API requests"
        description={
          range
            ? `${format.format(range[0])} – ${format.format(range[1])}`
            : "Drag across the chart to zoom into a range"
        }
        actions={
          range && (
            <Button size="sm" variant="outlined" onPress={() => setRange(null)}>
              Reset
            </Button>
          )
        }
      >
        <TimeseriesChart
          {...args}
          data={data}
          onTimeRangeChange={(from, to) => setRange([from, to])}
        />
      </ChartCard>
    );
  },
  args: {
    "aria-label": "API requests per hour by resource",
    data: apiRequests,
    type: "area",
  },
};

/** `loading` swaps in a placeholder shaped like the chart. */
export const Loading: Story = {
  render: () => (
    <VerticalStack gap="3">
      <ChartCard title="Labels purchased">
        <ChartLegend size="lg">
          <ChartLegend.Item loading />
          <ChartLegend.Item loading />
        </ChartLegend>
        <TimeseriesChart
          aria-label="Labels purchased per day"
          data={[]}
          type="area"
          loading
        />
      </ChartCard>
      <ChartCard title="Shipments by carrier">
        <ChartLegend>
          <ChartLegend.Item loading />
          <ChartLegend.Item loading />
          <ChartLegend.Item loading />
        </ChartLegend>
        <TimeseriesChart
          aria-label="Shipments per day by carrier"
          data={[]}
          type="bar"
          loading
        />
      </ChartCard>
    </VerticalStack>
  ),
};

/** With no points to plot, the chart says so instead of drawing bare axes. */
export const Empty: Story = {
  render: (args) => (
    <ChartCard title="Returns" description="Last 7 days">
      <TimeseriesChart {...args} />
    </ChartCard>
  ),
  args: {
    "aria-label": "Returns per day, last 7 days",
    data: [{ name: "Returns", data: [] }],
    emptyMessage: "No returns in the last 7 days",
    height: 200,
  },
};

/**
 * `comparison: true` draws a series as a dashed line that never stacks or
 * fills, for a prior period or a target. Shift its timestamps onto the
 * current period so the two line up. It defaults to the muted color and
 * doesn't use up a categorical slot; give its legend item `swatch="dashed"`.
 */
export const Comparison: Story = {
  render: () => {
    const [current] = labelsPurchased;
    return (
      <ChartCard title="Labels purchased" description="Last 30 days vs. prior">
        <ChartLegend size="lg">
          <ChartLegend.Item
            name="Last 30 days"
            color="categorical.1"
            value={number.format(sumSeries(current))}
          />
          <ChartLegend.Item
            name="Prior 30 days"
            color="muted"
            swatch="dashed"
            value={number.format(sumSeries(labelsPurchasedPrior))}
          />
        </ChartLegend>
        <TimeseriesChart
          aria-label="Labels purchased per day, last 30 days vs. the prior 30"
          type="area"
          data={[current, labelsPurchasedPrior]}
          yAxisMinInterval={1}
        />
      </ChartCard>
    );
  },
};

/**
 * Charts with the same `group` share a crosshair and tooltip: hover one
 * and the others show the same hour. Use it for charts over one time
 * range, stacked one above another.
 */
export const SyncedCrosshair: Story = {
  render: () => (
    <VerticalStack gap="3">
      <ChartCard title="API requests" description="Last 48 hours">
        <TimeseriesChart
          aria-label="API requests per hour"
          data={apiRequests}
          stacked
          type="area"
          height={200}
          group="api-health"
        />
      </ChartCard>
      <ChartCard title="Latency" description="Last 48 hours">
        <TimeseriesChart
          aria-label="Request latency percentiles per hour"
          data={latency.map((s) => ({ ...s, data: s.data.slice(-48) }))}
          height={200}
          valueFormatter={(v) => `${number.format(v)} ms`}
          group="api-health"
        />
      </ChartCard>
    </VerticalStack>
  ),
};

/**
 * `onPress` reports the point in time nearest a click, with every visible
 * series' value there, for drilling in. Make the drill-down reachable
 * without a pointer too, as the table view does here.
 */
export const DrillDown: Story = {
  render: function Render() {
    const [pressed, setPressed] = useState<string | null>(null);
    return (
      <ChartCard
        title="Shipments by carrier"
        description={pressed ?? "Click a day to see its shipments"}
      >
        <TimeseriesChart
          aria-label="Shipments per day by carrier"
          data={carrierVolume}
          type="bar"
          onPress={({ timestamp, values }) =>
            setPressed(
              `${new Date(timestamp).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              })}: ${values
                .map((v) => `${v.name} ${number.format(v.value ?? 0)}`)
                .join(", ")}`,
            )
          }
        />
      </ChartCard>
    );
  },
};

/**
 * Every chart renders its data as a table for screen readers, since they
 * can't read a canvas. `showDataTable` shows that table to everyone: offer
 * it as a "View as table" toggle for exact values.
 */
export const DataTable: Story = {
  render: function Render() {
    const [showTable, setShowTable] = useState(true);
    return (
      <ChartCard
        title="Shipments by carrier"
        description="Last 21 days"
        actions={
          <Toggle isSelected={showTable} onChange={setShowTable}>
            View as table
          </Toggle>
        }
      >
        <TimeseriesChart
          aria-label="Shipments per day by carrier"
          data={carrierVolume}
          type="bar"
          showDataTable={showTable}
        />
      </ChartCard>
    );
  },
};

/**
 * `error` replaces the chart with an error message: `true` for the default,
 * or a message of your own. Add `onRetry` for a "Try again" button.
 */
export const ErrorState: Story = {
  render: (args) => (
    <ChartCard title="Labels purchased" description="Last 30 days">
      <TimeseriesChart {...args} />
    </ChartCard>
  ),
  args: {
    "aria-label": "Labels purchased per day",
    data: labelsPurchased,
    error: true,
    onRetry: () => {},
    height: 200,
  },
};

/** A dashboard row: charts sized by their container. */
export const Dashboard: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 1200 }}>
        <Story />
      </div>
    ),
  ],
  render: () => {
    const legend = useChartLegend(carrierVolume.map((s) => s.name));
    const [labels] = labelsPurchasedPartial;
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: 16,
        }}
      >
        <ChartCard title="Labels purchased" description="Last 30 days">
          <ChartLegend size="lg">
            <ChartLegend.Item
              name="Total"
              color="categorical.1"
              value={compact.format(sumSeries(labels))}
            />
            <ChartLegend.Item
              name="Today so far"
              color="muted"
              value={number.format(lastValue(labels))}
            />
          </ChartLegend>
          <TimeseriesChart
            aria-label="Labels purchased per day, last 30 days"
            data={labelsPurchasedPartial}
            type="area"
            height={220}
            incompleteAfter={TODAY - DAY}
          />
        </ChartCard>
        <ChartCard title="Shipments by carrier" description="Last 21 days">
          <ChartLegend aria-label="Carriers">
            {carrierVolume.map((series, i) => (
              <ChartLegend.Item
                key={series.name}
                color={getCategoricalColor(i)}
                value={compact.format(sumSeries(series))}
                {...legend.getItemProps(series.name)}
              />
            ))}
          </ChartLegend>
          <TimeseriesChart
            aria-label="Shipments per day by carrier, last 21 days"
            data={carrierVolume}
            type="bar"
            height={220}
            {...legend.chartProps}
          />
        </ChartCard>
      </div>
    );
  },
};
