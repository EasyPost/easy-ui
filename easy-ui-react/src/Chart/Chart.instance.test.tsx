import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { vi } from "vitest";
import { mockMatchMedia } from "../utilities/test";
import { Chart } from "./Chart";
import { BarChart } from "./BarChart";
import { ChoroplethMap } from "./ChoroplethMap";
import { Histogram } from "./Histogram";
import { TimeseriesChart } from "./TimeseriesChart";

const instance = vi.hoisted(() => ({
  setOption: vi.fn(),
  dispatchAction: vi.fn(),
  dispose: vi.fn(),
  resize: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
  isDisposed: vi.fn(() => false),
  getZr: vi.fn(() => ({ on: vi.fn(), off: vi.fn() })),
  group: "",
}));

vi.mock("echarts/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("echarts/core")>()),
  init: vi.fn(() => instance),
}));

function lastOption() {
  return instance.setOption.mock.lastCall?.[0];
}

describe("<Chart /> with ECharts", () => {
  beforeEach(() => {
    Object.values(instance).forEach(
      (fn) => typeof fn === "function" && fn.mockClear(),
    );
  });

  it("should apply the option with accessible defaults and replace series", () => {
    render(
      <Chart aria-label="Shipments" option={{ series: [{ type: "line" }] }} />,
    );
    expect(lastOption()).toMatchObject({
      series: [{ type: "line" }],
      animation: true,
      aria: { enabled: true, label: { description: "Shipments" } },
    });
    expect(instance.setOption.mock.lastCall?.[1]).toMatchObject({
      replaceMerge: ["series"],
    });
    expect(instance.dispatchAction).toHaveBeenCalledWith({ type: "hideTip" });
  });

  it("should pass the resolved theme to option functions", () => {
    const option = vi.fn(() => ({ series: [] }));
    render(<Chart option={option} />);
    expect(option).toHaveBeenCalledWith(
      expect.objectContaining({ categorical: expect.any(Array) }),
      expect.objectContaining({ width: expect.any(Number) }),
    );
  });

  it("should turn off animation when reduced motion is preferred", () => {
    const restore = mockMatchMedia({
      getMatches: (query) => query.includes("prefers-reduced-motion"),
    });
    render(<Chart option={{ animation: true, series: [] }} />);
    expect(lastOption()).toMatchObject({ animation: false });
    restore();
  });

  it("should bind events and dispose on unmount", () => {
    const onClick = vi.fn();
    const { unmount } = render(
      <Chart option={{ series: [] }} onEvents={{ click: onClick }} />,
    );
    expect(instance.on).toHaveBeenCalledWith("click", onClick);
    unmount();
    expect(instance.off).toHaveBeenCalledWith("click", onClick);
    expect(instance.dispose).toHaveBeenCalled();
  });
});

describe("<TimeseriesChart /> with ECharts", () => {
  it("should leave hidden series out of the option", () => {
    render(
      <TimeseriesChart
        aria-label="Shipments"
        data={[
          { name: "USPS", data: [[0, 1]] },
          { name: "UPS", data: [[0, 2]] },
        ]}
        hiddenSeries={["UPS"]}
      />,
    );
    const names = (lastOption()?.series as { name: string }[]).map(
      (s) => s.name,
    );
    expect(names).toContain("USPS");
    expect(names).not.toContain("UPS");
  });
});

function handlerFor(event: string) {
  const call = instance.on.mock.calls.find(([name]) => name === event);
  return call?.[1] as (params: unknown) => void;
}

describe("chart behaviors with ECharts", () => {
  beforeEach(() => {
    instance.on.mockClear();
    instance.setOption.mockClear();
  });

  it("should draw comparisons dashed, unstacked and off the categorical slots", () => {
    render(
      <TimeseriesChart
        aria-label="Labels"
        type="bar"
        data={[
          { name: "Prior", comparison: true, data: [[0, 1]] },
          { name: "Current", data: [[0, 2]] },
        ]}
      />,
    );
    const [prior, current] = lastOption()?.series as {
      type: string;
      stack?: string;
      lineStyle?: { type: unknown };
      itemStyle: { color: string };
    }[];
    expect(prior.type).toBe("line");
    expect(prior.stack).toBeUndefined();
    expect(prior.lineStyle?.type).toEqual([4, 4]);
    expect(current.type).toBe("bar");
    expect(current.stack).toBe("total");
    // The first non-comparison series still gets the first categorical slot.
    expect(current.itemStyle.color).toBe("#4571FF");
  });

  it("should report the pressed bar", () => {
    const onPress = vi.fn();
    render(
      <BarChart
        aria-label="Bars"
        categories={["A", "B"]}
        series={[{ name: "Count", data: [1, 2] }]}
        onPress={onPress}
      />,
    );
    handlerFor("click")({ name: "B", seriesName: "Count", value: 2 });
    expect(onPress).toHaveBeenCalledWith({
      category: "B",
      series: "Count",
      value: 2,
    });
  });

  it("should join a crosshair group", () => {
    render(
      <TimeseriesChart
        aria-label="Labels"
        data={[{ name: "A", data: [[0, 1]] }]}
        group="ops"
      />,
    );
    expect(instance.group).toBe("ops");
  });

  it("should render a data table for screen readers, and show it on request", () => {
    const props = {
      "aria-label": "Shipments by carrier",
      categories: ["USPS", "UPS"],
      series: [{ name: "Shipments", data: [1200, 800] }],
    };
    const { rerender } = render(<BarChart {...props} />);
    expect(
      screen.getByRole("table", { name: "Shipments by carrier" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: "USPS" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "1,200" })).toBeInTheDocument();
    expect(screen.getByTestId("chart")).toHaveAttribute("aria-hidden", "true");

    rerender(<BarChart {...props} showDataTable />);
    expect(screen.queryByTestId("chart")).not.toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "800" })).toBeInTheDocument();
  });

  it("should show an error with a retry", async () => {
    const onRetry = vi.fn();
    render(
      <Histogram
        aria-label="Transit"
        values={[1, 2, 3]}
        error
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Couldn't load this data",
    );
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("should register map geometry and shade regions", () => {
    render(
      <ChoroplethMap
        aria-label="By state"
        mapName="test-map"
        geoJson={{ type: "FeatureCollection", features: [] }}
        data={[{ name: "Texas", value: 10 }]}
      />,
    );
    expect(lastOption()?.series).toEqual([
      expect.objectContaining({ type: "map", map: "test-map" }),
    ]);
    expect(
      screen.getByRole("rowheader", { name: "Texas" }),
    ).toBeInTheDocument();
  });
});
