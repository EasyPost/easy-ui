import { useResizeObserver } from "@react-aria/utils";
import { MutableRefObject, useCallback, useEffect, useRef } from "react";
import {
  INDICATOR_DURATION,
  easeIndicator,
  getSharedMeasurementsForTabNavItem,
} from "./util";

// leaves room for the scroll button that overlays each edge. matches
// `scroll-padding-inline` on `.nav` in Tabs.module.scss
export const SCROLL_PADDING = 40;

const scrollAnimations = new WeakMap<Element, number>();

function prefersReducedMotion() {
  return Boolean(
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
  );
}

/**
 * Scrolls the bar with the same duration and curve as the selected
 * indicator's slide. The indicator moves within the scrolled content, so
 * scrolling instantly while it slides makes it lurch backward on screen and
 * then shoot past; moving both together keeps it on one continuous path.
 */
function animateScrollLeft($nav: Element, left: number) {
  const pending = scrollAnimations.get($nav);
  if (pending !== undefined) {
    cancelAnimationFrame(pending);
    scrollAnimations.delete($nav);
  }
  const from = $nav.scrollLeft;
  if (prefersReducedMotion() || typeof requestAnimationFrame !== "function") {
    $nav.scrollTo({ left });
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const progress = Math.min((now - start) / INDICATOR_DURATION, 1);
    $nav.scrollTo({ left: from + (left - from) * easeIndicator(progress) });
    if (progress < 1) {
      scrollAnimations.set($nav, requestAnimationFrame(step));
    } else {
      scrollAnimations.delete($nav);
    }
  };
  scrollAnimations.set($nav, requestAnimationFrame(step));
}

// how long to wait for the indicator to start sliding before scrolling anyway,
// e.g. when the indicator isn't rendered or isn't moving
const INDICATOR_START_TIMEOUT = 100;

/**
 * Starts the scroll on the same frame the indicator starts sliding. The
 * indicator's position updates a render after the selection does, so
 * scrolling right away would lead it by a few frames.
 */
function animateScrollLeftWithIndicator($nav: Element, left: number) {
  // the indicator doesn't transition with reduced motion, so there's nothing
  // to wait for
  if (prefersReducedMotion()) {
    animateScrollLeft($nav, left);
    return;
  }
  const $indicator = $nav.querySelector("[data-ezui-tabs-indicator]");
  let hasStarted = false;
  const start = () => {
    if (hasStarted) return;
    hasStarted = true;
    clearTimeout(timeout);
    $indicator?.removeEventListener("transitionrun", start);
    animateScrollLeft($nav, left);
  };
  $indicator?.addEventListener("transitionrun", start);
  const timeout = setTimeout(start, $indicator ? INDICATOR_START_TIMEOUT : 0);
}

/**
 * Returns where to scroll the bar so the item clears the scroll buttons, or
 * `null` if it already does.
 */
function getRevealingScrollLeft($item: HTMLElement) {
  const { $nav, navRect, itemPosition, itemWidth, navScrollLeft } =
    getSharedMeasurementsForTabNavItem($item);

  const navWidth = navRect.width;

  const itemEndEdge = itemPosition + itemWidth + SCROLL_PADDING;
  const navEndEdge = navScrollLeft + navWidth;

  const itemStartEdge = itemPosition - SCROLL_PADDING;
  const navStartEdge = navScrollLeft;

  let left: number | null = null;
  if (itemEndEdge > navEndEdge) {
    left = itemPosition - (navWidth - itemWidth) + SCROLL_PADDING;
  }
  if (itemStartEdge < navStartEdge) {
    left = itemPosition - SCROLL_PADDING;
  }
  return { $nav, left };
}

/**
 * Manages scrolling the tab into view if it's scrolled out of the horizontal
 * line of sight: the selected tab, and any tab that receives keyboard focus.
 */
export function useScrollIntoViewIfNeeded({
  isSelected,
  isFocusVisible,
  itemRef,
}: {
  isSelected: boolean;
  isFocusVisible: boolean;
  itemRef: MutableRefObject<HTMLElement | null>;
}) {
  const hasMountedRef = useRef(false);

  const scrollIntoView = useCallback(
    (shouldAnimate: boolean) => {
      if (isSelected && itemRef.current) {
        const { $nav, left } = getRevealingScrollLeft(itemRef.current);
        if (left === null) {
          return;
        }
        if (shouldAnimate) {
          animateScrollLeftWithIndicator($nav, left);
        } else {
          $nav.scrollTo({ left });
        }
      }
    },
    [isSelected, itemRef],
  );

  useEffect(() => {
    // the initial selection snaps into view; later selections glide along
    // with the indicator
    scrollIntoView(hasMountedRef.current);
    hasMountedRef.current = true;
  }, [scrollIntoView]);

  // browsers scroll a focused element into view, but stop it flush against
  // the scroll buttons that overlay the edges, or leave it partly under them.
  // selected tabs are handled above, in step with the indicator, and pointer
  // focus is left alone so a click doesn't scroll ahead of the indicator
  useEffect(() => {
    if (isFocusVisible && !isSelected && itemRef.current) {
      const { $nav, left } = getRevealingScrollLeft(itemRef.current);
      if (left !== null) {
        animateScrollLeft($nav, left);
      }
    }
  }, [isFocusVisible, isSelected, itemRef]);

  useResizeObserver({
    ref: itemRef,
    onResize: () => scrollIntoView(false),
  });
}
