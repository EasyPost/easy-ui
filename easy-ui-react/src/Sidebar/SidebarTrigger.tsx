import React, { MouseEvent, ReactNode, useCallback, useState } from "react";
import CloseIcon from "@easypost/easy-ui-icons/Close";
import LeftPanelIcon from "@easypost/easy-ui-icons/LeftPanel";
import { Icon } from "../Icon";
import { classNames } from "../utilities/css";
import { RenderProp, renderElement } from "../utilities/renderElement";
import { SidebarState, useSidebar } from "./SidebarProvider";

import styles from "./Sidebar.module.scss";

/** What a trigger's children can draw from. */
export type SidebarTriggerRenderState = {
  /** Where the sidebar is showing. */
  state: SidebarState;
  /** Whether the sidebar is open: docked at full width, or over the page. */
  isExpanded: boolean;
  /** Whether the trigger is pointed at or focused, as for a mark that turns into an icon. */
  isHovered: boolean;
};

export type SidebarTriggerProps = {
  /**
   * What the trigger shows, in place of its icon. A function receives the
   * sidebar's state, so the content can follow it; where it returns nothing,
   * the icon shows.
   */
  children?: ReactNode | ((state: SidebarTriggerRenderState) => ReactNode);
  /**
   * The trigger's name. Defaults to what pressing it does, such as "Collapse
   * sidebar" or "Open menu".
   */
  "aria-label"?: string;
  /**
   * Hides the trigger where the sidebar is docked, as for a menu button in a
   * top bar that only opens the overlay. It shows there while the sidebar is
   * hidden, with `collapsible="hidden"`, as the way to bring it back. A
   * sidebar that doesn't collapse, with `collapsible="none"`, hides its
   * triggers there anyway.
   * @default false
   */
  hideWhenDocked?: boolean;
  /**
   * Renders the trigger through an element of the app's own. The trigger's
   * props are merged onto it.
   */
  render?: RenderProp;
  /** A class name for the trigger's element. */
  className?: string;
};

/**
 * Toggles the sidebar: between full width and the rail where it's docked,
 * and open or shut over the page where it isn't. It can go anywhere under the
 * `<Sidebar.Provider />`, such as in a top bar.
 */
export function SidebarTrigger(props: SidebarTriggerProps) {
  const {
    children,
    "aria-label": ariaLabel,
    hideWhenDocked = false,
    render,
    className,
  } = props;
  const {
    state,
    isOverlayOpen,
    toggle,
    sidebarId,
    dockAt,
    collapsible,
    isCollapsed,
    setOpener,
  } = useSidebar();
  const [isHovered, setIsHovered] = useState(false);
  const handleClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      // Focus goes back here as the overlay closes
      setOpener(event.currentTarget);
      toggle();
    },
    [setOpener, toggle],
  );

  const isOverlay = state === "overlay";
  const isExpanded = isOverlay ? isOverlayOpen : state === "expanded";
  const defaultLabel = isOverlay
    ? isOverlayOpen
      ? "Close menu"
      : "Open menu"
    : collapsible === "hidden"
      ? isExpanded
        ? "Hide sidebar"
        : "Show sidebar"
      : isExpanded
        ? "Collapse sidebar"
        : "Expand sidebar";
  // The same panel icon opens the sidebar at every size; only the open
  // overlay's own trigger is a close button
  const defaultIcon = isOverlay && isOverlayOpen ? CloseIcon : LeftPanelIcon;

  // A function returning nothing keeps the default icon
  const content = (typeof children === "function"
    ? children({ state, isExpanded, isHovered })
    : children) ?? (
    // 16px, as a small `IconButton`'s icon is
    <Icon symbol={defaultIcon} size="xs" />
  );

  return renderElement(
    "button",
    {
      type: "button",
      className: classNames(
        styles.trigger,
        // Docked, a sidebar that doesn't collapse has nothing to toggle
        (hideWhenDocked || collapsible === "none") && styles.hideWhenDocked,
        className,
      ),
      "data-dock-at": dockAt,
      // One that's hidden can only be brought back from outside it, so a
      // trigger there shows while it's hidden. Set whether or not it's
      // docked, as on the server, where the stylesheet decides.
      "data-sidebar-hidden": collapsible === "hidden" && isCollapsed,
      "aria-label": ariaLabel ?? defaultLabel,
      "aria-expanded": isExpanded,
      "aria-controls": sidebarId,
      onClick: handleClick,
      onPointerEnter: () => setIsHovered(true),
      onPointerLeave: () => setIsHovered(false),
      onFocus: () => setIsHovered(true),
      onBlur: () => setIsHovered(false),
      children: content,
    },
    render,
  );
}
