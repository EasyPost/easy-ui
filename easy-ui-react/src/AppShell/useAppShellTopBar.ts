import {
  RefObject,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { useAppShellInternal } from "./context";

export type AppShellTopBarValue = {
  /** The top bar's element, once it has rendered. */
  element: HTMLElement | null;
  /**
   * A place in the bar's start, after what the app put there, for content
   * portaled up from the page, such as its title.
   */
  titleSlot: HTMLElement | null;
  /**
   * A place in the bar's end, before what the app put there, for content
   * portaled up from the page, such as its actions.
   */
  actionsSlot: HTMLElement | null;
  /** The bar's height in pixels, kept up to date. `0` before it renders. */
  height: number;
};

/**
 * The nearest `<AppShell />`'s top bar: its element, its height, and two
 * slots to portal a page's own content into, as for moving a page header's
 * title and actions up into the bar once they've scrolled under it.
 *
 * The slots take no room till something is portaled into them.
 *
 * @throws when used outside an `<AppShell />`
 *
 * @example
 * ```tsx
 * const { titleSlot } = useAppShellTopBar();
 * return titleSlot && createPortal(<Text>Shipments</Text>, titleSlot);
 * ```
 */
export function useAppShellTopBar(): AppShellTopBarValue {
  const { topBar, titleSlot, actionsSlot } = useAppShellInternal();
  const height = useHeight(topBar);
  return { element: topBar, titleSlot, actionsSlot, height };
}

/**
 * Whether an element has scrolled up under the nearest `<AppShell />`'s top
 * bar: above the bar's bottom edge and out of view. Below the window doesn't
 * count.
 *
 * @throws when used outside an `<AppShell />`
 *
 * @example
 * ```tsx
 * const titleRef = useRef<HTMLHeadingElement>(null);
 * const isUnder = useIsUnderTopBar(titleRef);
 * ```
 */
export function useIsUnderTopBar(ref: RefObject<Element | null>): boolean {
  const { height } = useAppShellTopBar();
  const [isUnder, setIsUnder] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsUnder(
          !entry.isIntersecting &&
            entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) + 1,
        );
      },
      // The bar covers the top of the window, so the window's view starts
      // below it
      { rootMargin: `-${height}px 0px 0px 0px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, height]);

  return isUnder;
}

/** An element's height, rounded, following it as it changes. */
function useHeight(element: HTMLElement | null) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!element || typeof ResizeObserver === "undefined") {
        return () => {};
      }
      const observer = new ResizeObserver(onChange);
      observer.observe(element);
      return () => observer.disconnect();
    },
    [element],
  );
  return useSyncExternalStore(
    subscribe,
    () => (element ? Math.round(element.getBoundingClientRect().height) : 0),
    () => 0,
  );
}
