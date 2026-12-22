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

  // A closing drawer is done taking input, so clicks land on the page.
  useInert(underlayRef, isExiting);

  return (
    <Overlay isExiting={isExiting}>
      <div
        ref={underlayRef}
        className={styles.underlayBg}
        {...underlayProps}
        // Plays the exit animations while `useOverlayPresence` holds the
        // closed drawer open (see `.underlayBg[data-exiting]`).
        data-exiting={isExiting || undefined}
      >
        <div {...modalProps} ref={ref} className={styles.underlayBox}>
          <Fragment key={openingKey}>{children}</Fragment>
        </div>
      </div>
    </Overlay>
  );
}
