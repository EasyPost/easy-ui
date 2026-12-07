import { MutableRefObject, useEffect, useId } from "react";
import { TabsContextType } from "./context";
import { getSharedMeasurementsForTabNavItem } from "./util";

/**
 * Places the hover indicator (a neutral underline) under the tab while it's
 * active, and hides it afterward.
 */
export function useHoverIndicator({
  isActive,
  itemRef,
  showHoverIndicator,
  hideHoverIndicator,
}: Pick<TabsContextType, "showHoverIndicator" | "hideHoverIndicator"> & {
  isActive: boolean;
  itemRef: MutableRefObject<HTMLElement | null>;
}) {
  const id = useId();
  useEffect(() => {
    if (!isActive || !itemRef.current) {
      return;
    }
    const { itemWidth, itemPosition } = getSharedMeasurementsForTabNavItem(
      itemRef.current,
    );
    showHoverIndicator({ owner: id, width: itemWidth, position: itemPosition });
    return () => hideHoverIndicator(id);
  }, [id, isActive, itemRef, showHoverIndicator, hideHoverIndicator]);
}
