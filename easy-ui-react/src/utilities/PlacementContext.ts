import { createContext, useContext } from "react";

/**
 * Set by a layout region that places what it holds, such as
 * `<AppShell.Sidebar />`, so a component that would otherwise place itself,
 * such as `<Sidebar />`, leaves its placement to the region.
 */
export const PlacementContext = createContext(false);

/** Whether a layout region above is placing this component. */
export function useIsPlacedByLayout() {
  return useContext(PlacementContext);
}
