import { createContext, useContext } from "react";
import type { BannerActionStyle, BannerSize } from "./Banner";

type BannerContextValue = {
  /** Drives the type scale, icon size, and button size of every part. */
  size: BannerSize;
  /** Ties `<Banner.Title />` to the landmark's `aria-labelledby`. */
  titleId: string;
  /** Whether actions render as links or buttons. */
  actionStyle: BannerActionStyle;
};

export const BannerContext = createContext<BannerContextValue | null>(null);

export function useBannerContext(partName: string) {
  const context = useContext(BannerContext);
  if (!context) {
    throw new Error(`${partName} must be rendered inside a Banner`);
  }
  return context;
}
