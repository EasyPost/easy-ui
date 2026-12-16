import React, {
  CSSProperties,
  MouseEvent,
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
} from "react";
import { mergeProps } from "react-aria";
import { RouterOptions } from "@react-types/shared";
import { useIsomorphicLayoutEffect } from "../utilities/react";
import { Icon } from "../Icon";
import { Tooltip } from "../Tooltip";
import { IconSymbol } from "../types";
import { classNames } from "../utilities/css";
import { RenderProp, renderElement } from "../utilities/renderElement";
import { useRouterLinkProps } from "../utilities/router";
import { useSidebar } from "./SidebarProvider";

import styles from "./Sidebar.module.scss";

type GroupContextValue = {
  /** How many groups deep the part is. */
  depth: number;
  /** Tells the group, and the groups above it, whether a part in it is current. */
  reportCurrent: (key: string, isCurrent: boolean) => void;
};

export const SidebarGroupContext = createContext<GroupContextValue>({
  depth: 0,
  reportCurrent: () => {},
});

/**
 * Where a part sits among a sidebar's groups: how deep, and a way to tell its
 * groups it's current. For custom items, so they indent and light their
 * groups as the built-in ones do.
 */
export function useSidebarGroup() {
  return useContext(SidebarGroupContext);
}

/** Tells the groups above a part whether it's current. */
export function useReportCurrent(isCurrent: boolean) {
  const reportId = useId();
  const { reportCurrent } = useSidebarGroup();
  // Before paint, so a group that mounts around the current page, as when a
  // nav swaps for another, shows open from its first frame
  useIsomorphicLayoutEffect(() => {
    reportCurrent(reportId, isCurrent);
    return () => reportCurrent(reportId, false);
  }, [reportId, isCurrent, reportCurrent]);
}

/** Registers a part's element under its id, for `scrollToItem`. */
export function useRegisterItem(id: string | undefined) {
  const { registerItem } = useSidebar();
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!id || !ref.current) {
      return;
    }
    return registerItem(id, ref.current);
  }, [id, registerItem]);
  return ref;
}

/** The mark at the start of a row: an image, or an icon. */
export function SidebarItemMark({
  icon,
  image,
}: {
  icon?: IconSymbol;
  image?: ReactNode;
}) {
  if (!icon && !image) {
    return null;
  }
  return (
    <span className={styles.mark} aria-hidden="true">
      {image ?? (icon && <Icon symbol={icon} />)}
    </span>
  );
}

export type SidebarItemProps = {
  /** The item's label. */
  children: ReactNode;
  /** Where the item goes. Without one, the item is a button. */
  href?: string;
  /** The link's target, such as `_blank`. */
  target?: string;
  /** The link's relationship to the page, such as `noopener`. */
  rel?: string;
  /** Options for the client-side router supplied to `<Provider />`. */
  routerOptions?: RouterOptions;
  /** Called when the item is pressed. */
  onPress?: () => void;
  /** An icon before the label. Shown alone on the rail. */
  icon?: IconSymbol;
  /**
   * An image before the label, such as a product's logo, in place of an icon.
   * Make it decorative (`alt=""`): the label names the item.
   */
  image?: ReactNode;
  /**
   * Whether the item is the current page. It's marked with
   * `aria-current="page"`, and its groups are opened to show it.
   */
  isCurrent?: boolean;
  /** Something after the label, such as a `<Badge />` or a count. */
  badge?: ReactNode;
  /**
   * The tooltip shown on the rail, where only the item's mark shows.
   * Defaults to the label.
   */
  tooltip?: ReactNode;
  /** An id to scroll the item into view by, with `scrollToItem`. */
  id?: string;
  /**
   * Renders the item through an element of the app's own, such as its
   * router's link. The item's props are merged onto it.
   */
  render?: RenderProp;
  /** A class name for the item's element. */
  className?: string;
};

/**
 * An item in a sidebar: a link, or a button without an `href`.
 */
export function SidebarItem(props: SidebarItemProps) {
  const {
    children,
    href,
    target,
    rel,
    routerOptions,
    onPress,
    icon,
    image,
    isCurrent = false,
    badge,
    tooltip,
    id,
    render,
    className,
  } = props;
  const { state, setOverlayOpen } = useSidebar();
  const { depth } = useSidebarGroup();
  const listItemRef = useRegisterItem(id);
  useReportCurrent(isCurrent);

  const isNativeLink = Boolean(href) && !render;
  const routerLinkProps = useRouterLinkProps(
    { href, routerOptions },
    isNativeLink,
  );

  const elementProps = mergeProps(
    {
      className: classNames(
        styles.item,
        depth > 0 && styles.nested,
        isCurrent && styles.current,
        className,
      ),
      href,
      target,
      rel,
      // Only the built-in button needs it: an element of the app's own, as
      // a router's link, keeps its own
      type: href || render ? undefined : "button",
      "aria-current": isCurrent ? "page" : undefined,
      onClick: (event: MouseEvent<HTMLElement>) => {
        onPress?.();
        // A link opens a new page, which shouldn't arrive behind the overlay.
        // A router's link has its href on its own element, not the item.
        const isLink =
          Boolean(href) || event.currentTarget.closest("a[href]") !== null;
        if (isLink && state === "overlay") {
          setOverlayOpen(false);
        }
      },
      children: (
        <>
          <SidebarItemMark icon={icon} image={image} />
          <span className={styles.label}>{children}</span>
          {badge && <span className={styles.badge}>{badge}</span>}
        </>
      ),
    },
    // Last, so the router's resolved href wins
    href ? routerLinkProps : {},
  );

  return (
    <li
      ref={listItemRef}
      className={styles.listItem}
      style={{ "--ezui-sidebar-depth": depth } as CSSProperties}
    >
      <Tooltip
        content={tooltip ?? children}
        placement="right"
        // On the rail it's the row's only name, so it shows at once
        isImmediate
        isDisabled={state !== "rail" || depth > 0}
      >
        {renderElement(href ? "a" : "button", elementProps, render)}
      </Tooltip>
    </li>
  );
}
