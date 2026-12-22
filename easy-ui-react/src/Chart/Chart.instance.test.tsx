import { render } from "@testing-library/react";
import React from "react";
import { vi } from "vitest";
import { mockMatchMedia } from "../utilities/test";
import { Chart } from "./Chart";
import { TimeseriesChart } from "./TimeseriesChart";

const instance = vi.hoisted(() => ({
  setOption: vi.fn(),
  dispatchAction: vi.fn(),
  dispose: vi.fn(),
  resize: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
  isDisposed: vi.fn(() => false),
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
    Object.values(instance).forEach((fn) => fn.mockClear());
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
