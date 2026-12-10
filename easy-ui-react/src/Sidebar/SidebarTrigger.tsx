import React, { MouseEvent, ReactNode, useCallback, useState } from "react";
import CloseIcon from "@easypost/easy-ui-icons/Close";
import LeftPanelCloseIcon from "@easypost/easy-ui-icons/LeftPanelClose";
import LeftPanelOpenIcon from "@easypost/easy-ui-icons/LeftPanelOpen";
import MenuIcon from "@easypost/easy-ui-icons/Menu";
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
   * top bar that only opens the overlay.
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
  const { state, isOverlayOpen, toggle, sidebarId, dockAt, setOpener } =
    useSidebar();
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
    : isExpanded
      ? "Collapse sidebar"
      : "Expand sidebar";
  const defaultIcon = isOverlay
    ? isOverlayOpen
      ? CloseIcon
      : MenuIcon
    : isExpanded
      ? LeftPanelCloseIcon
      : LeftPanelOpenIcon;

  // A function returning nothing keeps the default icon
  const content = (typeof children === "function"
    ? children({ state, isExpanded, isHovered })
    : children) ?? <Icon symbol={defaultIcon} />;

  return renderElement(
    "button",
    {
      type: "button",
      className: classNames(
        styles.trigger,
        hideWhenDocked && styles.hideWhenDocked,
        className,
      ),
      "data-dock-at": dockAt,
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
