import React, { ElementRef, ReactNode, useMemo, useRef } from "react";
import { useDialog } from "react-aria";
import { classNames, variationName } from "../utilities/css";
import { ModalBody } from "./ModalBody";
import { ModalCloseButton } from "./ModalCloseButton";
import { ModalFooter } from "./ModalFooter";
import { ModalHeader } from "./ModalHeader";
import { ModalTitle } from "./ModalTitle";
import { ModalTrigger } from "./ModalTrigger";
import { ModalContext } from "./context";
import { useIntersectionDetection } from "./useIntersectionDetection";
import { ModalContainer } from "./ModalContainer";
import { useModalTrigger } from "./context";
import { useThirdPartyOverlay } from "./useThirdPartyOverlay";
import type { ModalNestingBehavior } from "./context";
import type { ModalFooterProps } from "./ModalFooter";
import type {
  ModalHeaderProps,
  ModalHeaderCustomProps,
  ModalHeaderTitleProps,
} from "./ModalHeader";
import type { ModalTitleProps } from "./ModalTitle";

import styles from "./Modal.module.scss";

type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl";

export type ModalProps = {
  /**
   * Content of the modal.
   */
  children: ReactNode;

  /**
   * Size of the modal.
   *
   * @default md
   */
  size?: ModalSize;

  /**
   * Accessibility role of the modal. Use `alertdialog` for urgent
   * confirmations, such as a destructive action, so assistive technologies
   * announce the modal as an alert.
   *
   * @default dialog
   */
  role?: "dialog" | "alertdialog";
};

/**
 * A `Modal` is a page overlay that displays information and blocks interaction
 * with the page until an action is taken or the `Modal` is dismissed.
 *
 * @remarks
 * Use a `<Modal />` when you want to capture information from the user without
 * having them leave the parent page, or when you want to show additional
 * information to the user without losing context of the parent page.
 *
 * @example
 * <Modal.Trigger>
 *   <Button>Open modal</Button>
 *   <Modal>
 *     <Modal.Header layout="custom">
 *       <HorizontalStack align="space-between" blockAlign="center">
 *         <Modal.Title>H4 Title</Modal.Title>
 *         <Modal.CloseButton />
 *       </HorizontalStack>
 *     </Modal.Header>
 *     <Modal.Body>Modal content</Modal.Body>
 *     <Modal.Footer>
 *       <HorizontalStack align="end">
 *         <Button>Continue</Button>
 *       </HorizontalStack>
 *     </Modal.Footer>
 *   </Modal>
 * </Modal.Trigger>
 */
export function Modal(props: ModalProps) {
  const { children, size = "md", role = "dialog" } = props;

  const bodyRef = useRef<ElementRef<"div">>(null);
  const headerInterceptorRef = useRef<ElementRef<"div">>(null);
  const footerInterceptorRef = useRef<ElementRef<"div">>(null);

  const isHeaderStuck = useIntersectionDetection(headerInterceptorRef, bodyRef);
  const isFooterStuck = useIntersectionDetection(footerInterceptorRef, bodyRef);

  const dialogRef = React.useRef(null);
  const { dialogProps, titleProps } = useDialog({ role }, dialogRef);

  const context = useMemo(() => {
    return {
      bodyRef,
      headerInterceptorRef,
      footerInterceptorRef,
      isHeaderStuck,
      isFooterStuck,
      dialogProps,
      titleProps,
    };
  }, [dialogProps, isFooterStuck, isHeaderStuck, titleProps]);

  const className = classNames(
    styles.Modal,
    styles[variationName("size", size)],
  );

  return (
    <ModalContext.Provider value={context}>
      <div {...dialogProps} className={className} ref={dialogRef}>
        {children}
      </div>
    </ModalContext.Provider>
  );
}

/**
 * Represents the trigger for a `<Modal />`.
 *
 * @remarks
 * A `<Modal />` must be attached to a focusable trigger element such as a
 * `Button` through the `<Modal.Trigger />` component. This ensures
 * the trigger and modal are accessible.
 *
 * `<Modal.Trigger />` must contain exactly two direct children. The first
 * child must be a focusable trigger such as `Button`. The second child must
 * be either a `Modal` or a render function that returns a `Modal`. If using
 * a render function, a `close` argument will be passed to allow for
 * programmatically closing the `Modal`.
 */
Modal.Trigger = ModalTrigger;

/**
 * Represents the header of a `<Modal />`.
 */
Modal.Header = ModalHeader;

/**
 * Represents the title of a `<Modal />`. Connected to the modal via
 * aria-labelledby. For use within a custom `<Modal.Header />`.
 */
Modal.Title = ModalTitle;

/**
 * Represents the preset close button for a `<Modal />`. Renders nothing when
 * the modal is not dismissable.
 */
Modal.CloseButton = ModalCloseButton;

/**
 * Represents the body of a `<Modal />`.
 */
Modal.Body = ModalBody;

/**
 * Represents the footer of a `<Modal />`.
 */
Modal.Footer = ModalFooter;

export { ModalContainer, useModalTrigger, useThirdPartyOverlay };
export type {
  ModalNestingBehavior,
  ModalHeaderProps,
  ModalHeaderCustomProps,
  ModalHeaderTitleProps,
  ModalTitleProps,
  ModalFooterProps,
};
