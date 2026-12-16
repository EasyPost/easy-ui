import React, { ReactNode, useCallback, useRef } from "react";
import { FocusScope } from "react-aria";
import { useOptionalSidebar } from "../Sidebar/SidebarProvider";
import { PlacementContext } from "../utilities/PlacementContext";
import { useOverlayPanel } from "../utilities/useOverlayPanel";
import { useIsomorphicLayoutEffect } from "../utilities/react";

import styles from "./AppShell.module.scss";

export type AppShellSidebarProps = {
  /**
   * A `<Sidebar />`, or any element. Whatever it holds sets the slot's width.
   */
  children: ReactNode;
};

/**
 * The shell's sidebar slot, down the left of the page.
 *
 * Inside a `<Sidebar.Provider />` it follows the sidebar's state: docked
 * beside the page, or, below the breakpoint the sidebar docks from, over the
 * page behind a scrim, with the page inert and focus held inside until it
 * closes. Outside one, it's always docked.
 */
export function AppShellSidebar({ children }: AppShellSidebarProps) {
  const sidebar = useOptionalSidebar();
  const panelRef = useRef<HTMLDivElement>(null);
  const isOpen = Boolean(
    sidebar && sidebar.state === "overlay" && sidebar.isOverlayOpen,
  );
  const setOverlayOpen = sidebar?.setOverlayOpen;
  const close = useCallback(() => setOverlayOpen?.(false), [setOverlayOpen]);
  const onKeyDown = useOverlayPanel({
    isOpen,
    onClose: close,
    panelRef,
    openerRef: sidebar?.openerRef,
  });

  // The slot is fixed to the window, out of the shell's grid, so its width
  // goes onto the shell, for its column and the top bar's start, as it
  // changes, as when the sidebar narrows to the rail
  useIsomorphicLayoutEffect(() => {
    const slot = panelRef.current;
    const shell = slot?.parentElement;
    if (!slot || !shell || typeof ResizeObserver === "undefined") {
      return;
    }
    const measure = () =>
      shell.style.setProperty(
        "--_sidebar-measured-width",
        `${slot.getBoundingClientRect().width}px`,
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    return () => {
      observer.disconnect();
      shell.style.removeProperty("--_sidebar-measured-width");
    };
  }, []);

  return (
    <>
      <div
        ref={panelRef}
        className={styles.sidebar}
        data-dock-at={sidebar?.dockAt ?? "xs"}
        data-open={isOpen}
        onKeyDown={onKeyDown}
      >
        <PlacementContext.Provider value={true}>
          <FocusScope contain={isOpen}>{children}</FocusScope>
        </PlacementContext.Provider>
      </div>
      {isOpen && (
        <div className={styles.scrim} aria-hidden="true" onClick={close} />
      )}
    </>
  );
}
