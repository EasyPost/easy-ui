import {
  KeyboardEvent,
  RefObject,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { ariaHideOutside } from "@react-aria/overlays";
import { usePreventScroll } from "react-aria";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/**
 * The first control a person could reach in the panel: not inside something
 * inert or hidden, such as a view that's slid out or a folded group, and
 * rendered
 */
function firstReachable(panel: HTMLElement) {
  for (const candidate of panel.querySelectorAll<HTMLElement>(FOCUSABLE)) {
    if (candidate.closest("[inert], [aria-hidden='true']")) {
      continue;
    }
    const isVisible =
      typeof candidate.checkVisibility === "function"
        ? candidate.checkVisibility({ visibilityProperty: true })
        : // Without it, as in older browsers and jsdom, the inert check stands
          true;
    if (isVisible) {
      return candidate;
    }
  }
  return null;
}

/**
 * Behaviour for a panel that opens over the page, such as an undocked
 * sidebar: focus moves into it as it opens, the rest of the page is hidden
 * from assistive technology, Escape closes it, and focus goes back to
 * whatever opened it once it closes. The page behind it doesn't scroll
 * while it's open.
 *
 * Pair it with a `<FocusScope contain />` around the panel's content, so Tab
 * stays inside it.
 *
 * @returns a keydown handler for the panel
 */
export function useOverlayPanel({
  isOpen,
  onClose,
  panelRef,
  openerRef,
}: {
  isOpen: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLElement | null>;
  /**
   * What opened the panel, where focus can't tell: a click doesn't focus a
   * button in Safari.
   */
  openerRef?: RefObject<HTMLElement | null>;
}) {
  const returnToRef = useRef<HTMLElement | null>(null);
  usePreventScroll({ isDisabled: !isOpen });

  useEffect(() => {
    const panel = panelRef.current;
    if (!isOpen || !panel) {
      return;
    }
    const active = document.activeElement;
    returnToRef.current =
      active instanceof HTMLElement && active !== document.body
        ? active
        : (openerRef?.current ?? null);
    const first = firstReachable(panel);
    first?.focus();
    // Nothing to focus, or nothing that took it: the panel itself holds it,
    // so Escape and Tab still work from inside
    if (!panel.contains(document.activeElement)) {
      panel.setAttribute("tabindex", "-1");
      panel.focus();
    }
    const restoreOutside = ariaHideOutside([panel]);
    return () => {
      restoreOutside();
      const target = returnToRef.current;
      const active = document.activeElement;
      // Back to the trigger, unless the user has already moved on elsewhere
      if (
        target?.isConnected &&
        (!active || active === document.body || panel.contains(active))
      ) {
        target.focus();
      }
    };
  }, [isOpen, panelRef, openerRef]);

  return useCallback(
    (event: KeyboardEvent) => {
      if (isOpen && event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    },
    [isOpen, onClose],
  );
}
