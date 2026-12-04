import { getPageScrollOffset, getScrollContainer } from "./usePageScroll";

describe("getPageScrollOffset", () => {
  it("should not move the headers before the grid reaches the stick line", () => {
    expect(
      getPageScrollOffset({ gridTop: 120, stickLine: 64, travel: 400 }),
    ).toBe(0);
    expect(
      getPageScrollOffset({ gridTop: 64, stickLine: 64, travel: 400 }),
    ).toBe(0);
  });

  it("should move the headers as far as the grid's top has passed the stick line", () => {
    expect(
      getPageScrollOffset({ gridTop: 14, stickLine: 64, travel: 400 }),
    ).toBe(50);
    expect(
      getPageScrollOffset({ gridTop: -100, stickLine: 0, travel: 400 }),
    ).toBe(100);
  });

  it("should stop the headers at the last row", () => {
    expect(
      getPageScrollOffset({ gridTop: -900, stickLine: 64, travel: 400 }),
    ).toBe(400);
  });

  it("should never move the headers when there's no travel", () => {
    expect(
      getPageScrollOffset({ gridTop: -100, stickLine: 0, travel: 0 }),
    ).toBe(0);
    expect(
      getPageScrollOffset({ gridTop: -100, stickLine: 0, travel: -10 }),
    ).toBe(0);
  });
});

describe("getScrollContainer", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  function mount(html: string) {
    document.body.innerHTML = html;
    return document.getElementById("grid") as HTMLElement;
  }

  it("should follow the viewport when no ancestor scrolls", () => {
    const grid = mount(`<main><div><div id="grid"></div></div></main>`);
    expect(getScrollContainer(grid)).toBeNull();
  });

  it("should follow the nearest scrolling ancestor", () => {
    const grid = mount(
      `<div id="outer" style="overflow: auto"><div id="drawer" style="overflow-y: auto"><div id="grid"></div></div></div>`,
    );
    expect(getScrollContainer(grid)?.id).toBe("drawer");
  });

  it("should treat an ancestor that hides its overflow as a scroller, as CSS does", () => {
    const grid = mount(
      `<div id="card" style="overflow: hidden"><div id="grid"></div></div>`,
    );
    expect(getScrollContainer(grid)?.id).toBe("card");
  });

  it("should look past an ancestor that clips its overflow", () => {
    const grid = mount(
      `<div id="card" style="overflow: clip"><div id="grid"></div></div>`,
    );
    expect(getScrollContainer(grid)).toBeNull();
  });
});
