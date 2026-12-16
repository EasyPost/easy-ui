import React, {
  CSSProperties,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import ChevronRightIcon from "@easypost/easy-ui-icons/ChevronRight400";
import { mergeProps } from "react-aria";
import { RouterOptions } from "@react-types/shared";
import { useIsomorphicLayoutEffect } from "../utilities/react";
import { Icon } from "../Icon";
import { Tooltip } from "../Tooltip";
import { IconSymbol } from "../types";
import { classNames } from "../utilities/css";
import { RenderProp, renderElement } from "../utilities/renderElement";
import { useRouterLinkProps } from "../utilities/router";
import { useControllableState } from "../utilities/useControllableState";
import { useSidebar } from "./SidebarProvider";
import {
  SidebarGroupContext,
  SidebarItemMark,
  useRegisterItem,
  useReportCurrent,
  useSidebarGroup,
} from "./SidebarItem";

import styles from "./Sidebar.module.scss";

export type SidebarGroupProps = {
  /** The group's label, on its row. */
  label: ReactNode;
  /**
   * The group's items: `<Sidebar.Item />`s, nested `<Sidebar.Group />`s to
   * any depth, and `<Sidebar.ListItem />`s for anything else.
   */
  children: ReactNode;
  /** An icon before the label. Shown alone on the rail. */
  icon?: IconSymbol;
  /** An image before the label, such as a product's logo, in place of an icon. */
  image?: ReactNode;
  /** Something after the label, such as a `<Sidebar.Badge />`. */
  badge?: ReactNode;
  /**
   * A page of the group's own, such as an overview of the pages in it. With
   * one, the row is a link to it, which opens the group as it's followed
   * (unless `expandOnPress` is `false`), and its arrow is a button of its own
   * that opens and shuts the group. Without one, the whole row opens and
   * shuts it.
   */
  href?: string;
  /** Options for the client-side router supplied to `<Provider />`. */
  routerOptions?: RouterOptions;
  /**
   * Whether the group's own page, at `href`, is the current page. It's
   * marked with `aria-current="page"`, and the group opens to show what's
   * under it.
   */
  isCurrent?: boolean;
  /** Called when the group's link is followed. */
  onPress?: () => void;
  /**
   * Whether following the group's link opens the group. Set it to `false`
   * for a link that only goes to its page, leaving the arrow to open and shut
   * the group. Then the group doesn't open as its own page becomes current
   * either, though it still does for a page inside it.
   * @default true
   */
  expandOnPress?: boolean;
  /** Whether the group is open (controlled). */
  isExpanded?: boolean;
  /**
   * Whether the group starts open (uncontrolled). A group holding the current
   * item opens to show it either way.
   * @default false
   */
  defaultExpanded?: boolean;
  /** Called when the group opens or closes. */
  onExpandedChange?: (isExpanded: boolean) => void;
  /** The tooltip shown on the rail. Defaults to the label. */
  tooltip?: ReactNode;
  /** An id to scroll the group into view by, with `scrollToItem`. */
  id?: string;
  /**
   * Renders the group's row, or its link when it has an `href`, through an
   * element of the app's own, such as its router's link. The row's props are
   * merged onto it.
   */
  render?: RenderProp;
  /** A class name for the group's row. */
  className?: string;
};

/**
 * A group of items that folds open and shut. Groups nest to any depth. With
 * an `href`, the group is a page of its own too.
 *
 * While it's shut over the current item, its row is drawn as current, so the
 * sidebar still shows where the page is. On the rail its items fold away, and
 * its row widens the sidebar and opens it.
 */
export function SidebarGroup(props: SidebarGroupProps) {
  const {
    label,
    children,
    icon,
    image,
    badge,
    href,
    routerOptions,
    isCurrent = false,
    onPress,
    expandOnPress = true,
    isExpanded: isExpandedProp,
    defaultExpanded = false,
    onExpandedChange,
    tooltip,
    id,
    render,
    className,
  } = props;
  const { state, setCollapsed, setOverlayOpen } = useSidebar();
  const { depth } = useSidebarGroup();
  const listItemRef = useRegisterItem(id);
  const listId = useId();
  const labelId = useId();
  const [isExpanded, setExpanded] = useControllableState(
    isExpandedProp,
    defaultExpanded,
    onExpandedChange,
  );

  // Which parts inside are current, so the group can light up and open
  const [currentKeys, setCurrentKeys] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const reportCurrent = useCallback((key: string, isCurrent: boolean) => {
    setCurrentKeys((keys) => {
      if (keys.has(key) === isCurrent) {
        return keys;
      }
      const next = new Set(keys);
      if (isCurrent) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  }, []);
  const containsCurrent = currentKeys.size > 0;
  useReportCurrent(containsCurrent || isCurrent);

  // Opens as its own page or one in it becomes current, and is free to shut
  // after. Its own page opens it only if following its link would. It opens
  // before paint, so one that mounts around the current page shows open,
  // without its fold playing.
  const showsCurrent = containsCurrent || (isCurrent && expandOnPress);
  const heldCurrentRef = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (showsCurrent && !heldCurrentRef.current) {
      setExpanded(true);
    }
    heldCurrentRef.current = showsCurrent;
  }, [showsCurrent, setExpanded]);

  const isLink = Boolean(href);
  const routerLinkProps = useRouterLinkProps(
    { href, routerOptions },
    isLink && !render,
  );

  // Only folds animate once the group is on screen, not as it first opens
  const [isAnimated, setIsAnimated] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsAnimated(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const context = useMemo(
    () => ({ depth: depth + 1, reportCurrent }),
    [depth, reportCurrent],
  );

  const isRail = state === "rail";
  const rowClassName = classNames(
    styles.item,
    depth > 0 && styles.nested,
    isCurrent && styles.current,
    !isCurrent &&
      containsCurrent &&
      (!isExpanded || isRail) &&
      styles.containsCurrent,
    isLink && styles.linkRow,
    className,
  );
  const chevron = (
    <span
      className={styles.chevron}
      data-expanded={isExpanded}
      aria-hidden="true"
    >
      <Icon symbol={ChevronRightIcon} size="sm" />
    </span>
  );

  const linkProps = mergeProps(
    {
      className: rowClassName,
      href,
      "aria-current": isCurrent ? "page" : undefined,
      onClick: () => {
        onPress?.();
        if (expandOnPress) {
          setExpanded(true);
        }
        // A link opens a new page, which shouldn't arrive behind the overlay
        if (state === "overlay") {
          setOverlayOpen(false);
        }
      },
      children: (
        <>
          <SidebarItemMark icon={icon} image={image} />
          <span id={labelId} className={styles.label}>
            {label}
          </span>
          {badge && <span className={styles.badge}>{badge}</span>}
        </>
      ),
    },
    // Last, so the router's resolved href wins
    routerLinkProps,
  );

  const rowProps = {
    type: "button",
    className: rowClassName,
    "aria-expanded": isExpanded && !isRail,
    "aria-controls": listId,
    onClick: () => {
      if (isRail) {
        setCollapsed(false);
        setExpanded(true);
      } else {
        setExpanded(!isExpanded);
      }
    },
    children: (
      <>
        <SidebarItemMark icon={icon} image={image} />
        <span className={styles.label}>{label}</span>
        {badge && <span className={styles.badge}>{badge}</span>}
        {chevron}
      </>
    ),
  };

  const tooltipProps = {
    content: tooltip ?? label,
    placement: "right" as const,
    // On the rail it's the row's only name, so it shows at once
    isImmediate: true,
    isDisabled: !isRail || depth > 0,
  };

  return (
    <li
      ref={listItemRef}
      className={styles.listItem}
      style={{ "--ezui-sidebar-depth": depth } as CSSProperties}
    >
      {isLink ? (
        // The link and its arrow side by side, as two controls rather than
        // one inside the other
        <div className={styles.splitRow}>
          <Tooltip {...tooltipProps}>
            {renderElement("a", linkProps, render)}
          </Tooltip>
          <button
            type="button"
            className={classNames(styles.groupToggle, styles.hideOnRail)}
            aria-expanded={isExpanded}
            aria-controls={listId}
            aria-labelledby={labelId}
            onClick={() => setExpanded(!isExpanded)}
          >
            {chevron}
          </button>
        </div>
      ) : (
        <Tooltip {...tooltipProps}>
          {renderElement("button", rowProps, render)}
        </Tooltip>
      )}
      <div
        className={styles.fold}
        data-expanded={isExpanded}
        data-animated={isAnimated}
      >
        <div className={styles.foldClip}>
          <SidebarGroupContext.Provider value={context}>
            <ul
              id={listId}
              className={classNames(styles.list, styles.foldList)}
              // A line down beside the items ties them to their group: from a
              // top-level group's mark, or from just inside a label otherwise
              data-guide={depth === 0 && (icon || image) ? "mark" : "label"}
              style={
                depth === 0 && !icon && !image
                  ? // A top-level group without a mark has no label to line
                    // up under, so its items step in as deeper levels do
                    ({
                      "--ezui-sidebar-group-depth": 0,
                      "--ezui-sidebar-label-start": "var(--_sidebar-indent)",
                    } as CSSProperties)
                  : ({ "--ezui-sidebar-group-depth": depth } as CSSProperties)
              }
            >
              {children}
            </ul>
          </SidebarGroupContext.Provider>
        </div>
      </div>
    </li>
  );
}
