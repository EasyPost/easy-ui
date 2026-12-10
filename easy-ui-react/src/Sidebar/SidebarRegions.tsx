import React, { ComponentPropsWithoutRef, ReactNode, useId } from "react";
import { classNames } from "../utilities/css";

import styles from "./Sidebar.module.scss";

type RegionProps = ComponentPropsWithoutRef<"div"> & {
  children?: ReactNode;
};

/**
 * The top of the sidebar, pinned above its scrolling content. For a logo, a
 * workspace switcher, or a `<Sidebar.Trigger />`.
 */
export function SidebarHeader({ className, ...props }: RegionProps) {
  return <div {...props} className={classNames(styles.header, className)} />;
}

/**
 * The sidebar's middle, which scrolls when it's taller than the room it has.
 * For its sections, and anything else between them.
 */
export function SidebarContent({ className, ...props }: RegionProps) {
  return <div {...props} className={classNames(styles.content, className)} />;
}

/**
 * The bottom of the sidebar, pinned below its scrolling content. For a toggle,
 * an account, or a section that stays in reach.
 */
export function SidebarFooter({ className, ...props }: RegionProps) {
  return <div {...props} className={classNames(styles.footer, className)} />;
}

export type SidebarSectionProps = {
  /**
   * The section's title, shown above its items. Hidden on the rail, where it
   * still names the section's group.
   */
  title?: ReactNode;
  /**
   * The section's items: `<Sidebar.Item />`s, `<Sidebar.Group />`s, and
   * `<Sidebar.ListItem />`s for anything else.
   */
  children: ReactNode;
  /** A class name for the section's element. */
  className?: string;
};

/**
 * A list of items, with an optional title.
 */
export function SidebarSection(props: SidebarSectionProps) {
  const { title, children, className } = props;
  const titleId = useId();
  return (
    <div
      role="group"
      aria-labelledby={title ? titleId : undefined}
      className={classNames(styles.section, className)}
    >
      {title && (
        <div id={titleId} className={styles.sectionTitle}>
          {title}
        </div>
      )}
      <ul className={styles.list}>{children}</ul>
    </div>
  );
}

/**
 * An entry in a section's or group's list for content of the app's own, such
 * as a custom item.
 */
export function SidebarListItem({
  className,
  ...props
}: ComponentPropsWithoutRef<"li">) {
  return <li {...props} className={classNames(styles.listItem, className)} />;
}
