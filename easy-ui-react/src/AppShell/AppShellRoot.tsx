import React, { ReactNode, useId, useMemo, useState } from "react";
import { useOptionalSidebar } from "../Sidebar/SidebarProvider";
import { classNames } from "../utilities/css";
import { AppShellContext } from "./context";

import styles from "./AppShell.module.scss";

export type AppShellProps = {
  /**
   * The shell's regions: `<AppShell.Sidebar />`, `<AppShell.TopBar />` and
   * `<AppShell.Main />`. Each is optional.
   */
  children: ReactNode;
  /**
   * The skip link's label. The link is the first thing on the page to tab
   * to, and goes past the sidebar and top bar to the page.
   * @default "Skip to content"
   */
  skipLinkLabel?: string;
  /** A class name for the shell's element, as for setting its tokens. */
  className?: string;
};

/**
 * The layout around an app's page: a sidebar slot, a top bar, and the page.
 *
 * @remarks
 * The shell owns the frame and its behaviour: its regions and their sizes,
 * where the sidebar goes in each of its states, focus, and landmarks. What
 * goes in the regions is the app's.
 *
 * Inside a `<Sidebar.Provider />`, it reads the sidebar's state to place its
 * sidebar slot: beside the page, narrowed to the rail, or over the page.
 */
export function AppShellRoot(props: AppShellProps) {
  const { children, skipLinkLabel = "Skip to content", className } = props;
  const mainId = useId();
  const sidebar = useOptionalSidebar();
  const [topBar, setTopBar] = useState<HTMLElement | null>(null);
  const [titleSlot, setTitleSlot] = useState<HTMLElement | null>(null);
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);
  const [isPageHeaderUnderTopBar, setIsPageHeaderUnderTopBar] = useState(false);
  const isPageInert = Boolean(
    sidebar && sidebar.state === "overlay" && sidebar.isOverlayOpen,
  );

  const context = useMemo(
    () => ({
      mainId,
      isPageHeaderUnderTopBar,
      setPageHeaderUnderTopBar: setIsPageHeaderUnderTopBar,
      topBar,
      setTopBar,
      titleSlot,
      setTitleSlot,
      actionsSlot,
      setActionsSlot,
      isPageInert,
    }),
    [
      mainId,
      isPageHeaderUnderTopBar,
      topBar,
      titleSlot,
      actionsSlot,
      isPageInert,
    ],
  );

  return (
    <AppShellContext.Provider value={context}>
      <div className={classNames(styles.AppShell, className)}>
        <a className={styles.skipLink} href={`#${mainId}`}>
          {skipLinkLabel}
        </a>
        {children}
      </div>
    </AppShellContext.Provider>
  );
}
