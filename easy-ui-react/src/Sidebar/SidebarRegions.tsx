import { EventListeners, OverlayScrollbars } from "overlayscrollbars";
import React, {
  ComponentPropsWithoutRef,
  ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";
import { Icon } from "../Icon";
import { classNames } from "../utilities/css";
import type { IconSymbol } from "../types";
import { useScrollbar } from "../utilities/useScrollbar";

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
 * Marks which ends of the content have more scrolled out past them, so each
 * end fades only while there's something under it
 */
function markScrolledEdges(instance: OverlayScrollbars) {
  const { host, viewport } = instance.elements();
  const { scrollTop, scrollHeight, clientHeight } = viewport;
  const underTop = String(scrollTop > 0);
  const underBottom = String(scrollTop + clientHeight < scrollHeight - 1);
  // Only when they change: each write restyles the whole list, and this runs
  // on every scroll event
  if (host.dataset.underTop !== underTop) {
    host.dataset.underTop = underTop;
  }
  if (host.dataset.underBottom !== underBottom) {
    host.dataset.underBottom = underBottom;
  }
}

// How long after the last scroll event the content counts as still
// scrolling
const SCROLL_SETTLE_MS = 150;
const scrollTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

/**
 * Marks the content as scrolling until it settles, so rows passing under the
 * pointer fill at once rather than easing: eased, every row crossed would
 * animate at the same time, and the scroll stutters. Written only as it
 * starts and stops.
 */
function markScrolling(instance: OverlayScrollbars) {
  const { host } = instance.elements();
  if (host.dataset.scrolling !== "true") {
    host.dataset.scrolling = "true";
  }
  clearTimeout(scrollTimers.get(host));
  scrollTimers.set(
    host,
    setTimeout(() => {
      delete host.dataset.scrolling;
    }, SCROLL_SETTLE_MS),
  );
}

const SCROLL_EVENTS: EventListeners = {
  initialized: markScrolledEdges,
  updated: markScrolledEdges,
  scroll: (instance) => {
    markScrolledEdges(instance);
    markScrolling(instance);
  },
};

/**
 * The sidebar's middle, which scrolls when it's taller than the room it has.
 * For its sections, and anything else between them. It scrolls with Easy
 * UI's scrollbar, shown while the pointer is over it, and its ends fade
 * while there's more to scroll to past them.
 */
export function SidebarContent({ className, children, ...props }: RegionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useScrollbar(ref, "ezui-os-theme-sidebar", SCROLL_EVENTS, "leave");
  // Groups opening and shutting change the list's height as they animate,
  // which the scrollbar doesn't hear about: without telling it, a list that
  // grows past the content's height wouldn't scroll. Its ends are checked too.
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(() => {
      const instance = ref.current && OverlayScrollbars(ref.current);
      if (instance) {
        instance.update(true);
        markScrolledEdges(instance);
      }
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);
  return (
    <div {...props} ref={ref} className={classNames(styles.content, className)}>
      <div ref={listRef} className={styles.contentList}>
        {children}
      </div>
    </div>
  );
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
   * A small icon before the title, close beside it as one heading. Hidden
   * with the title on the rail.
   */
  icon?: IconSymbol;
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
  const { title, icon, children, className } = props;
  const titleId = useId();
  return (
    <div
      role="group"
      aria-labelledby={title ? titleId : undefined}
      className={classNames(styles.section, className)}
    >
      {title && (
        <div id={titleId} className={styles.sectionTitle}>
          {icon && (
            <span className={styles.sectionIcon} aria-hidden="true">
              <Icon symbol={icon} size="2xs" />
            </span>
          )}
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
