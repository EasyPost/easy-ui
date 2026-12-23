import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { render } from "../utilities/test";
import { ChartLegend, useChartLegend } from "./ChartLegend";
import {
  getCategoricalColor,
  getChartColorCss,
  readChartTheme,
  withAlpha,
} from "./palette";
import { foldSeries, foldSlices } from "./fold";
import { binValues } from "./Histogram";
import { ProportionBar } from "./ProportionBar";
import { Sparkline } from "./Sparkline";
import { StatTile } from "./StatTile";
import { TimeseriesChart, TimeseriesPoint } from "./TimeseriesChart";

describe("chart palette", () => {
  it("should assign categorical slots in order, then fold into muted", () => {
    expect(getCategoricalColor(0)).toBe("categorical.1");
    expect(getCategoricalColor(5)).toBe("categorical.6");
    expect(getCategoricalColor(6)).toBe("muted");
  });

  it("should map chart roles to component tokens and pass CSS through", () => {
    expect(getChartColorCss("categorical.2")).toBe(
      "var(--ezui-c-chart-categorical-2, var(--ezui-color-orange-600))",
    );
    expect(getChartColorCss("positive")).toBe(
      "var(--ezui-c-chart-positive, var(--ezui-color-positive-700))",
    );
    expect(getChartColorCss("#123456")).toBe("#123456");
  });

  it("should fall back to design token values without CSS", () => {
    const theme = readChartTheme(null);
    expect(theme.categorical).toHaveLength(6);
    expect(theme.categorical[0]).toBe("#4571FF");
    expect(theme.resolve("categorical.1")).toBe("#4571FF");
    expect(theme.resolve("rebeccapurple")).toBe("rebeccapurple");
  });

  it("should read overrides set on an ancestor", () => {
    const outer = document.createElement("div");
    outer.style.setProperty("--ezui-c-chart-categorical-1", "#123456");
    outer.style.setProperty("--ezui-c-chart-axis-font-size", "0.75rem");
    const inner = document.createElement("div");
    outer.appendChild(inner);
    document.body.appendChild(outer);
    const theme = readChartTheme(inner);
    expect(theme.categorical[0]).toBe("#123456");
    expect(theme.fontSize.axis).toBe(12);
    expect(theme.fontSize.annotation).toBe(11);
    outer.remove();
  });

  it("should apply alpha to hex colors only", () => {
    expect(withAlpha("#4571FF", 0.5)).toBe("#4571FF80");
    expect(withAlpha("#fff", 1)).toBe("#ffffffff");
    expect(withAlpha("rgb(0, 0, 0)", 0.5)).toBe("rgb(0, 0, 0)");
  });
});

describe("<ChartLegend />", () => {
  it("should render a named group of items", () => {
    render(
      <ChartLegend aria-label="Carriers">
        <ChartLegend.Item name="USPS" color="categorical.1" value="1,200" />
      </ChartLegend>,
    );
    expect(screen.getByRole("group", { name: "Carriers" })).toBeInTheDocument();
    expect(screen.getByText("USPS")).toBeInTheDocument();
    expect(screen.getByText("1,200")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("should toggle series with useChartLegend, keeping one visible", async () => {
    const user = userEvent.setup();
    const names = ["USPS", "UPS"];
    let hidden: string[] = [];
    function Example() {
      const legend = useChartLegend(names);
      hidden = legend.hiddenSeries;
      return (
        <ChartLegend>
          {names.map((name) => (
            <ChartLegend.Item key={name} {...legend.getItemProps(name)} />
          ))}
        </ChartLegend>
      );
    }
    render(<Example />);

    const usps = screen.getByRole("button", { name: "USPS" });
    const ups = screen.getByRole("button", { name: "UPS" });
    expect(usps).toHaveAttribute("aria-pressed", "true");

    await user.click(usps);
    expect(usps).toHaveAttribute("aria-pressed", "false");
    expect(hidden).toEqual(["USPS"]);

    // The last visible series can't be hidden.
    await user.click(ups);
    expect(ups).toHaveAttribute("aria-pressed", "true");
    expect(hidden).toEqual(["USPS"]);

    await user.click(usps);
    expect(hidden).toEqual([]);
  });
});

describe("<TimeseriesChart />", () => {
  it("should show a busy placeholder while loading", () => {
    render(<TimeseriesChart aria-label="Labels" data={[]} loading />);
    const placeholder = screen.getByRole("img", { name: "Labels (loading)" });
    expect(placeholder).toHaveAttribute("aria-busy", "true");
  });

  it("should show the empty message when there are no points", () => {
    render(
      <TimeseriesChart
        aria-label="Returns"
        data={[{ name: "Returns", data: [] }]}
        emptyMessage="No returns yet"
      />,
    );
    expect(screen.getByRole("img", { name: "Returns" })).toBeInTheDocument();
    expect(screen.getByText("No returns yet")).toBeInTheDocument();
  });
});

describe("folding into Other", () => {
  it("should keep the largest slices, fold the rest and color in order", () => {
    const folded = foldSlices(
      [
        { name: "C", value: 5 },
        { name: "A", value: 50 },
        { name: "B", value: 20 },
        { name: "D", value: 3 },
        { name: "E", value: 2 },
      ],
      3,
    );
    expect(folded.map((d) => [d.name, d.value, d.color])).toEqual([
      ["A", 50, "categorical.1"],
      ["B", 20, "categorical.2"],
      ["Other", 10, "muted"],
    ]);
  });

  it("should not fold when everything fits", () => {
    expect(foldSlices([{ name: "A", value: 1 }], 3)).toHaveLength(1);
  });

  it("should sum folded series point by point", () => {
    const series = [
      {
        name: "Big",
        data: [
          [1, 100],
          [2, 100],
        ] as TimeseriesPoint[],
      },
      {
        name: "Small",
        data: [
          [1, 1],
          [2, 2],
        ] as TimeseriesPoint[],
      },
      {
        name: "Tiny",
        data: [
          [1, 3],
          [2, null],
        ] as TimeseriesPoint[],
      },
    ];
    const folded = foldSeries(series, 2);
    expect(folded.map((s) => s.name)).toEqual(["Big", "Other"]);
    expect(folded[1].data).toEqual([
      [1, 4],
      [2, 2],
    ]);
    expect(folded[1].color).toBe("muted");
  });
});

describe("<StatTile />", () => {
  it("should announce direction in words, not color alone", () => {
    render(
      <StatTile
        label="Exceptions"
        value="1,904"
        change={0.182}
        increaseIs="bad"
      />,
    );
    expect(screen.getByText("1,904")).toBeInTheDocument();
    expect(screen.getByText(/Up/)).toBeInTheDocument();
    expect(screen.getByText("18.2%")).toBeInTheDocument();
  });

  it("should show a busy placeholder while loading", () => {
    const { container } = render(<StatTile label="Labels" value="" loading />);
    expect(container.querySelector("[aria-busy='true']")).toBeInTheDocument();
  });
});

describe("<ProportionBar />", () => {
  it("should name each part with its share", () => {
    render(
      <ProportionBar
        aria-label="Status"
        data={[
          { name: "Delivered", value: 3 },
          { name: "Exception", value: 1 },
        ]}
      />,
    );
    expect(screen.getByRole("group", { name: "Status" })).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();
    expect(screen.getByText("25%")).toBeInTheDocument();
  });

  it("should describe itself as an image without a legend", () => {
    render(
      <ProportionBar
        aria-label="Quota"
        showLegend={false}
        data={[
          { name: "Used", value: 1 },
          { name: "Left", value: 1 },
        ]}
      />,
    );
    expect(
      screen.getByRole("img", { name: "Quota: Used 50%, Left 50%" }),
    ).toBeInTheDocument();
  });
});

describe("<Sparkline />", () => {
  it("should be decorative unless labeled", () => {
    const { container, rerender } = render(<Sparkline data={[1, 2, 3]} />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    rerender(<Sparkline data={[1, 2, 3]} aria-label="Rising" />);
    expect(screen.getByRole("img", { name: "Rising" })).toBeInTheDocument();
  });
});

describe("binValues", () => {
  it("should bucket values on round-number edges", () => {
    const bins = binValues([0.4, 1.2, 1.9, 2.5, 9.6], 5);
    expect(bins[0].from).toBe(0);
    expect(bins.every((b) => b.to - b.from === 2)).toBe(true);
    expect(bins.reduce((n, b) => n + b.count, 0)).toBe(5);
    expect(bins[bins.length - 1].count).toBe(1);
  });

  it("should handle no values and a single repeated value", () => {
    expect(binValues([])).toEqual([]);
    expect(binValues([3, 3, 3])).toEqual([{ from: 3, to: 4, count: 3 }]);
  });
});
