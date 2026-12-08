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
