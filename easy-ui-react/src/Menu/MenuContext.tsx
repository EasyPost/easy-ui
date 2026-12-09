import { MutableRefObject, createContext, useContext } from "react";
import { AriaButtonProps, AriaMenuOptions } from "react-aria";
import { MenuTriggerState } from "react-stately";
import type { MenuDensity } from "./utilities";

type InternalMenuContextType = {
  density: MenuDensity;
  menuPropsFromTrigger: AriaMenuOptions<unknown>;
  menuTriggerProps: AriaButtonProps;
  menuTriggerState: MenuTriggerState;
  triggerRef: MutableRefObject<HTMLElement | null>;
  triggerWidth: number | null;
};

export const InternalMenuContext =
  createContext<InternalMenuContextType | null>(null);

export function useInternalMenuContext() {
  const menuContext = useContext(InternalMenuContext);
  if (!menuContext) {
    throw new Error("InternalMenuContext must be used inside a <Menu />");
  }
  return menuContext;
}
