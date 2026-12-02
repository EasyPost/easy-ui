import { createContext, useContext } from "react";
import type { InlineAlertSize } from "./InlineAlert";

type InlineAlertContextValue = {
  /** Drives the type scale, icon size, and button size of every part. */
  size: InlineAlertSize;
  /** Ties `<InlineAlert.Title />` to the landmark's `aria-labelledby`. */
  titleId: string;
};

export const InlineAlertContext = createContext<InlineAlertContextValue | null>(
  null,
);

export function useInlineAlertContext(partName: string) {
  const context = useContext(InlineAlertContext);
  if (!context) {
    throw new Error(`${partName} must be rendered inside an InlineAlert`);
  }
  return context;
}
