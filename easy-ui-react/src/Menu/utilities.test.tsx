import { renderHook } from "@testing-library/react";
import {
  getMenuDensity,
  getOverlayOffset,
  getPopupTransitionAttributes,
  useOpenCount,
} from "./utilities";

describe("getMenuDensity", () => {
  it.each([
    ["sm", "compact"],
    ["md", "default"],
    ["lg", "default"],
    [undefined, "default"],
  ] as const)("should map size '%s' to '%s'", (size, density) => {
    expect(getMenuDensity(size)).toBe(density);
  });
});

describe("getOverlayOffset", () => {
  it("should hang a compact popup closer than a default one", () => {
    expect(getOverlayOffset("compact")).toBe(4);
    expect(getOverlayOffset("default")).toBe(8);
    expect(getOverlayOffset()).toBe(8);
  });
});

describe("useOpenCount", () => {
  it("should count each opening", () => {
    const { result, rerender } = renderHook(
      ({ isOpen }) => useOpenCount(isOpen),
      { initialProps: { isOpen: false } },
    );
    expect(result.current).toBe(0);
    rerender({ isOpen: true });
    expect(result.current).toBe(1);
    rerender({ isOpen: true });
    expect(result.current).toBe(1);
    rerender({ isOpen: false });
    expect(result.current).toBe(1);
    rerender({ isOpen: true });
    expect(result.current).toBe(2);
  });

  it("should count a surface that starts open", () => {
    const { result } = renderHook(() => useOpenCount(true));
    expect(result.current).toBe(1);
  });
});

describe("getPopupTransitionAttributes", () => {
  it("should set only the attributes that apply", () => {
    expect(
      getPopupTransitionAttributes({
        placement: "bottom",
        isEntering: true,
        isExiting: false,
      }),
    ).toEqual({
      "data-placement": "bottom",
      "data-entering": true,
      "data-exiting": undefined,
    });
    expect(
      getPopupTransitionAttributes({
        placement: null,
        isEntering: false,
        isExiting: true,
      }),
    ).toEqual({
      "data-placement": undefined,
      "data-entering": undefined,
      "data-exiting": true,
    });
  });
});
