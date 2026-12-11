import { RefObject, useEffect } from "react";

// A wheel's lines, in pixels, for one that counts in lines
const WHEEL_LINE = 16;

/**
 * Whether something between the wheel's target and `boundary` scrolls, and so
 * keeps the wheel, even at its ends, as a sidebar's long nav does.
 */
function isInScroller(target: EventTarget | null, boundary: HTMLElement) {
  for (
    let element = target instanceof Element ? target : null;
    element && element !== boundary.parentElement;
    element = element.parentElement
  ) {
    const { overflowY } = getComputedStyle(element);
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      element.scrollHeight > element.clientHeight + 1
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Scrolls the page by a wheel turned over part of the frame, such as the top
 * bar or a sidebar with nothing left to scroll. Docked, the page scrolls
 * inside the frame rather than the window, and the frame's parts aren't
 * inside the page, so the wheel would otherwise go nowhere.
 */
export function useWheelToPage(
  ref: RefObject<HTMLElement | null>,
  mainId: string,
) {
  useEffect(() => {
    const region = ref.current;
    if (!region) {
      return;
    }
    const onWheel = (event: WheelEvent) => {
      const main = document.getElementById(mainId);
      // Only while the page scrolls itself, not the window, and only where
      // nothing under the pointer scrolls
      if (
        !main ||
        getComputedStyle(main).overflowY === "visible" ||
        isInScroller(event.target, region)
      ) {
        return;
      }
      const scale =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? WHEEL_LINE
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? main.clientHeight
            : 1;
      main.scrollBy({ top: event.deltaY * scale, left: 0 });
    };
    region.addEventListener("wheel", onWheel, { passive: true });
    return () => region.removeEventListener("wheel", onWheel);
  }, [ref, mainId]);
}
