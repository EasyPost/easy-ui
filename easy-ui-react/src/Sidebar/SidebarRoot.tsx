import React, { ReactNode, useCallback, useRef } from "react";
import { FocusScope } from "react-aria";
import { classNames } from "../utilities/css";
import { useIsPlacedByLayout } from "../utilities/PlacementContext";
import { useOverlayPanel } from "../utilities/useOverlayPanel";
import { useSidebar } from "./SidebarProvider";

import styles from "./Sidebar.module.scss";

export type SidebarProps = {
  /**
   * The sidebar's regions: a `<Sidebar.Header />`, `<Sidebar.Content />` and
   * `<Sidebar.Footer />`, or `<Sidebar.Views />` holding a set of them for
   * each view. Anything else goes too.
   */
  children: ReactNode;
  /**
   * The sidebar's name as a navigation landmark.
   * @default "Main"
   */
  "aria-label"?: string;
  /** The id of an element that names the sidebar, in place of `aria-label`. */
  "aria-labelledby"?: string;
  /** A class name for the sidebar's element. */
  className?: string;
  /**
   * Whether long labels wrap onto more lines rather than end in an ellipsis,
   * for navs whose labels are long or deeply nested, such as a docs site's.
   * Rows grow to fit. On the rail, where labels are hidden, they don't wrap.
   * @default false
   */
  wrapLabels?: boolean;
};

/**
 * A sidebar of navigation, as a labelled `nav` landmark.
 *
 * It reads its state from the nearest `<Sidebar.Provider />`. Docked, it sits
 * beside the page at its full width or narrowed to a rail of icons. Undocked,
 * on smaller screens, it opens over the page behind a scrim, with focus held
 * inside it until Escape, the scrim, or a trigger closes it.
 *
 * Inside `<AppShell.Sidebar />` it leaves its placement to the shell.
 */
export function SidebarRoot(props: SidebarProps) {
  const {
    children,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    className,
    wrapLabels = false,
  } = props;
  const {
    sidebarId,
    state,
    isCollapsed,
    isRail,
    isRailShown,
    dockAt,
    collapsible,
    hasToggled,
  } = useSidebar();
  const isPlacedByLayout = useIsPlacedByLayout();

  const nav = (
    <nav
      id={sidebarId}
      aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? "Main")}
      aria-labelledby={ariaLabelledBy}
      className={classNames(styles.Sidebar, className)}
      data-state={state}
      // Set whether or not it's docked, as on the server, where the
      // stylesheet's media queries decide; its docked rules key on it
      data-collapsed={isCollapsed}
      // Narrows once its content has faded out, and widens straight away.
      // Open over the page, it's at full width.
      data-rail={isRail && isRailShown}
      // Collapsing: the content fades out before the sidebar narrows
      data-fading={isRail && !isRailShown && state !== "overlay"}
      // Expanding: the content is laid out at full width as the sidebar widens
      data-widening={!isRail && isRailShown}
      data-collapsible={collapsible}
      data-dock-at={dockAt}
      data-animated={hasToggled}
      data-wrap-labels={wrapLabels}
    >
      {children}
    </nav>
  );

  return isPlacedByLayout ? nav : <SidebarPlacement>{nav}</SidebarPlacement>;
}

/**
 * Places a sidebar outside an `<AppShell />`: a sticky column when docked, a
 * panel over the page when not.
 */
function SidebarPlacement({ children }: { children: ReactNode }) {
  const { state, isOverlayOpen, setOverlayOpen, dockAt, openerRef } =
    useSidebar();
  const panelRef = useRef<HTMLDivElement>(null);
  const isOpen = state === "overlay" && isOverlayOpen;
  const close = useCallback(() => setOverlayOpen(false), [setOverlayOpen]);
  const onKeyDown = useOverlayPanel({
    isOpen,
    onClose: close,
    panelRef,
    openerRef,
  });

  return (
    <>
      <div
        ref={panelRef}
        className={styles.placement}
        data-dock-at={dockAt}
        data-open={isOpen}
        onKeyDown={onKeyDown}
      >
        <FocusScope contain={isOpen}>{children}</FocusScope>
      </div>
      {isOpen && (
        <div className={styles.scrim} aria-hidden="true" onClick={close} />
      )}
    </>
  );
}
