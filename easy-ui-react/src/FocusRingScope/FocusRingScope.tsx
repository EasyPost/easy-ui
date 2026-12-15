import React, { ReactNode } from "react";
import { classNames, variationName } from "../utilities/css";
import styles from "./FocusRingScope.module.scss";

export type FocusRingPlacement = "inside" | "outside";

export type FocusRingScopeProps = {
  /**
   * Where Easy UI focus rings within the scope are drawn: `inside` the
   * focused element's edge, or `outside` it, which is the default
   * everywhere else.
   *
   * @default "inside"
   */
  placement?: FocusRingPlacement;
  /**
   * Content whose focus rings the scope places.
   */
  children: ReactNode;
};

/**
 * Draws the keyboard focus rings of the Easy UI components within it inside
 * their edges instead of outside.
 *
 * @remarks
 * An Easy UI focus ring sits 2px outside the focused element, with a soft
 * halo beyond it, 7px in all. A container that clips its overflow, such as
 * an app's own scrolling panel, cuts that off for anything flush with its
 * edge. Wrap the container's content in a `<FocusRingScope />` and the rings
 * stay whole.
 *
 * The scope renders no box of its own (`display: contents`), so it doesn't
 * affect layout. Rings reach it through CSS inheritance, so it works however
 * deep the components sit, and a nested `placement="outside"` scope restores
 * the default. Content rendered in an overlay, such as a menu or popover,
 * portals out of the scope and keeps its own rings.
 *
 * @example
 * ```tsx
 * <div style={{ overflow: "auto", maxHeight: 240 }}>
 *   <FocusRingScope>
 *     <Button>Edge-to-edge action</Button>
 *   </FocusRingScope>
 * </div>
 * ```
 */
export function FocusRingScope(props: FocusRingScopeProps) {
  const { placement = "inside", children } = props;
  return (
    <div
      className={classNames(
        styles.FocusRingScope,
        styles[variationName("placement", placement)],
      )}
      data-focus-ring-placement={placement}
    >
      {children}
    </div>
  );
}

FocusRingScope.displayName = "FocusRingScope";
