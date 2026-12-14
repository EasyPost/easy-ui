import React, {
  CSSProperties,
  ReactNode,
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { VisuallyHidden } from "react-aria";
import { createPortal } from "react-dom";
import { ButtonSize } from "../../Button";
import { Text } from "../../Text";
import { DOCK_BREAKPOINTS } from "../../Sidebar/SidebarProvider";
import { useMediaQuery } from "../../utilities/useMediaQuery";
import { useAppShellTopBar, useIsUnderTopBar } from "../index";

import styles from "./Page.module.scss";

/*
 * An example page layout for apps in `AppShell`, for stories only. It isn't
 * part of Easy UI: it's a starting point for an app's own, showing how a page
 * meets the shell.
 *
 * There are two kinds of page:
 *
 * - A standard page scrolls with the window. Its header's title and primary
 *   action move up into the top bar as it scrolls under it. One bar of the
 *   page's own, such as its tabs or a table's toolbar, can stick under the
 *   top bar, and one footer, such as Save, can stick to the bottom of the
 *   window, within the page.
 * - A workspace fills the window below the top bar and doesn't scroll as a
 *   document. Its content scrolls on its own, beside an optional panel
 *   docked at its end.
 *
 * Either is full width, or narrow, for forms.
 */

type PageContextValue = {
  variant: "standard" | "workspace";
  /** Reports the sticky bar's height, so what sticks under it can stick lower */
  setStickyBarHeight: (height: number) => void;
};

const PageContext = createContext<PageContextValue>({
  variant: "standard",
  setStickyBarHeight: () => {},
});

export type PageProps = {
  /**
   * A standard page scrolls with the window. A workspace fills the window
   * below the top bar, and its content scrolls on its own.
   * @default "standard"
   */
  variant?: "standard" | "workspace";
  /**
   * Full width, for tables and overviews, or narrow, for forms.
   * @default "full"
   */
  width?: "full" | "narrow";
  /**
   * What the page sits on: the shell's page background, art and all, or
   * white, as for a page that's mostly another app's, such as a dashboard.
   * @default "page"
   */
  surface?: "page" | "white";
  /** A workspace's panel, docked at its end, such as a chat. */
  panel?: ReactNode;
  children: ReactNode;
};

/**
 * A page in the shell. What sticks to the top of the page, such as a data
 * grid's column headers, sticks beneath `var(--page-sticky-top)`: the top
 * bar, and the page's sticky bar if it has one.
 */
export function Page(props: PageProps) {
  const {
    variant = "standard",
    width = "full",
    surface = "page",
    panel,
    children,
  } = props;
  const [stickyBarHeight, setStickyBarHeight] = useState(0);
  const style = {
    "--page-sticky-top": `calc(var(--ezui-app-shell-top-bar-height) + ${stickyBarHeight}px)`,
  } as CSSProperties;
  return (
    <PageContext.Provider value={{ variant, setStickyBarHeight }}>
      <div
        className={styles.Page}
        data-variant={variant}
        data-width={width}
        data-surface={surface}
        style={style}
      >
        {variant === "workspace" ? (
          <>
            <div className={styles.workspaceMain}>{children}</div>
            {panel}
          </>
        ) : (
          children
        )}
      </div>
    </PageContext.Provider>
  );
}

export type PageHeaderProps = {
  /** The page's title, its `h1`. */
  title: string;
  /**
   * Shown in place of the title's text, such as a product's logo. Hide it
   * from assistive tech: the title stays the heading's name.
   */
  logo?: ReactNode;
  /** Where the page sits, above its title, as links back up. */
  breadcrumbs?: { label: string; href: string }[];
  /** Beside the title, such as a record's status. */
  meta?: ReactNode;
  /** Under the title. */
  description?: ReactNode;
  /**
   * The page's buttons, at the size they're given: full size in the page,
   * small once they've moved up into the top bar.
   */
  actions?: (size: ButtonSize) => ReactNode;
};

/**
 * The page's header. On a standard page, once its title scrolls under the
 * top bar, the title and actions move up into the bar's slots. Its own
 * actions go inert meanwhile, so each is found, tabbed to, and read once.
 * Breadcrumbs and description stay in the page.
 *
 * A workspace doesn't scroll, so its title and actions are in the bar from
 * the start, the title as the page's `h1`, and the page below is left to
 * its content.
 */
function PageHeader(props: PageHeaderProps) {
  const { title, logo, breadcrumbs, meta, description, actions } = props;
  const { variant } = useContext(PageContext);
  const isWorkspace = variant === "workspace";
  const titleRef = useRef<HTMLDivElement>(null);
  const isUnder = useIsUnderTopBar(titleRef);
  const { titleSlot, actionsSlot } = useAppShellTopBar();
  // On small screens the bar has room for the title alone, so the buttons
  // stay in the page and scroll away with it
  const hasRoomForActions = useMediaQuery(
    `(min-width: ${DOCK_BREAKPOINTS.md})`,
  );
  const isTitleInBar = isWorkspace ? Boolean(titleSlot) : isUnder;
  const hasActionsInBar =
    isTitleInBar && hasRoomForActions && Boolean(actions && actionsSlot);
  // A workspace's title is only ever in one place, so it's never inert
  const isTitleInPage = !(isWorkspace && isTitleInBar);
  const hasActionsInPage =
    Boolean(actions) && !(isWorkspace && hasActionsInBar);

  const barParts = (
    <>
      {isTitleInBar &&
        titleSlot &&
        createPortal(
          <span className={styles.barTitle}>
            {/* On a standard page it's not a heading: the page's `h1` is
                still the one in the page */}
            {logo ? (
              <LogoTitle as={isWorkspace ? "h1" : "span"} title={title}>
                {logo}
              </LogoTitle>
            ) : (
              <Text
                as={isWorkspace ? "h1" : "span"}
                variant="heading5"
                truncate
              >
                {title}
              </Text>
            )}
            {meta}
          </span>,
          titleSlot,
        )}
      {hasActionsInBar && actions && createPortal(actions("sm"), actionsSlot!)}
    </>
  );

  if (!isTitleInPage && !breadcrumbs && !description && !hasActionsInPage) {
    return barParts;
  }

  return (
    <header className={styles.header}>
      <div className={styles.measure}>
        {breadcrumbs && (
          <nav aria-label="Breadcrumbs" className={styles.breadcrumbs}>
            <ol>
              {breadcrumbs.map(({ label, href }) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            {isTitleInPage && (
              <div ref={titleRef} className={styles.titleRow}>
                {logo ? (
                  <LogoTitle as="h1" title={title} isLarge>
                    {logo}
                  </LogoTitle>
                ) : (
                  <Text as="h1" variant="heading4" weight="semibold">
                    {title}
                  </Text>
                )}
                {meta}
              </div>
            )}
            {description && (
              <Text as="p" color="neutral.600">
                {description}
              </Text>
            )}
          </div>
          {actions && hasActionsInPage && (
            <div className={styles.headerActions} inert={hasActionsInBar}>
              {actions("md")}
            </div>
          )}
        </div>
      </div>
      {barParts}
    </header>
  );
}

/** A title shown as a logo, named by its text */
function LogoTitle(props: {
  as: "h1" | "span";
  title: string;
  isLarge?: boolean;
  children: ReactNode;
}) {
  const { as: Component, title, isLarge = false, children } = props;
  return (
    <Component className={styles.logoTitle} data-large={isLarge}>
      {children}
      <VisuallyHidden>{title}</VisuallyHidden>
    </Component>
  );
}

/**
 * A bar of the page's own that sticks under the top bar, such as its tabs or
 * a table's toolbar. One per page. A line shows under it while it's stuck.
 */
function PageStickyBar(props: {
  /**
   * For tabs: they sit on the bar's bottom edge, and their line is its line.
   */
  isFlush?: boolean;
  children: ReactNode;
}) {
  const { isFlush = false, children } = props;
  const { setStickyBarHeight } = useContext(PageContext);
  const barRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isStuck = useIsUnderTopBar(sentinelRef);

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(() =>
      setStickyBarHeight(bar.getBoundingClientRect().height),
    );
    observer.observe(bar);
    return () => {
      observer.disconnect();
      setStickyBarHeight(0);
    };
  }, [setStickyBarHeight]);

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" />
      <div
        ref={barRef}
        className={styles.stickyBar}
        data-stuck={isStuck}
        data-flush={isFlush}
      >
        <div className={styles.measure}>{children}</div>
      </div>
    </>
  );
}

/**
 * The page's content, in the shell's gutter. In a workspace, `fill` gives
 * it all to one child, edge to edge and without a scroll of its own, for a
 * frame or a canvas that scrolls itself.
 */
function PageContent(props: { fill?: boolean; children: ReactNode }) {
  const { fill = false, children } = props;
  return (
    <div className={styles.content} data-fill={fill}>
      <div className={styles.measure}>{children}</div>
    </div>
  );
}

/**
 * A footer that sticks to the bottom of the window, within the page, so it
 * lines up with the page beside the sidebar on its own. For Save, Back and
 * Next, or unsaved changes.
 */
function PageFooter({ children }: { children: ReactNode }) {
  return (
    <div className={styles.footer}>
      <div className={`${styles.measure} ${styles.footerRow}`}>{children}</div>
    </div>
  );
}

/**
 * A workspace's panel, docked at its end and reaching the window's edge.
 * Pass it to `<Page panel />`.
 */
function PagePanel(props: {
  "aria-label": string;
  isOpen?: boolean;
  children: ReactNode;
}) {
  const { "aria-label": ariaLabel, isOpen = true, children } = props;
  if (!isOpen) {
    return null;
  }
  return (
    <aside aria-label={ariaLabel} className={styles.panel}>
      {children}
    </aside>
  );
}

Page.Header = PageHeader;
Page.StickyBar = PageStickyBar;
Page.Content = PageContent;
Page.Footer = PageFooter;
Page.Panel = PagePanel;
