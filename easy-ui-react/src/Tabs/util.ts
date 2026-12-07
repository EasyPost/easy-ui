import { DesignTokenNamespace } from "../types";
import { ResponsiveProp, tokenSafeKebabCase } from "../utilities/css";

/**
 * The space token the end tabs pull out by, so the bar's horizontal padding
 * measures to their labels. Keep in sync with the tab padding and end-tab
 * margins in `TabsItem.module.scss`.
 */
export const TAB_INLINE_PADDING = "0.5";

/**
 * How far the tab bar bleeds past its container on each side. When the
 * horizontal padding is smaller than the end tabs' own padding, they extend
 * past the scrolling bar, which clips their focus rings. Bleeding by the
 * difference moves only the clip edge.
 *
 * This is computed here rather than in CSS because `space.0` is a unitless
 * `0`, which CSS can't subtract from a length.
 */
export function getBleed(
  paddingX?: ResponsiveProp<DesignTokenNamespace<"space">>,
): ResponsiveProp<string> | undefined {
  if (paddingX === undefined) {
    return undefined;
  }
  if (typeof paddingX === "string") {
    return getBleedForSpace(paddingX);
  }
  return Object.fromEntries(
    Object.entries(paddingX).map(([breakpoint, space]) => [
      breakpoint,
      getBleedForSpace(space),
    ]),
  );
}

function getBleedForSpace(space: string) {
  const scale = Number(space);
  if (Number.isNaN(scale) || scale >= Number(TAB_INLINE_PADDING)) {
    return "0px";
  }
  const tabPadding = `var(--ezui-space-${tokenSafeKebabCase(TAB_INLINE_PADDING)})`;
  if (scale === 0) {
    return tabPadding;
  }
  return `calc(${tabPadding} - var(--ezui-space-${tokenSafeKebabCase(space)}))`;
}

/**
 * Duration of the selected indicator's slide, in milliseconds. Matches
 * `$ezui-tabs-indicator-duration` in `Tabs.module.scss`.
 */
export const INDICATOR_DURATION = 200;

/**
 * The selected indicator's easing curve, an ease-out cubic. Matches
 * `$ezui-tabs-indicator-easing` in `Tabs.module.scss`, so the bar can scroll in step
 * with the indicator.
 */
export function easeIndicator(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

export function getSharedMeasurementsForTabNavItem($item: HTMLElement) {
  const $nav = $item.closest('[data-ezui-tabs-indicator-parent="true"]');
  if (!$nav) {
    throw new Error("Unable to find parent nav element from tab item");
  }

  const itemRect = $item.getBoundingClientRect();
  const navRect = $nav.getBoundingClientRect();
  const navScrollLeft = $nav.scrollLeft;

  const itemWidth = itemRect.width;
  const itemPosition = navScrollLeft + (itemRect.x - navRect.x);

  return {
    $nav,
    itemRect,
    navRect,
    navScrollLeft,
    itemWidth,
    itemPosition,
  };
}
