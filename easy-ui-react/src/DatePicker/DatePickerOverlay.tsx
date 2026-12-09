import { useEnterAnimation, useExitAnimation } from "@react-aria/utils";
import React, { ReactNode, MutableRefObject } from "react";
import {
  AriaDialogProps,
  DismissButton,
  Overlay,
  usePopover,
} from "react-aria";
import { DatePickerState, DateRangePickerState } from "react-stately";
import {
  DEFAULT_PLACEMENT,
  OVERLAY_OFFSET,
  getMenuDensity,
  getOverlayOffset,
  OVERLAY_PADDING_FROM_CONTAINER,
  getPopupTransitionAttributes,
  useOpenCount,
} from "../Menu/utilities";
import styles from "./DatePicker.module.scss";

type DatePickerOverlayProps = {
  children: ReactNode;
  /** The size of the field it opens from; sm hangs the calendar closer. */
  size?: "sm" | "md" | "lg";
  triggerRef: MutableRefObject<null>;
  dialogProps: AriaDialogProps;
  state: DatePickerState | DateRangePickerState;
};

export function DatePickerOverlay(props: DatePickerOverlayProps) {
  const { state } = props;
  const popoverRef = React.useRef<HTMLDivElement>(null);
  // Keeps the calendar mounted while its closing animation plays.
  const isExiting = useExitAnimation(popoverRef, state.isOpen);
  const openCount = useOpenCount(state.isOpen);
  if (!state.isOpen && !isExiting) {
    return null;
  }

  return (
    <DatePickerContent
      key={openCount}
      {...props}
      popoverRef={popoverRef}
      isExiting={isExiting}
    />
  );
}

function DatePickerContent(
  props: DatePickerOverlayProps & {
    popoverRef: React.RefObject<HTMLDivElement | null>;
    isExiting: boolean;
  },
) {
  const {
    children,
    triggerRef,
    dialogProps,
    state,
    popoverRef,
    isExiting,
    size,
  } = props;

  const { popoverProps, underlayProps, placement } = usePopover(
    {
      containerPadding: OVERLAY_PADDING_FROM_CONTAINER,
      offset: size ? getOverlayOffset(getMenuDensity(size)) : OVERLAY_OFFSET,
      placement: DEFAULT_PLACEMENT,
      popoverRef,
      triggerRef,
    },
    state,
  );
  // Holds the calendar hidden until it's positioned, then plays its opening.
  const isEntering = useEnterAnimation(popoverRef, !!placement);

  return (
    <Overlay isExiting={isExiting}>
      {/* Gone while closing, so the page takes clicks again right away. */}
      {!isExiting && <div {...underlayProps} className={styles.underlay} />}
      <div
        {...popoverProps}
        ref={popoverRef}
        className={styles.popover}
        {...getPopupTransitionAttributes({ placement, isEntering, isExiting })}
      >
        <DismissButton onDismiss={state.close} />
        <div {...dialogProps} className={styles.dialog}>
          {children}
        </div>
        <DismissButton onDismiss={state.close} />
      </div>
    </Overlay>
  );
}
