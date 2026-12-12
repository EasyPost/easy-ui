import React, { ReactNode } from "react";
import { VisuallyHidden } from "react-aria";
import { classNames } from "../utilities/css";

import styles from "./Sidebar.module.scss";

export type SidebarBadgeProps = {
  /**
   * A count or a short word, such as `3` or `New`. Leave it out for a dot.
   */
  children?: ReactNode;
  /**
   * What the badge means, read in place of what it shows, such as
   * `"3 unread"`. A dot has nothing to read, so it needs one.
   */
  "aria-label"?: string;
  /**
   * How much the badge asks for attention: `neutral` for a plain count,
   * `primary` for news, and `alert` for something to act on.
   *
   * @default "neutral"
   */
  variant?: "neutral" | "primary" | "alert";
  /** A class name for the badge. */
  className?: string;
};

/**
 * A count, word, or dot at the end of an item's row, passed to its `badge`.
 * On the rail, where labels hide, it shows as a dot on the item's icon.
 *
 * @example
 * ```tsx
 * <Sidebar.Item href="/claims" icon={DescriptionIcon} badge={
 *   <Sidebar.Badge variant="alert" aria-label="Needs attention" />
 * }>
 *   Claims
 * </Sidebar.Item>
 * ```
 */
export function SidebarBadge(props: SidebarBadgeProps) {
  const {
    children,
    "aria-label": ariaLabel,
    variant = "neutral",
    className,
  } = props;
  const isDot = children === undefined || children === null;
  return (
    <span
      className={classNames(
        styles.badgeMark,
        isDot && styles.badgeDot,
        className,
      )}
      data-variant={variant}
    >
      {/* Kept apart from the label in the item's name: "Claims, 3" */}
      <VisuallyHidden>, </VisuallyHidden>
      {ariaLabel ? (
        <>
          {!isDot && <span aria-hidden="true">{children}</span>}
          <VisuallyHidden>{ariaLabel}</VisuallyHidden>
        </>
      ) : (
        children
      )}
    </span>
  );
}
