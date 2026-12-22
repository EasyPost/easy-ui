// @vitest-environment node
import React from "react";
import { renderToString } from "react-dom/server";
import { BarChart } from "./BarChart";
import { Chart } from "./Chart";
import { ChartLegend } from "./ChartLegend";
import { DonutChart } from "./DonutChart";
import { Heatmap } from "./Heatmap";
import { InlineBar } from "./InlineBar";
import { ProportionBar } from "./ProportionBar";
import { Sparkline } from "./Sparkline";
import { StatTile } from "./StatTile";
import { TimeseriesChart } from "./TimeseriesChart";

const slices = [
  { name: "USPS", value: 60 },
  { name: "UPS", value: 40 },
];

describe("charts on the server", () => {
  it("should render canvas charts as empty containers", () => {
    const html = renderToString(
      <>
        <Chart aria-label="Custom" option={{ series: [] }} />
        <TimeseriesChart
          aria-label="Shipments"
          data={[{ name: "USPS", data: [[0, 1]] }]}
        />
        <BarChart
          aria-label="Bars"
          categories={["A", "B"]}
          series={[{ name: "Count", data: [1, 2] }]}
        />
        <DonutChart aria-label="Donut" data={slices} />
        <Heatmap
          aria-label="Heatmap"
          xCategories={["Mon"]}
          yCategories={["9am"]}
          data={[[0, 0, 1]]}
        />
      </>,
    );
    expect(html).toContain('data-testid="chart"');
  });

  it("should render HTML charts in full", () => {
    const html = renderToString(
      <>
        <StatTile label="Shipments" value="1,204" change={0.12} />
        <Sparkline data={[1, 3, null, 2]} />
        <ProportionBar aria-label="Carriers" data={slices} />
        <InlineBar value={3} max={4} label="75%" />
        <ChartLegend>
          <ChartLegend.Item name="USPS" color="categorical.1" />
        </ChartLegend>
      </>,
    );
    expect(html).toContain("Shipments");
    expect(html).toContain("USPS");
    expect(html).toContain("<svg");
  });
});
