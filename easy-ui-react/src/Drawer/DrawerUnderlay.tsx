import React, { Fragment, ReactNode, RefObject } from "react";
import { Overlay, useModalOverlay, usePreventScroll } from "react-aria";
import { OverlayTriggerState } from "react-stately";
import { useInert } from "../utilities/useInert";
import { useOpeningKey } from "../utilities/useOverlayPresence";

import styles from "./Drawer.module.scss";

type DrawerUnderlayProps = {
  /**
   * Modal wrap content.
   */
  children: ReactNode;

  /**
   * Whether or not the modal is dismissable.
   */
  isDismissable?: boolean;

  /**
   * Modal state.
   */
  state: OverlayTriggerState;

  /**
   * Ref for the underlay element, from `useOverlayPresence`.
   */
  underlayRef: RefObject<HTMLDivElement | null>;

  /**
   * Whether the drawer has closed and is playing its exit animation, from
   * `useOverlayPresence`.
   */
  isExiting: boolean;
};

export function DrawerUnderlay(props: DrawerUnderlayProps) {
  const {
    state,
    children,
    underlayRef,
    isExiting,
    isDismissable = true,
  } = props;

  // Each opening gets fresh content. A drawer reopened while it animates
  // closed is still mounted, so without the key its content would keep the
  // state it set up during the last opening, and focus wouldn't move back
  // into it. Only the content remounts; the underlay stays put so the drawer
  // animates straight back open.
  const openingKey = useOpeningKey(state.isOpen);

  const ref = React.useRef<HTMLDivElement | null>(null);
  const { modalProps, underlayProps } = useModalOverlay(
    {
      isDismissable,
      isKeyboardDismissDisabled: !isDismissable,
    },
    state,
    ref,
  );

  // The underlay is only mounted while open or exiting. Keep scrolling locked
  // through the exit so the page's scrollbar doesn't return mid-animation.
  usePreventScroll();

  // A closing drawer is done taking input, so clicks land on the page. `inert`
  // goes on the panel's box, not the underlay. A drawer stacked on this one
  // hides the rest of the page with `ariaHideOutside`, which sets `inert` on
  // this underlay and clears it when that drawer closes, so if both close
  // together, that cleanup would clear this `inert` too. The backdrop instead
  // stops taking clicks with `pointer-events: none` (see
  // `.underlayBg[data-exiting]`).
  useInert(ref, isExiting);

  return (
    <Overlay isExiting={isExiting}>
      <div
        ref={underlayRef}
        className={styles.underlayBg}
        // `useOverlayPresence` sets `data-exiting` here while it holds the
        // closed drawer open (see `.underlayBg[data-exiting]`).
        {...underlayProps}
      >
        <div {...modalProps} ref={ref} className={styles.underlayBox}>
          <Fragment key={openingKey}>{children}</Fragment>
        </div>
      </div>
    </Overlay>
  );
}
