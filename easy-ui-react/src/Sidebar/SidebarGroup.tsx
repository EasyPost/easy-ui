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
import { Icon } from "../Icon";
import { Tooltip } from "../Tooltip";
import { IconSymbol } from "../types";
import { classNames } from "../utilities/css";
import { RenderProp, renderElement } from "../utilities/renderElement";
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
  /** The group's label, on the row that opens and closes it. */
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
  /** Something after the label, such as a `<Badge />`. */
  badge?: ReactNode;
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
   * Renders the group's row through an element of the app's own. The row's
   * props are merged onto it.
   */
  render?: RenderProp;
  /** A class name for the group's row. */
  className?: string;
};

/**
 * A group of items that folds open and shut. Groups nest to any depth.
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
    isExpanded: isExpandedProp,
    defaultExpanded = false,
    onExpandedChange,
    tooltip,
    id,
    render,
    className,
  } = props;
  const { state, setRail } = useSidebar();
  const { depth } = useSidebarGroup();
  const listItemRef = useRegisterItem(id);
  const listId = useId();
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
  useReportCurrent(containsCurrent);

  // Opens as it comes to hold the current item, and is free to shut after
  const heldCurrentRef = useRef(false);
  useEffect(() => {
    if (containsCurrent && !heldCurrentRef.current) {
      setExpanded(true);
    }
    heldCurrentRef.current = containsCurrent;
  }, [containsCurrent, setExpanded]);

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
  const rowProps = {
    type: "button",
    className: classNames(
      styles.item,
      depth > 0 && styles.nested,
      containsCurrent && (!isExpanded || isRail) && styles.containsCurrent,
      className,
    ),
    "aria-expanded": isExpanded && !isRail,
    "aria-controls": listId,
    onClick: () => {
      if (isRail) {
        setRail(false);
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
        <span
          className={styles.chevron}
          data-expanded={isExpanded}
          aria-hidden="true"
        >
          <Icon symbol={ChevronRightIcon} size="sm" />
        </span>
      </>
    ),
  };

  return (
    <li
      ref={listItemRef}
      className={styles.listItem}
      style={{ "--ezui-sidebar-depth": depth } as CSSProperties}
    >
      <Tooltip
        content={tooltip ?? label}
        placement="right"
        isDisabled={!isRail || depth > 0}
      >
        {renderElement("button", rowProps, render)}
      </Tooltip>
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
              // top-level group's mark, or from under a nested group's label
              data-guide={
                depth > 0 ? "nested" : icon || image ? "mark" : undefined
              }
              style={
                depth > 0
                  ? ({ "--ezui-sidebar-group-depth": depth } as CSSProperties)
                  : !icon && !image
                    ? // A top-level group without a mark has no label to line
                      // up under, so its items step in as deeper levels do
                      ({
                        "--ezui-sidebar-label-start": "var(--ezui-space-2)",
                      } as CSSProperties)
                    : undefined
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
