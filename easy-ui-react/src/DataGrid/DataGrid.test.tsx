import {
  act,
  getAllByRole,
  getByLabelText,
  getByRole,
  screen,
} from "@testing-library/react";
import { UserEvent } from "@testing-library/user-event";
import React from "react";
import { Key } from "react-aria";
import { vi } from "vitest";
import { Button } from "../Button";
import { Menu } from "../Menu";
import { getComponentToken } from "../utilities/css";
import {
  mockGetComputedStyle,
  mockIntersectionObserver,
  render,
  userClick,
} from "../utilities/test";
import { DataGrid } from "./DataGrid";
import { DataGridProps } from "./types";

describe("<DataGrid />", () => {
  let restoreGetComputedStyle: () => void;
  let restoreIntersectionObserver: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    restoreIntersectionObserver = mockIntersectionObserver();
    restoreGetComputedStyle = mockGetComputedStyle();
  });

  afterEach(() => {
    restoreGetComputedStyle();
    restoreIntersectionObserver();
    vi.useRealTimers();
  });

  it("should render a data grid", () => {
    render(createDataGrid());
    expect(screen.getByRole("grid")).toBeInTheDocument();
    expect(screen.getByLabelText("Test DataGrid")).toBeInTheDocument();
  });

  it("should keep text on one line by default", () => {
    render(createDataGrid());
    expect(getOuterContainer().className).not.toContain("allowsTextWrap");
  });

  it("should support allowing text to wrap", () => {
    render(createDataGrid({ allowsTextWrap: true }));
    expect(getOuterContainer()).toHaveAttribute(
      "class",
      expect.stringContaining("allowsTextWrap"),
    );
  });

  it("should support max rows", () => {
    render(createDataGrid({ maxRows: 8 }));
    expect(getOuterContainer()).toHaveCustomProperties(
      getComponentToken("data-grid", "max-rows", "8"),
    );
    expect(getOuterContainer().className).not.toContain("maxRowsAuto");
  });

  it("should support an auto height", () => {
    render(createDataGrid({ maxRows: "auto" }));
    expect(getOuterContainer()).toHaveAttribute(
      "class",
      expect.stringContaining("maxRowsAuto"),
    );
    // The container's height stands in for the row count, so the token that the
    // row count drives is left unset for the styles to fall back on
    expect(
      getOuterContainer().style.getPropertyValue(getMaxRowsTokenName()),
    ).toBe("");
  });

  it("should keep the footer out of the scroll container at an auto height", () => {
    render(
      createDataGrid({
        maxRows: "auto",
        renderFooter: () => <DataGrid.Footer center={<span>Center</span>} />,
      }),
    );
    // The frame lays itself out as a flex column at an auto height, which only
    // works while the footer is a sibling of the region that scrolls
    expect(getScrollContainer()).not.toContainElement(getFooter());
    expect(getOuterContainer()).toContainElement(getFooter());
  });

  it("should scroll inside the grid by default", () => {
    render(createDataGrid());
    expect(getOuterContainer().className).not.toContain("scrollModePage");
    expect(
      getOuterContainer().querySelector("[class*='pageFrame']"),
    ).not.toBeInTheDocument();
  });

  it("should support scrolling with the page", () => {
    render(
      createDataGrid({
        scrollMode: "page",
        maxRows: 4,
        stickyTop: "var(--top-bar-height)",
      }),
    );
    expect(getOuterContainer()).toHaveAttribute(
      "class",
      expect.stringContaining("scrollModePage"),
    );
    // The grid takes its content's height, so a row count has nothing to bound
    expect(
      getOuterContainer().style.getPropertyValue(getMaxRowsTokenName()),
    ).toBe("");
    expect(getOuterContainer()).toHaveCustomProperties(
      getComponentToken("data-grid", "sticky-top", "var(--top-bar-height)"),
    );
    expect(
      getOuterContainer().querySelector("[class*='pageFrame']"),
    ).toBeInTheDocument();
  });

  describe("when scrolling with the page", () => {
    let gridTop = 0;
    let restoreRects: () => void;

    beforeEach(() => {
      gridTop = 0;
      // A 500px table under a 48px header row leaves the headers 452px to
      // travel. The frame's top is wherever the test has scrolled it to.
      const rect = (values: Partial<DOMRect>) =>
        ({ top: 0, bottom: 0, height: 0, ...values }) as DOMRect;
      const spy = vi
        .spyOn(HTMLElement.prototype, "getBoundingClientRect")
        .mockImplementation(function (this: HTMLElement) {
          if (this.getAttribute("role") === "grid") {
            return rect({ height: 500 });
          }
          if (this.hasAttribute("data-ezui-data-grid-column-header")) {
            return rect({ height: 48 });
          }
          if (this.className.includes("scrollModePage")) {
            return rect({ top: gridTop });
          }
          return rect({});
        });
      restoreRects = () => spy.mockRestore();
    });

    afterEach(() => {
      restoreRects();
      vi.unstubAllGlobals();
    });

    function scrollTo(top: number) {
      gridTop = top;
      act(() => {
        window.dispatchEvent(new Event("scroll"));
        vi.runOnlyPendingTimers();
      });
    }

    function getOffset() {
      return getOuterContainer().style.getPropertyValue(
        "--ezui-c-data-grid-page-offset",
      );
    }

    it("should move the headers by script where scroll timelines aren't supported", () => {
      vi.stubGlobal("CSS", { supports: () => false });
      render(createDataGrid({ scrollMode: "page" }));
      expect(getOuterContainer()).toHaveCustomProperties(
        getComponentToken("data-grid", "page-travel", "452px"),
      );
      expect(getOffset()).toBe("0px");
      scrollTo(-100);
      expect(getOffset()).toBe("100px");
      // Past the last row, the headers leave with the grid
      scrollTo(-900);
      expect(getOffset()).toBe("452px");
    });

    it("should leave the headers to CSS where scroll timelines are supported", () => {
      vi.stubGlobal("CSS", { supports: () => true });
      render(createDataGrid({ scrollMode: "page" }));
      scrollTo(-100);
      expect(getOffset()).toBe("");
      expect(getOuterContainer()).toHaveCustomProperties(
        getComponentToken("data-grid", "page-travel", "452px"),
      );
    });

    it("should mark the grid while its headers and footer are stuck, without rendering", () => {
      // Hands the test the observer's callback, so it can report edges crossing
      const callbacks: IntersectionObserverCallback[] = [];
      window.IntersectionObserver = vi.fn(function (
        callback: IntersectionObserverCallback,
      ) {
        callbacks.push(callback);
        return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
      }) as unknown as typeof window.IntersectionObserver;
      render(
        createDataGrid({
          scrollMode: "page",
          renderFooter: () => <DataGrid.Footer center={<span>Center</span>} />,
        }),
      );
      const grid = getOuterContainer();
      const sentinels = grid.querySelectorAll("[class*='pageSentinel']");
      const cross = (target: Element, isIntersecting: boolean, top: number) =>
        ({
          target,
          isIntersecting,
          boundingClientRect: { top },
          rootBounds: { top: 0, bottom: 600 },
        }) as unknown as IntersectionObserverEntry;
      // The grid's observer is the last one made; the others watch its sides
      const report = callbacks[callbacks.length - 1];
      act(() => {
        report(
          [cross(sentinels[0], false, -40), cross(sentinels[1], false, 900)],
          {} as IntersectionObserver,
        );
      });
      expect(grid).toHaveAttribute("data-ezui-data-grid-header-stuck");
      expect(grid).toHaveAttribute("data-ezui-data-grid-footer-stuck");
      // The shadows are the styles' to draw, so nothing re-rendered to mark them
      expect(getColumn("Name").className).not.toContain("shadowBottom");
      expect(getFooter().className).not.toContain("shadowTop");
      act(() => {
        report(
          [cross(sentinels[0], true, 20), cross(sentinels[1], true, 500)],
          {} as IntersectionObserver,
        );
      });
      expect(grid).not.toHaveAttribute("data-ezui-data-grid-header-stuck");
      expect(grid).not.toHaveAttribute("data-ezui-data-grid-footer-stuck");
    });
  });

  it("should support a header variant", () => {
    render(createDataGrid({ headerVariant: "secondary" }));
    expect(screen.getByRole("grid")).toHaveAttribute(
      "class",
      expect.stringContaining("headerSecondary"),
    );
  });

  it("should support custom size", () => {
    render(createDataGrid({ size: "lg" }));
    expect(getOuterContainer()).toHaveAttribute(
      "class",
      expect.stringContaining("sizeLg"),
    );
  });

  it("should support multiple selection", async () => {
    const handleSelectionChange = vi.fn();
    const { user } = render(
      createDataGrid({
        selectionMode: "multiple",
        onSelectionChange: handleSelectionChange,
      }),
    );

    await selectRow(user, 1);
    await selectRow(user, 2);

    expect(handleSelectionChange).toBeCalledTimes(2);
    expect([...handleSelectionChange.mock.calls[0][0].values()]).toEqual([1]);
    expect(getCheckbox(1)).toBeChecked();
    expect(getCheckbox(2)).toBeChecked();

    await selectRow(user, 2);
    expect(getCheckbox(2)).not.toBeChecked();

    await selectAll(user);
    expect(getCheckbox(2)).toBeChecked();
  });

  it("should support single selection", async () => {
    const handleSelectionChange = vi.fn();
    const { user } = render(
      createDataGrid({
        selectionMode: "single",
        onSelectionChange: handleSelectionChange,
      }),
    );

    await selectRow(user, 1);
    await selectRow(user, 2);

    expect(handleSelectionChange).toBeCalledTimes(2);
    expect(getCheckbox(1)).not.toBeChecked();
    expect(getCheckbox(2)).toBeChecked();
  });

  it("should support row expansion", async () => {
    const handleExpandedChange = vi.fn();
    const { user } = render(
      createDataGrid({
        renderExpandedRow: (rowKey: Key) => <div>Row {rowKey} content</div>,
        onExpandedChange: handleExpandedChange,
      }),
    );

    await expandRow(user, 1);
    expect(screen.getByText("Row 1 content")).toBeInTheDocument();

    await expandRow(user, 2);
    expect(screen.getByText("Row 2 content")).toBeInTheDocument();
    expect(screen.queryByText("Row 1 content")).not.toBeInTheDocument();

    expect(handleExpandedChange).toBeCalledTimes(2);
    expect(handleExpandedChange.mock.calls[0][0]).toEqual(1);
  });

  it("should measure the expanded row again when its content resizes", async () => {
    const observers: { callback: () => void; elements: Element[] }[] = [];
    const originalResizeObserver = window.ResizeObserver;
    window.ResizeObserver = class {
      elements: Element[] = [];
      constructor(callback: () => void) {
        observers.push({ callback, elements: this.elements });
      }
      observe(element: Element) {
        this.elements.push(element);
      }
      unobserve() {}
      disconnect() {
        this.elements.length = 0;
      }
    } as unknown as typeof ResizeObserver;

    let contentHeight = 40;
    const offsetHeightSpy = vi
      .spyOn(HTMLElement.prototype, "offsetHeight", "get")
      .mockImplementation(function (this: HTMLElement) {
        return this.hasAttribute("data-ezui-data-grid-expanded-row-content")
          ? contentHeight
          : 0;
      });

    try {
      const { user } = render(
        createDataGrid({
          renderExpandedRow: (rowKey: Key) => <div>Row {rowKey} content</div>,
        }),
      );
      await expandRow(user, 1);
      expect(
        getOuterContainer().style.getPropertyValue(
          getExpandedRowHeightTokenName(),
        ),
      ).toBe("40px");

      contentHeight = 120;
      const $content = screen
        .getByText("Row 1 content")
        .closest("[data-ezui-data-grid-expanded-row-content]") as HTMLElement;
      const contentObservers = observers.filter((o) =>
        o.elements.includes($content),
      );
      expect(contentObservers).toHaveLength(1);
      act(() => {
        contentObservers.forEach((o) => o.callback());
      });
      expect(
        getOuterContainer().style.getPropertyValue(
          getExpandedRowHeightTokenName(),
        ),
      ).toBe("120px");
    } finally {
      offsetHeightSpy.mockRestore();
      window.ResizeObserver = originalResizeObserver;
    }
  });

  it("should support a kebab menu", async () => {
    const handleMenuAction = vi.fn();
    const { user } = render(
      createDataGrid({
        rowActions: () => [
          {
            type: "menu",
            renderMenuOverlay: () => (
              <Menu.Overlay onAction={handleMenuAction}>
                <Menu.Item>Action 1</Menu.Item>
                <Menu.Item>Action 2</Menu.Item>
              </Menu.Overlay>
            ),
          },
        ],
      }),
    );

    await userClick(user, getByRole(getRow(1), "button", { name: "Actions" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();

    await userClick(user, screen.getByRole("menuitem", { name: "Action 1" }));
    expect(handleMenuAction).toBeCalled();
  });

  it("should support a custom row action", async () => {
    const handleBuy = vi.fn();
    const handleRowAction = vi.fn();
    const { user } = render(
      createDataGrid({
        onRowAction: handleRowAction,
        rowActions: (key) => [
          {
            type: "custom",
            render: () => (
              <Button
                size="sm"
                onPress={() => handleBuy(key)}
                isDisabled={key === 2}
              >
                Buy Label
              </Button>
            ),
          },
          {
            type: "menu",
            renderMenuOverlay: () => (
              <Menu.Overlay onAction={vi.fn()}>
                <Menu.Item>Action 1</Menu.Item>
              </Menu.Overlay>
            ),
          },
        ],
      }),
    );

    // The custom action comes first, so the kebab stays at the end of the row
    const [buy, kebab] = getAllByRole(getRow(1), "button");
    expect(buy).toHaveAccessibleName("Buy Label");
    expect(kebab).toHaveAccessibleName("Actions");

    await userClick(user, buy);
    expect(handleBuy).toBeCalledWith(1);
    // Pressing the button is the button's action, not the row's
    expect(handleRowAction).not.toBeCalled();

    expect(
      getByRole(getRow(2), "button", { name: "Buy Label" }),
    ).toBeDisabled();
  });

  it("should pad the row actions column to match the start when it holds a custom action", () => {
    const menu = {
      type: "menu" as const,
      renderMenuOverlay: () => (
        <Menu.Overlay onAction={vi.fn()}>
          <Menu.Item>Action 1</Menu.Item>
        </Menu.Overlay>
      ),
    };
    const { rerender } = render(createDataGrid({ rowActions: () => [menu] }));
    const getActionsHeader = () =>
      screen.getByRole("columnheader", { name: "Row actions" });
    expect(getActionsHeader().className).not.toContain("lastWithCustomActions");

    // One row with a custom action is enough, so the kebabs line up down the column
    rerender(
      createDataGrid({
        rowActions: (key) =>
          key === 1
            ? [
                {
                  type: "custom",
                  render: () => <Button size="sm">Buy Label</Button>,
                },
                menu,
              ]
            : [menu],
      }),
    );
    expect(getActionsHeader().className).toContain("lastWithCustomActions");
    const lastCellOf = (key: Key) => {
      const cells = getAllByRole(getRow(key), "gridcell");
      return cells[cells.length - 1];
    };
    expect(lastCellOf(1).className).toContain("lastWithCustomActions");
    expect(lastCellOf(2).className).toContain("lastWithCustomActions");
  });

  it("should render content into the row actions column's header", async () => {
    const handlePress = vi.fn();
    const { user } = render(
      createDataGrid({
        rowActions: () => [
          {
            type: "menu",
            renderMenuOverlay: () => (
              <Menu.Overlay onAction={vi.fn()}>
                <Menu.Item>Action 1</Menu.Item>
              </Menu.Overlay>
            ),
          },
        ],
        renderRowActionsHeader: () => (
          <button type="button" onClick={handlePress}>
            Customize columns
          </button>
        ),
      }),
    );

    // The column keeps its own name alongside whatever is rendered into it
    const header = screen.getByRole("columnheader", { name: /Row actions/ });
    const button = getByRole(header, "button", { name: "Customize columns" });
    await userClick(user, button);
    expect(handlePress).toBeCalled();
  });

  it("should leave the row actions column's header visually empty by default", () => {
    render(
      createDataGrid({
        rowActions: () => [
          {
            type: "menu",
            renderMenuOverlay: () => (
              <Menu.Overlay onAction={vi.fn()}>
                <Menu.Item>Action 1</Menu.Item>
              </Menu.Overlay>
            ),
          },
        ],
      }),
    );
    const header = screen.getByRole("columnheader", { name: "Row actions" });
    expect(header.querySelector("button")).toBeNull();
  });

  it("should support sorting", async () => {
    const handleSortChange = vi.fn();
    const { user, rerender } = render(
      createDataGrid({
        onSortChange: handleSortChange,
        columnKeysAllowingSort: ["name"],
      }),
    );
    expect(getColumn("Name")).toHaveAccessibleDescription("sortable column");

    await userClick(user, getColumn("Name"));
    expect(handleSortChange).toBeCalledWith({
      column: "name",
      direction: "ascending",
    });

    rerender(
      createDataGrid({
        sortDescriptor: { column: "name", direction: "ascending" },
        onSortChange: handleSortChange,
        columnKeysAllowingSort: ["name"],
      }),
    );
    expect(getColumn("Name")).toHaveAttribute("aria-sort", "ascending");

    await userClick(user, getColumn("Name"));
    expect(handleSortChange).toBeCalledWith({
      column: "name",
      direction: "ascending",
    });
  });

  it("should find row expansion and kebab menu cells", async () => {
    render(
      createDataGrid({
        renderExpandedRow: (rowKey: Key) => <div>Row {rowKey} content</div>,
        rowActions: () => [
          {
            type: "menu",
            renderMenuOverlay: () => (
              <Menu.Overlay>
                <Menu.Item>Action 1</Menu.Item>
              </Menu.Overlay>
            ),
          },
        ],
      }),
    );

    const row = getRow(1);
    const cells = [...row.children];
    const first = cells[0];
    const last = cells[cells.length - 1];

    expect(first).toHaveAttribute(
      "class",
      expect.stringContaining("firstWithActions"),
    );
    expect(last).toHaveAttribute(
      "class",
      expect.stringContaining("lastWithActions"),
    );
  });

  it("should render an empty state", () => {
    render(
      createDataGrid({
        rows: [],
        renderEmptyState: () => <span>No Data Yet</span>,
      }),
    );
    expect(
      screen.getByRole("gridcell", { name: /no data yet/i }),
    ).toBeInTheDocument();
  });

  it("should render a loading state", () => {
    render(
      createDataGrid({
        isLoading: true,
      }),
    );
    expect(
      screen.getByRole("status", { name: /loading/i }),
    ).toBeInTheDocument();
  });

  it("should render a footer", () => {
    render(
      createDataGrid({
        renderFooter: () => (
          <DataGrid.Footer
            start={<span>Start</span>}
            center={<span>Center</span>}
            end={<span>End</span>}
          />
        ),
      }),
    );
    expect(screen.getByText("Start")).toBeInTheDocument();
    expect(screen.getByText("Center")).toBeInTheDocument();
    expect(screen.getByText("End")).toBeInTheDocument();
    expect(getFooter()).toBeInTheDocument();
  });

  it("should render the footer outside of the grid", () => {
    render(
      createDataGrid({
        renderFooter: () => <DataGrid.Footer center={<span>Center</span>} />,
      }),
    );
    // Interactive footer content must sit outside the grid so it doesn't
    // interfere with the grid's own focus management
    expect(getFooter()).toBeInTheDocument();
    expect(screen.getByRole("grid")).not.toContainElement(getFooter());
  });

  it("should render the footer outside of the scroll container", () => {
    render(
      createDataGrid({
        renderFooter: () => <DataGrid.Footer center={<span>Center</span>} />,
      }),
    );
    // The footer is a sibling of the scroll container, not a sticky child of it,
    // so the grid's scroll geometry stays the rows' own
    expect(getScrollContainer()).not.toContainElement(getFooter());
    expect(getOuterContainer()).toContainElement(getFooter());
  });

  it("should keep the footer mounted through the empty state", () => {
    render(
      createDataGrid({
        rows: [],
        renderFooter: () => <DataGrid.Footer center={<span>Center</span>} />,
      }),
    );
    expect(screen.getByText("Center")).toBeInTheDocument();
  });

  it("should keep the footer mounted through the loading state", () => {
    render(
      createDataGrid({
        isLoading: true,
        renderFooter: () => <DataGrid.Footer center={<span>Center</span>} />,
      }),
    );
    expect(screen.getByText("Center")).toBeInTheDocument();
  });

  it("should not render a footer without renderFooter", () => {
    render(createDataGrid());
    expect(getFooter()).not.toBeInTheDocument();
  });

  it("should support pagination in the footer", async () => {
    const handleChange = vi.fn();
    const { user } = render(
      createDataGrid({
        renderFooter: () => (
          <DataGrid.Footer
            center={
              <DataGrid.Pagination
                page={1}
                count={10}
                onChange={handleChange}
              />
            }
          />
        ),
      }),
    );
    await userClick(user, screen.getByRole("button", { name: "Page 3 of 10" }));
    expect(handleChange).toHaveBeenCalledWith(3);

    // The first page is current, so there's nowhere earlier to go
    expect(screen.getByRole("button", { name: /first/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /next/i })).toBeEnabled();
    expect(screen.getByRole("button", { name: /last/i })).toBeEnabled();
  });

  it("should support a rows per page menu in the footer", async () => {
    const handleChange = vi.fn();
    const { user } = render(
      createDataGrid({
        renderFooter: () => (
          <DataGrid.Footer
            end={
              <DataGrid.RowsPerPage
                rowsPerPage={50}
                options={[25, 50, 100]}
                onChange={handleChange}
              />
            }
          />
        ),
      }),
    );
    const trigger = screen.getByRole("button", {
      name: /rows per page: 50/i,
    });
    await userClick(user, trigger);
    expect(screen.getAllByRole("menuitemradio").length).toBe(3);

    await userClick(user, screen.getByRole("menuitemradio", { name: "100" }));
    expect(handleChange).toHaveBeenCalledWith(100);
  });
});

const columns = [
  { key: "name", name: "Name" },
  { key: "email", name: "Email" },
];

const rows = [
  {
    key: 1,
    name: "Julie Smith",
    email: "julie.smith@example.com",
  },
  {
    key: 2,
    name: "Sam Frost",
    email: "sam.frost@example.com",
  },
];

function createDataGrid(props: Partial<DataGridProps> = {}) {
  return (
    <DataGrid
      aria-label="Test DataGrid"
      columns={columns}
      rows={rows}
      renderColumnCell={(column) => <span>{String(column.name)}</span>}
      renderRowCell={(item) => <span>{String(item)}</span>}
      {...props}
    />
  );
}

// The frame owns the component tokens and size classes, and holds the scroll
// container and the footer as siblings. In page mode they sit one level deeper,
// inside the element that clips them to the frame's border.
function getOuterContainer() {
  const parent = getScrollContainer().parentElement as HTMLElement;
  return parent.className.includes("pageClip")
    ? (parent.parentElement as HTMLElement)
    : parent;
}

function getScrollContainer() {
  return getInnerContainer().parentElement as HTMLElement;
}

function getInnerContainer() {
  return screen.getByRole("grid").parentElement as HTMLElement;
}

function getFooter() {
  return getOuterContainer().querySelector(
    "[data-ezui-data-grid-footer]",
  ) as HTMLElement;
}

// Reads the custom property name off of the token helper rather than spelling it
// out, so these tests don't pin down how tokens are named
function getMaxRowsTokenName() {
  const [name] = Object.keys(
    getComponentToken("data-grid", "max-rows", "ignored"),
  );
  return name;
}

function getExpandedRowHeightTokenName() {
  const [name] = Object.keys(
    getComponentToken("data-grid", "expanded-row-height", "ignored"),
  );
  return name;
}

function getHead() {
  const [head] = screen.getAllByRole("rowgroup");
  return head;
}

function getColumn(name: string) {
  return getByRole(getHead(), "columnheader", { name });
}

function getBody() {
  const [, body] = screen.getAllByRole("rowgroup");
  return body;
}

function getRow(key: Key) {
  const rows = getAllByRole(getBody(), "row");
  const row = [...rows].find((r) => r.getAttribute("data-key") === String(key));
  if (!row) {
    throw new Error(`Unable to find row with key ${key}`);
  }
  return row;
}

function getCheckbox(key: Key) {
  return getByLabelText(getRow(key), "Select");
}

async function selectRow(user: UserEvent, key: Key) {
  const row = getRow(key);
  const select = getByLabelText(row, "Select");
  await userClick(user, select);
}

async function selectAll(user: UserEvent) {
  await userClick(
    user,
    getByLabelText(getByRole(getHead(), "row"), "Select All"),
  );
}

async function expandRow(user: UserEvent, key: Key) {
  await userClick(user, getByRole(getRow(key), "button", { name: "Expand" }));
}
