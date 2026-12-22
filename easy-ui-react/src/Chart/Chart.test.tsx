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
import { TimeseriesChart } from "./TimeseriesChart";

describe("chart palette", () => {
  it("should assign categorical slots in order, then fold into muted", () => {
    expect(getCategoricalColor(0)).toBe("categorical.1");
    expect(getCategoricalColor(5)).toBe("categorical.6");
    expect(getCategoricalColor(6)).toBe("muted");
  });

  it("should map chart roles to component tokens and pass CSS through", () => {
    expect(getChartColorCss("categorical.2")).toBe(
      "var(--ezui-c-chart-categorical-2)",
    );
    expect(getChartColorCss("positive")).toBe("var(--ezui-c-chart-positive)");
    expect(getChartColorCss("#123456")).toBe("#123456");
  });

  it("should fall back to design token values without CSS", () => {
    const theme = readChartTheme(null);
    expect(theme.categorical).toHaveLength(6);
    expect(theme.categorical[0]).toBe("#4571FF");
    expect(theme.resolve("categorical.1")).toBe("#4571FF");
    expect(theme.resolve("rebeccapurple")).toBe("rebeccapurple");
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
