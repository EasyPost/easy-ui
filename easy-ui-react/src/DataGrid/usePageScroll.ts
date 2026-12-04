import { useResizeObserver } from "@react-aria/utils";
import {
  CSSProperties,
  RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { getComponentToken } from "../utilities/css";

/**
 * What a browser needs to move the column headers with CSS alone. This has to
 * match the `@supports` condition in `DataGrid.module.scss` exactly, so the
 * script and the styles always agree on which of them drives the headers.
 */
export const SCROLL_TIMELINE_QUERY =
  "(view-timeline-name: --a) and (animation-range: exit-crossing 0% exit-crossing 1px)";

/** Custom property the scroll fallback writes the headers' offset to. */
export const PAGE_OFFSET_PROPERTY = "--ezui-c-data-grid-page-offset";

export function supportsScrollTimeline() {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports(SCROLL_TIMELINE_QUERY)
  );
}

/**
 * How far the column headers move down to stay beneath the stick line: the
 * distance the grid's top has passed it, held between nothing and the grid's
 * travel, so the headers stop at the last row and then leave with the grid.
 */
export function getPageScrollOffset({
  gridTop,
  stickLine,
  travel,
}: {
  gridTop: number;
  stickLine: number;
  travel: number;
}) {
  return Math.min(Math.max(stickLine - gridTop, 0), Math.max(travel, 0));
}

/**
 * Finds the scroller the grid's view timeline follows, by the same rule CSS
 * uses: the nearest ancestor that clips its overflow as a scroller, which
 * counts `hidden` but not `clip`. Returns `null` for the document's viewport.
 */
export function getScrollContainer(element: Element): HTMLElement | null {
  let node = element.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowX, overflowY } = window.getComputedStyle(node);
    if (/(auto|scroll|hidden|overlay)/.test(overflowX + overflowY)) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

type UsePageScrollOptions = {
  /** Whether the grid scrolls with the page. Nothing runs when it doesn't. */
  isEnabled: boolean;
  /** The grid's frame, the subject of its view timeline. */
  gridRef: RefObject<HTMLDivElement | null>;
  /** The table, whose height less a header row is the headers' travel. */
  tableRef: RefObject<HTMLTableElement | null>;
  /** An element as tall as the sticky top, which resolves it to pixels. */
  stickyTopProbeRef: RefObject<HTMLDivElement | null>;
  /** A sliver at the grid's top edge, out of view once the headers stick. */
  topSentinelRef: RefObject<HTMLDivElement | null>;
  /** A sliver at the grid's bottom edge, out of view while the footer sticks. */
  bottomSentinelRef: RefObject<HTMLDivElement | null>;
  /** CSS length of what's already stuck above the grid. */
  stickyTop?: string;
};

/**
 * Keeps a data grid's column headers and footer in view while the grid
 * scrolls with its nearest scrolling ancestor rather than inside itself.
 *
 * @remarks
 * Where scroll-driven animations are supported, the headers, the grid's
 * clipped top edge, and the edge that redraws it all follow the grid's view
 * timeline in CSS, and nothing here runs on scroll. Elsewhere, a scroll
 * listener throttled to animation frames writes the same offset to a custom
 * property that those styles read instead.
 *
 * Either way, this measures the headers' travel and the sticky top in pixels,
 * and reports whether the headers and the footer are stuck so they can cast
 * their shadows.
 */
export function usePageScroll({
  isEnabled,
  gridRef,
  tableRef,
  stickyTopProbeRef,
  topSentinelRef,
  bottomSentinelRef,
  stickyTop,
}: UsePageScrollOptions) {
  const [travel, setTravel] = useState(0);
  const [stickyTopPx, setStickyTopPx] = useState(0);
  const [isHeaderStuck, setIsHeaderStuck] = useState(false);
  const [isFooterStuck, setIsFooterStuck] = useState(false);

  const measure = useCallback(() => {
    if (!isEnabled) {
      return;
    }
    const table = tableRef.current;
    if (table) {
      // `thead` is `display: contents`, so a header cell carries the row's
      // height
      const header = table.querySelector<HTMLElement>(
        "[data-ezui-data-grid-column-header]",
      );
      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const tableHeight = table.getBoundingClientRect().height;
      setTravel(Math.max(Math.round(tableHeight - headerHeight), 0));
    }
    const probe = stickyTopProbeRef.current;
    if (probe) {
      setStickyTopPx(probe.getBoundingClientRect().height);
    }
  }, [isEnabled, tableRef, stickyTopProbeRef]);

  useLayoutEffect(measure, [measure, stickyTop]);
  useResizeObserver({ ref: tableRef, onResize: measure });
  useResizeObserver({ ref: stickyTopProbeRef, onResize: measure });

  // Whether the headers and the footer are stuck only changes as an edge of
  // the grid crosses the stick line or the scroller's bottom, so observing an
  // edge apiece is enough, in either path.
  useEffect(() => {
    const grid = gridRef.current;
    const top = topSentinelRef.current;
    const bottom = bottomSentinelRef.current;
    if (
      !isEnabled ||
      !grid ||
      !top ||
      !bottom ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const bounds = entry.rootBounds;
          if (entry.target === top) {
            const stickLine = bounds ? bounds.top : stickyTopPx;
            setIsHeaderStuck(
              !entry.isIntersecting && entry.boundingClientRect.top < stickLine,
            );
          } else {
            const scrollerBottom = bounds ? bounds.bottom : window.innerHeight;
            setIsFooterStuck(
              !entry.isIntersecting &&
                entry.boundingClientRect.top >= scrollerBottom,
            );
          }
        }
      },
      {
        root: getScrollContainer(grid),
        rootMargin: `${-stickyTopPx}px 0px 0px 0px`,
      },
    );
    observer.observe(top);
    observer.observe(bottom);
    return () => {
      observer.disconnect();
    };
  }, [isEnabled, gridRef, topSentinelRef, bottomSentinelRef, stickyTopPx]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!isEnabled || !grid || supportsScrollTimeline()) {
      return;
    }
    const scroller = getScrollContainer(grid);
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollportTop = scroller
        ? scroller.getBoundingClientRect().top + scroller.clientTop
        : 0;
      const offset = getPageScrollOffset({
        gridTop: grid.getBoundingClientRect().top,
        stickLine: scrollportTop + stickyTopPx,
        travel,
      });
      grid.style.setProperty(PAGE_OFFSET_PROPERTY, `${offset}px`);
    };
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };
    update();
    const target = scroller ?? window;
    target.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      grid.style.removeProperty(PAGE_OFFSET_PROPERTY);
    };
  }, [isEnabled, gridRef, stickyTopPx, travel]);

  const style = isEnabled
    ? ({
        ...getComponentToken("data-grid", "sticky-top", stickyTop),
        ...getComponentToken("data-grid", "page-travel", `${travel}px`),
      } as CSSProperties)
    : undefined;

  return { style, isHeaderStuck, isFooterStuck };
}
