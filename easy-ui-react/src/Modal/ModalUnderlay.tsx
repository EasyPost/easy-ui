import React, {
  Fragment,
  ReactNode,
  RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { FocusScope, Overlay, useOverlay, usePreventScroll } from "react-aria";
import { useExitAnimation } from "@react-aria/utils";
// `react-aria` doesn't re-export `ariaHideOutside`; the relaxable variant calls
// it directly so it can gate page-hiding on an open third-party descendant.
import { ariaHideOutside } from "@react-aria/overlays";
import { DOMAttributes } from "@react-types/shared";
import { OverlayTriggerState } from "react-stately";
import { classNames } from "../utilities/css";
import { useIsomorphicLayoutEffect } from "../utilities/react";
import { useModalTriggerContext } from "./context";

import styles from "./Modal.module.scss";

// Marks every Easy UI modal box. A modal ignores interact-outside events that
// land inside another (nested) Easy UI modal's box, so opening or clicking a
// nested modal never dismisses the one beneath it. Backdrop clicks land outside
// the box and still dismiss.
const MODAL_BOX_ATTRIBUTE = "data-easy-ui-modal-box";

function shouldCloseOnInteractOutside(target: Element) {
  return !target.closest(`[${MODAL_BOX_ATTRIBUTE}]`);
}

/**
 * Resolves once the underlay's own exit animations finish: the backdrop fade
 * (on the underlay's `::before`) and the box slide (on its direct child).
 * Animations deeper in the modal's content, such as an infinite spinner, are
 * ignored so they can't hold the modal open. So are paused ones, matching
 * react-aria's own check, since a paused animation would never finish and
 * would leave the scroll lock and the modal in place.
 */
function waitForExitAnimations(underlay: HTMLElement): Promise<void> | void {
  // JSDOM doesn't implement the Web Animations API. Return nothing so the
  // modal unmounts right away, as it did before exit animations.
  if (!("getAnimations" in underlay)) {
    return;
  }
  const animations = underlay
    .getAnimations({ subtree: true })
    .filter((animation) => {
      if (animation.playState !== "running") {
        return false;
      }
      const target = (animation.effect as KeyframeEffect | null)?.target;
      return target === underlay || target?.parentElement === underlay;
    });
  return Promise.all(animations.map((animation) => animation.finished)).then(
    () => {},
  );
}

/**
 * Keeps a modal mounted after it closes until its exit animation finishes.
 * Callers render `ModalUnderlay` only while `isMounted`, and pass `underlayRef`
 * and `isExiting` to it.
 */
export function useModalPresence(state: OverlayTriggerState) {
  const underlayRef = useRef<HTMLDivElement>(null);
  const isExiting = useExitAnimation(
    underlayRef,
    state.isOpen,
    waitForExitAnimations,
  );
  return {
    underlayRef,
    isExiting,
    isMounted: state.isOpen || isExiting,
  };
}

type ModalUnderlayProps = {
  /**
   * Modal state.
   */
  state: OverlayTriggerState;

  /**
   * Modal wrap content.
   */
  children: ReactNode;

  /**
   * Whether or not the modal is dismissable.
   */
  isDismissable?: boolean;

  /**
   * When `true`, the modal stops trapping focus and stops hiding the rest of
   * the page from assistive technologies (`aria-hidden`/`inert`). Use this only
   * for modals that intentionally host third-party overlays — e.g. Stripe
   * Link/autofill or reCAPTCHA — which render themselves into the document
   * *outside* the modal. react-aria's focus trap and `inert` would otherwise
   * blur and lock up those overlays. This trades away the modal's focus
   * containment and background hiding, so reach for it only when a third-party
   * overlay requires it.
   *
   * @default false
   */
  allowsThirdPartyOverlays?: boolean;

  /**
   * Ref for the underlay element, from `useModalPresence`.
   */
  underlayRef: RefObject<HTMLDivElement | null>;

  /**
   * Whether the modal has closed and is playing its exit animation, from
   * `useModalPresence`.
   */
  isExiting: boolean;
};

type ModalUnderlayContentProps = {
  modalProps: DOMAttributes;
  underlayProps: DOMAttributes;
  modalRef: RefObject<HTMLDivElement | null>;
  underlayRef: RefObject<HTMLDivElement | null>;
  isExiting: boolean;
  children: ReactNode;

  /**
   * Keeps this modal box visible when a surrounding Easy UI modal's
   * `ariaHideOutside` would otherwise `inert` it. Needed by the third-party
   * variant, which doesn't run `ariaHideOutside` itself.
   */
  keepVisibleUnderModal?: boolean;

  /**
   * Drives focus containment on the underlay's `Overlay`. The standard variant
   * toggles this as a third-party descendant opens and closes; the third-party
   * variant leaves it at its default (it never contains focus).
   */
  shouldContainFocus?: boolean;
};

export function ModalUnderlay(props: ModalUnderlayProps) {
  const openingKey = useOpeningKey(props.state.isOpen);
  // Each opening gets fresh content. A modal reopened while it animates
  // closed is still mounted, so without the key its content would keep the
  // state it set up during the last opening. Only the content remounts; the
  // underlay stays put so the surface animates straight back open.
  const children = <Fragment key={openingKey}>{props.children}</Fragment>;

  // Branch into sibling components so each calls its hooks unconditionally. The
  // branch keys off the stable `allowsThirdPartyOverlays` prop only, so a modal
  // never swaps variants at runtime (which would remount its children — and any
  // third-party overlay).
  return props.allowsThirdPartyOverlays ? (
    <ThirdPartyOverlayUnderlay {...props}>{children}</ThirdPartyOverlayUnderlay>
  ) : (
    <FocusTrappingUnderlay {...props}>{children}</FocusTrappingUnderlay>
  );
}

/**
 * Counts each time `isOpen` turns true while the underlay is mounted.
 */
function useOpeningKey(isOpen: boolean) {
  const [openingKey, setOpeningKey] = useState(0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setOpeningKey(openingKey + 1);
    }
  }
  return openingKey;
}

/**
 * Standard modal behavior: traps focus and hides the rest of the page
 * (`aria-hidden`/`inert`). It reproduces `useModalOverlay` from the lower-level
 * hooks rather than calling it directly so both behaviors can be toggled off in
 * place — no remount — while an `allowsThirdPartyOverlays` descendant is open.
 *
 * That relaxation is automatic and necessary: react-aria keeps only the
 * *topmost* `ariaHideOutside` observer active, and a third-party descendant uses
 * `useOverlay` (no `ariaHideOutside`), so it never takes that observer over. Left
 * trapping, this modal's observer would `inert` the descendant's injected
 * overlay (e.g. Stripe Link) and its focus trap would steal focus back. Skipping
 * `ariaHideOutside` also tears down this modal's observer so an outer ancestor's
 * observer (if any) takes back over — every focus-trapping ancestor relaxes in
 * turn. With no third-party descendant open (`shouldTrap` true), this is
 * behaviorally identical to `useModalOverlay`.
 */
function FocusTrappingUnderlay(props: ModalUnderlayProps) {
  const { state, children, isDismissable = true } = props;
  const { hasOpenThirdPartyDescendant } = useModalTriggerContext();
  const shouldTrap = !hasOpenThirdPartyDescendant;

  const ref = useRef<HTMLDivElement>(null);
  const { overlayProps, underlayProps } = useOverlay(
    {
      isOpen: state.isOpen,
      onClose: state.close,
      isDismissable,
      isKeyboardDismissDisabled: !isDismissable,
      shouldCloseOnInteractOutside,
    },
    ref,
  );
  // The underlay is only mounted while open or exiting. Keep scrolling locked
  // through the exit so the page's scrollbar doesn't return mid-animation.
  usePreventScroll();

  // Mirror `useModalOverlay`'s page-hiding, but only while trapping.
  useEffect(() => {
    if (state.isOpen && shouldTrap && ref.current) {
      return ariaHideOutside([ref.current], { shouldUseInert: true });
    }
  }, [state.isOpen, shouldTrap]);

  return (
    <ModalUnderlayContent
      modalProps={overlayProps}
      underlayProps={underlayProps}
      modalRef={ref}
      underlayRef={props.underlayRef}
      isExiting={props.isExiting}
      shouldContainFocus={shouldTrap}
    >
      {children}
    </ModalUnderlayContent>
  );
}

/**
 * For modals that intentionally host third-party overlays (e.g. Stripe
 * Link/autofill) injected *outside* the modal. It drops the two behaviors that
 * fight those overlays:
 * - no `ariaHideOutside`, so injected overlays aren't `inert`'d (unclickable),
 *   and
 * - no focus containment — `ModalUnderlayContent` leaves `shouldContainFocus`
 *   at its default `false`, so the shared `FocusScope` doesn't trap, and focus
 *   can't be stolen back from the overlay.
 *
 * Focus is still restored to the trigger on close (the `FocusScope` keeps
 * `restoreFocus`). close-on-interact-outside is preserved.
 */
function ThirdPartyOverlayUnderlay(props: ModalUnderlayProps) {
  const { state, children, isDismissable = true } = props;

  const ref = useRef<HTMLDivElement>(null);
  const { overlayProps, underlayProps } = useOverlay(
    {
      isOpen: state.isOpen,
      onClose: state.close,
      isDismissable,
      isKeyboardDismissDisabled: !isDismissable,
      shouldCloseOnInteractOutside,
    },
    ref,
  );
  usePreventScroll();

  return (
    <ModalUnderlayContent
      modalProps={overlayProps}
      underlayProps={underlayProps}
      modalRef={ref}
      underlayRef={props.underlayRef}
      isExiting={props.isExiting}
      keepVisibleUnderModal
    >
      {children}
    </ModalUnderlayContent>
  );
}

/**
 * Shared underlay markup for both underlay variants. The variants differ only
 * in which react-aria hooks produce `modalProps`/`underlayProps`.
 */
function ModalUnderlayContent({
  modalProps,
  underlayProps,
  modalRef,
  underlayRef,
  isExiting,
  children,
  keepVisibleUnderModal = false,
  shouldContainFocus = false,
}: ModalUnderlayContentProps) {
  const { hasReplacingChild, replacesParent } = useModalTriggerContext();

  // A nested modal whose connection to this one resolved to `replace` hides this
  // modal entirely (tracked as `hasReplacingChild`), so only the topmost modal
  // is visible. `stack` does nothing here — both modals keep their backdrops.
  const className = classNames(
    styles.underlayBg,
    hasReplacingChild && styles.underlayBgHidden,
  );

  // Once a replacing child has hidden this modal, its backdrop must not fade in
  // again when the child closes: un-hiding (`display: none` → `flex`) restarts
  // CSS animations, which would briefly un-dim the page. Only the box replays.
  const [wasReplaced, setWasReplaced] = useState(false);
  if (hasReplacingChild && !wasReplaced) {
    setWasReplaced(true);
  }

  // A closing modal is done taking input. `inert` drops it from hit-testing
  // and the tab order, so a second press on a button (a double-click on
  // Confirm, say) lands on the page rather than firing `onPress` again, and a
  // click on the page isn't pulled back into the modal. It's set on the DOM
  // node because React before 19 doesn't support the `inert` prop.
  useIsomorphicLayoutEffect(() => {
    const underlay = underlayRef.current;
    if (!isExiting || !underlay) {
      return;
    }
    underlay.setAttribute("inert", "");
    return () => underlay.removeAttribute("inert");
  }, [isExiting, underlayRef]);

  return (
    // We manage focus with our own `FocusScope` instead of `Overlay`'s, because
    // every Easy UI `Modal` calls react-aria's `useDialog`, which force-enables
    // `Overlay`'s focus containment (via `useOverlayFocusContain`) regardless of
    // `shouldContainFocus`. With `disableFocusManagement`, `Overlay` still
    // portals and restores nothing itself; our `FocusScope`'s `contain` prop is
    // the single, reactive source of truth — and toggling a prop (unlike
    // wrapping/unwrapping a `FocusScope`) doesn't remount children, so a modal
    // can relax focus in place when a third-party descendant opens.
    <Overlay disableFocusManagement>
      {/* Stop containing focus once closed, as react-aria's own `Overlay` does
          (`contain && !isExiting`), so focus that moves to the page during the
          exit, or that a consumer moves in `onOpenChange`, stays there. */}
      <FocusScope contain={shouldContainFocus && !isExiting} restoreFocus>
        <div
          className={className}
          {...underlayProps}
          ref={underlayRef}
          // Reverses the enter stagger while `useModalPresence` holds the
          // closed modal open (see `.underlayBg[data-exiting]`).
          data-exiting={isExiting || undefined}
          // Keeps the backdrop still where it hands off to another modal's, so
          // the page stays dimmed (see `.underlayBg[data-static-backdrop]`). A
          // replacing child takes over its parent's backdrop on open and hands
          // it back on close. A parent that reappears after a replacing child
          // closes picks the dim back up, but still fades out when it closes.
          data-static-backdrop={
            replacesParent || (wasReplaced && !isExiting) || undefined
          }
        >
          <div
            {...modalProps}
            ref={modalRef}
            className={styles.underlayBox}
            // Marks this as an Easy UI modal box so a surrounding Easy UI modal's
            // interact-outside ignores clicks inside it (see
            // `shouldCloseOnInteractOutside`): opening or clicking a nested modal
            // won't dismiss the one beneath, while backdrop clicks still do.
            {...{ [MODAL_BOX_ATTRIBUTE]: "true" }}
            // Modals that host third-party overlays don't run `ariaHideOutside`
            // themselves, so a surrounding standard modal would otherwise `inert`
            // this one. `data-live-announcer` is honored by react-aria's
            // `ariaHideOutside` to keep an element visible — and, unlike
            // `data-react-aria-top-layer`, it does NOT make react-aria treat clicks
            // inside this modal as "not outside," so nested overlays (e.g. Select)
            // still dismiss correctly.
            data-live-announcer={keepVisibleUnderModal ? "true" : undefined}
          >
            <div className={styles.underlayEdge} />
            {children}
            <div className={styles.underlayEdge} />
          </div>
        </div>
      </FocusScope>
    </Overlay>
  );
}
