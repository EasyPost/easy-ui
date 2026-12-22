import { Meta, StoryObj } from "@storybook/react-vite";
import { HeatmapChart, PieChart, BarChart } from "echarts/charts";
import { VisualMapComponent } from "echarts/components";
import * as echarts from "echarts/core";
import React, { useMemo } from "react";
import { Card } from "../Card";
import { HorizontalStack } from "../HorizontalStack";
import { Text } from "../Text";
import { VerticalStack } from "../VerticalStack";
import { Chart, ChartOption } from "./Chart";
import { ChartLegend } from "./ChartLegend";
import { StatTile } from "./StatTile";
import { buildPoints, DAY, TODAY } from "./storyData";
import { TimeseriesChart } from "./TimeseriesChart";
import {
  ChartColor,
  ChartTheme,
  getCategoricalColor,
  withAlpha,
} from "./palette";

// `<Chart />` only registers what every chart needs. Charts beyond the time
// series register their own types.
echarts.use([PieChart, BarChart, HeatmapChart, VisualMapComponent]);

type Story = StoryObj<typeof Chart>;

const meta: Meta<typeof Chart> = {
  title: "Components/Charts/Chart",
  component: Chart,
  parameters: {
    controls: { include: ["height"] },
    // Reduced motion turns off chart animation, so snapshots are stable.
    chromatic: { prefersReducedMotion: "reduce" },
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

const services = [
  { name: "Ground Advantage", value: 48210 },
  { name: "Priority Mail", value: 22140 },
  { name: "UPS Ground", value: 18890 },
  { name: "FedEx Home Delivery", value: 9420 },
  { name: "Other", value: 6120, color: "muted" as ChartColor },
];

/**
 * Any ECharts type works through `<Chart />`. Pass `option` as a function to
 * color data with chart roles. Five slices plus "Other" is the most a donut
 * should carry.
 */
export const Donut: Story = {
  render: (args) => {
    const total = services.reduce((sum, s) => sum + s.value, 0);
    const option = useMemo<ChartOption>(
      () => (theme: ChartTheme) => ({
        tooltip: {
          trigger: "item",
          formatter: (p: { name: string; value: number; percent: number }) =>
            `${echarts.format.encodeHTML(p.name)}<br/><b>${number.format(
              p.value,
            )}</b> · ${Math.round(p.percent)}%`,
        },
        series: [
          {
            type: "pie",
            radius: ["58%", "86%"],
            padAngle: 1,
            itemStyle: { borderRadius: 4 },
            label: { show: false },
            emphasis: { scale: true, scaleSize: 4 },
            data: services.map((s, i) => ({
              name: s.name,
              value: s.value,
              itemStyle: {
                color: theme.resolve(s.color ?? getCategoricalColor(i)),
              },
            })),
          },
        ],
      }),
      [],
    );
    return (
      <Card>
        <HorizontalStack gap="4" blockAlign="center" wrap>
          <div style={{ width: 240, position: "relative" }}>
            <Chart
              {...args}
              aria-label="Shipments by service, last 30 days"
              option={option}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                pointerEvents: "none",
                textAlign: "center",
              }}
            >
              <VerticalStack gap="0" inlineAlign="center">
                <Text variant="heading4">{number.format(total)}</Text>
                <Text variant="caption" color="neutral.600">
                  shipments
                </Text>
              </VerticalStack>
            </div>
          </div>
          <VerticalStack gap="1.5">
            <Text variant="subtitle1">Shipments by service</Text>
            <ChartLegend aria-label="Services">
              <VerticalStack gap="1">
                {services.map((s, i) => (
                  <ChartLegend.Item
                    key={s.name}
                    name={s.name}
                    color={s.color ?? getCategoricalColor(i)}
                    value={`${Math.round((s.value / total) * 100)}%`}
                  />
                ))}
              </VerticalStack>
            </ChartLegend>
          </VerticalStack>
        </HorizontalStack>
      </Card>
    );
  },
  args: { height: 240 },
};

const destinations = [
  { name: "California", value: 18420 },
  { name: "Texas", value: 12980 },
  { name: "New York", value: 10210 },
  { name: "Florida", value: 9875 },
  { name: "Illinois", value: 6120 },
  { name: "Washington", value: 5430 },
  { name: "Ohio", value: 4210 },
];

/**
 * A ranked list is a bar chart, not a pie. One series means one color and no
 * legend; value labels sit at the bar ends.
 */
export const RankedBars: Story = {
  render: (args) => {
    const option = useMemo<ChartOption>(
      () => (theme: ChartTheme) => ({
        grid: { left: 4, right: 56, top: 4, bottom: 4, containLabel: true },
        tooltip: { show: false },
        xAxis: { type: "value", show: false },
        yAxis: {
          type: "category",
          inverse: true,
          axisLine: { show: false },
          data: destinations.map((d) => d.name),
        },
        series: [
          {
            type: "bar",
            barWidth: 14,
            data: destinations.map((d) => d.value),
            itemStyle: {
              color: theme.resolve("categorical.1"),
              borderRadius: [0, 4, 4, 0],
            },
            showBackground: true,
            backgroundStyle: {
              color: withAlpha(theme.grid, 0.5),
              borderRadius: [0, 4, 4, 0],
            },
            label: {
              show: true,
              position: "right",
              color: theme.text,
              fontFamily: theme.fontFamily,
              formatter: (p: { value: number }) => number.format(p.value),
            },
          },
        ],
      }),
      [],
    );
    return (
      <Card>
        <VerticalStack gap="2">
          <Text variant="subtitle1">Top destinations</Text>
          <Chart
            {...args}
            aria-label="Shipments by destination state, top 7"
            option={option}
          />
        </VerticalStack>
      </Card>
    );
  },
  args: { height: 260 },
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, h) =>
  h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`,
);

const heatmap = DAYS.flatMap((_, d) =>
  HOURS.map((_, h) => {
    const workday = d < 5 ? 1 : 0.35;
    const curve = Math.max(0, Math.sin(((h - 6) / 14) * Math.PI));
    const wobble = ((d * 7 + h * 13) % 10) / 40;
    return [h, d, Math.round((curve * workday + wobble * curve) * 1000)];
  }),
);

/**
 * Magnitude uses the sequential ramp: one hue, light to dark.
 */
export const Heatmap: Story = {
  render: (args) => {
    const option = useMemo<ChartOption>(
      () => (theme: ChartTheme) => ({
        grid: { left: 4, right: 4, top: 4, bottom: 48, containLabel: true },
        tooltip: {
          formatter: (p: { value: [number, number, number] }) =>
            `${DAYS[p.value[1]]} ${HOURS[p.value[0]]}<br/><b>${number.format(
              p.value[2],
            )}</b> labels`,
        },
        xAxis: {
          type: "category",
          data: HOURS,
          axisLine: { show: false },
          splitArea: { show: false },
        },
        yAxis: {
          type: "category",
          data: DAYS,
          inverse: true,
          axisLine: { show: false },
          splitLine: { show: false },
        },
        visualMap: {
          min: 0,
          max: 1200,
          orient: "horizontal",
          left: "center",
          bottom: 0,
          itemWidth: 12,
          itemHeight: 160,
          calculable: false,
          text: ["More", "Fewer"],
          textStyle: { color: theme.textSubdued, fontFamily: theme.fontFamily },
          inRange: { color: theme.sequential },
        },
        series: [
          {
            type: "heatmap",
            data: heatmap,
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
      }),
      [],
    );
    return (
      <Card>
        <VerticalStack gap="2">
          <Text variant="subtitle1">Label purchases by hour</Text>
          <Chart
            {...args}
            aria-label="Label purchases by day of week and hour"
            option={option}
          />
        </VerticalStack>
      </Card>
    );
  },
  args: { height: 300 },
};

const ROLES: { group: string; description: string; colors: ChartColor[] }[] = [
  {
    group: "Categorical",
    description:
      "Unordered series (carriers, services, warehouses). Assigned in this order, never cycled; a seventh series folds into Other.",
    colors: [1, 2, 3, 4, 5, 6].map((i) => getCategoricalColor(i - 1)),
  },
  {
    group: "Sequential",
    description:
      "Magnitude with one hue, light to dark (heatmaps, choropleths).",
    colors: [
      "sequential.1",
      "sequential.2",
      "sequential.3",
      "sequential.4",
      "sequential.5",
    ],
  },
  {
    group: "Status",
    description:
      "Polarity only (delivered vs. exception). Reserved; always paired with a label.",
    colors: ["positive", "warning", "alert", "negative"],
  },
  {
    group: "Context",
    description: "A calm baseline for a single total, and gray for Other.",
    colors: ["neutral", "muted"],
  },
];

/**
 * Chart colors are picked by the job they do. Each role is a component
 * token (`--ezui-c-chart-*`) mapped to Easy UI design tokens, so a theme
 * restyles charts with everything else.
 */
export const Palette: Story = {
  render: () => (
    <VerticalStack gap="4">
      {ROLES.map((role) => (
        <VerticalStack key={role.group} gap="1.5">
          <VerticalStack gap="0.5">
            <Text variant="subtitle1">{role.group}</Text>
            <Text variant="body2" color="neutral.600">
              {role.description}
            </Text>
          </VerticalStack>
          <ChartLegend aria-label={`${role.group} colors`}>
            {role.colors.map((color) => (
              <ChartLegend.Item key={color} name={color} color={color} />
            ))}
          </ChartLegend>
        </VerticalStack>
      ))}
    </VerticalStack>
  ),
};

const THEMED_TOKENS = {
  "--ezui-c-chart-categorical-1": "var(--ezui-color-purple-500)",
  "--ezui-c-chart-categorical-2": "var(--ezui-color-green-600)",
  "--ezui-c-chart-grid": "var(--ezui-color-neutral-050)",
  "--ezui-c-chart-axis-font-size": "11px",
  "--ezui-c-chart-annotation-font-size": "10px",
  "--ezui-c-chart-legend-name-font-size": "12px",
  "--ezui-c-chart-legend-value-font-size": "12px",
  "--ezui-c-chart-legend-value-font-weight": "700",
  "--ezui-c-chart-stat-label-font-size": "12px",
  "--ezui-c-chart-stat-label-letter-spacing": "0.04em",
  "--ezui-c-chart-stat-value-font-size": "24px",
  "--ezui-c-chart-stat-value-font-weight": "600",
} as React.CSSProperties;

function ThemingSample({ title }: { title: string }) {
  const series = [
    {
      name: "Shipments",
      data: buildPoints({
        seed: 5,
        base: 1800,
        count: 30,
        step: DAY,
        end: TODAY,
        weekendDip: 0.5,
      }),
    },
    {
      name: "Returns",
      data: buildPoints({
        seed: 9,
        base: 420,
        count: 30,
        step: DAY,
        end: TODAY,
        weekendDip: 0.5,
      }),
    },
  ];
  return (
    <Card>
      <VerticalStack gap="2">
        <Text variant="overline">{title}</Text>
        <StatTile
          label="Labels purchased"
          value="48.2K"
          change={0.124}
          comparisonLabel="vs. prior 30 days"
        />
        <ChartLegend>
          <ChartLegend.Item
            name="Shipments"
            color="categorical.1"
            value="48.2K"
          />
          <ChartLegend.Item
            name="Returns"
            color="categorical.2"
            value="11.3K"
          />
        </ChartLegend>
        <TimeseriesChart
          aria-label="Shipments and returns per day"
          data={series}
          height={200}
          markers={[{ timestamp: TODAY - 9 * DAY, label: "Holiday cutoff" }]}
        />
      </VerticalStack>
    </Card>
  );
}

/**
 * Every chart reads `--ezui-c-chart-*` tokens, so setting them on any
 * ancestor restyles the charts inside: here, a plain `div` on the right.
 * Colors, the canvas type sizes and each HTML text role are all tokens.
 */
export const Theming: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: 16,
      }}
    >
      <ThemingSample title="Defaults" />
      <div style={THEMED_TOKENS}>
        <ThemingSample title="Overridden on a wrapper" />
      </div>
    </div>
  ),
};
