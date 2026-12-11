import React, { ReactNode } from "react";
import { RouterOptions } from "@react-types/shared";
import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
import { mergeProps } from "react-aria";
import { Icon } from "../Icon";
import { IconSymbol } from "../types";
import { classNames } from "../utilities/css";
import { RenderProp, renderElement } from "../utilities/renderElement";
import { useRouterLinkProps } from "../utilities/router";

import styles from "./AppShell.module.scss";

export type AppShellBackButtonProps = {
  /**
   * The button's name, for what pressing it does.
   * @default "Back"
   */
  "aria-label"?: string;
  /** Where the button goes. Without one, it's a button. */
  href?: string;
  /** Options for the client-side router supplied to `<Provider />`. */
  routerOptions?: RouterOptions;
  /** Called when the button is pressed. */
  onPress?: () => void;
  /**
   * The button's icon, such as `Close` for a flow that closes rather than
   * going back.
   * @default ArrowBack
   */
  icon?: IconSymbol;
  /**
   * Renders the button through an element of the app's own, such as its
   * router's link. The button's props are merged onto it.
   */
  render?: RenderProp;
  /** A class name for the button's element. */
  className?: string;
};

/**
 * A focused flow's way out, for the start of the top bar: back to where the
 * flow began, or closing it.
 */
export function AppShellBackButton(props: AppShellBackButtonProps) {
  const {
    "aria-label": ariaLabel = "Back",
    href,
    routerOptions,
    onPress,
    icon = ArrowBackIcon,
    render,
    className,
  } = props;
  const routerLinkProps = useRouterLinkProps(
    { href, routerOptions },
    Boolean(href) && !render,
  );
  return renderElement(
    href ? "a" : "button",
    mergeProps(
      {
        className: classNames(styles.backButton, className),
        type: href ? undefined : "button",
        href,
        "aria-label": ariaLabel,
        onClick: onPress,
        // As a small IconButton's, as the top bar's others are
        children: <Icon symbol={icon} size="xs" />,
      },
      href ? routerLinkProps : {},
    ),
    render,
  );
}

export type AppShellFocusedLayoutProps = {
  /**
   * The flow's content, such as a wizard's steps, and an optional
   * `<AppShell.SidePanel />`.
   */
  children: ReactNode;
  /** A class name for the layout's element. */
  className?: string;
};

/**
 * A focused flow's page, such as checkout or setup: its content and an
 * optional side panel, side by side from `md` and stacked below it.
 *
 * Use it in an `<AppShell />` without a sidebar, with an
 * `<AppShell.BackButton />` in the top bar.
 */
export function AppShellFocusedLayout({
  children,
  className,
}: AppShellFocusedLayoutProps) {
  return (
    <div className={classNames(styles.focusedLayout, className)}>
      {children}
    </div>
  );
}

/** The main content of an `<AppShell.FocusedLayout />`. */
export function AppShellFocusedContent({
  children,
  className,
}: AppShellFocusedLayoutProps) {
  return (
    <div className={classNames(styles.focusedContent, className)}>
      {children}
    </div>
  );
}

export type AppShellSidePanelProps = {
  /** The panel's content, such as an order's summary. */
  children: ReactNode;
  /**
   * Which side of the content the panel sits on, from `md`. Below it, the
   * panel sits above the content.
   * @default "end"
   */
  position?: "start" | "end";
  /** The panel's name, as a `complementary` landmark. */
  "aria-label"?: string;
  /** A class name for the panel's element. */
  className?: string;
};

/**
 * A panel beside a focused flow's content. It sticks under the top bar as the
 * page scrolls. Set its width with `--ezui-c-app-shell-side-panel-width`.
 */
export function AppShellSidePanel(props: AppShellSidePanelProps) {
  const {
    children,
    position = "end",
    "aria-label": ariaLabel,
    className,
  } = props;
  return (
    <aside
      aria-label={ariaLabel}
      className={classNames(styles.sidePanel, className)}
      data-position={position}
    >
      {children}
    </aside>
  );
}
