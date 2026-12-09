import { ReactNode } from "react";
import { Item } from "react-stately";
import { IconSymbol } from "../types";

export type TabPanelsItemProps = {
  /** Rendered contents of the item or child items. */
  children: ReactNode;

  /**
   * An icon to display before the tab's label. Only applies to items within
   * `<TabPanels.Tabs />`.
   */
  icon?: IconSymbol;
};

/**
 * Represents an item in a `<TabPanels.Panels />` or
 * `<TabPanels.Tabs />` container.
 *
 * @privateRemarks
 * This is essentially a re-export of react stately's Item but where this
 * component can control the public interface.
 */
export function TabPanelsItem(_props: TabPanelsItemProps): ReactNode {
  return null;
}

Object.assign(TabPanelsItem, Item);
