import {
  KeyboardEvent,
  RefObject,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { ariaHideOutside } from "@react-aria/overlays";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/**
 * Behaviour for a panel that opens over the page, such as an undocked
 * sidebar: focus moves into it as it opens, the rest of the page is hidden
 * from assistive technology, Escape closes it, and focus goes back to
 * whatever opened it once it closes.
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
    const first = panel.querySelector<HTMLElement>(FOCUSABLE);
    if (first) {
      first.focus();
    } else {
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
