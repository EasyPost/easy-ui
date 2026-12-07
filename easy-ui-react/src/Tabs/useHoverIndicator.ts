import { MutableRefObject, useEffect, useId } from "react";
import { TabsContextType } from "./context";
import { getSharedMeasurementsForTabNavItem } from "./util";

/**
 * Places the hover indicator (a neutral underline) under the tab while it's
 * active, and clears it afterward.
 */
export function useHoverIndicator({
  isActive,
  itemRef,
  setHoverIndicator,
}: Pick<TabsContextType, "setHoverIndicator"> & {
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
    setHoverIndicator({ owner: id, width: itemWidth, position: itemPosition });
    return () => {
      // only clear the indicator if another tab hasn't claimed it since
      setHoverIndicator((prev) => (prev?.owner === id ? null : prev));
    };
  }, [id, isActive, itemRef, setHoverIndicator]);
}
