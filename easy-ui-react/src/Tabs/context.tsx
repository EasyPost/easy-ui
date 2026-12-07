import { createContext, useContext } from "react";

export type HoverIndicator = {
  /** Identifies the tab that owns the hover indicator. */
  owner: string;
  width: number;
  position: number;
};

export type TabsContextType = {
  setIndicatorPosition: (value: number) => void;
  setIndicatorWidth: (value: number) => void;
  setHoverIndicator: (
    value:
      | HoverIndicator
      | null
      | ((prev: HoverIndicator | null) => HoverIndicator | null),
  ) => void;
};

export const TabsContext = createContext<TabsContextType | null>(null);

export const useTabs = () => {
  const tabsContext = useContext(TabsContext);
  if (!tabsContext) {
    throw new Error("useTabs must be used within a Tabs");
  }
  return tabsContext;
};
