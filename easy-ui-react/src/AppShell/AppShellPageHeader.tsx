import React, { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Text } from "../Text";
import { classNames } from "../utilities/css";
import { useInert } from "../utilities/useInert";
import { useAppShellInternal } from "./context";

import styles from "./AppShell.module.scss";

export type AppShellPageHeaderProps = {
  /** The page's title, as its `h1`. */
  title: ReactNode;
  /** The page's actions, beside the title. */
  actions?: ReactNode;
  /** More under the title, such as a description. It stays in the page. */
  children?: ReactNode;
  /**
   * What the top bar shows once the title has scrolled under it. Defaults to
   * the title; `false` keeps it out of the bar.
   */
  topBarTitle?: ReactNode | false;
  /**
   * What the top bar shows once the title has scrolled under it, such as
   * smaller versions of the actions. Defaults to the actions; `false` keeps
   * them out of the bar.
   */
  topBarActions?: ReactNode | false;
  /** A class name for the header's element. */
  className?: string;
};

/**
 * A page's header, whose title and actions move up into the top bar once it
 * has scrolled under it.
 *
 * While they're in the top bar, the header's own actions are inert, so each
 * action is found once.
 */
export function AppShellPageHeader(props: AppShellPageHeaderProps) {
  const {
    title,
    actions,
    children,
    topBarTitle = title,
    topBarActions = actions,
    className,
  } = props;
  const { topBar, titleSlot, actionsSlot, setPageHeaderUnderTopBar } =
    useAppShellInternal();
  const titleRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [isUnder, setIsUnder] = useState(false);

  useEffect(() => {
    const element = titleRef.current;
    if (!element || !topBar || typeof IntersectionObserver === "undefined") {
      return;
    }
    const topBarHeight = topBar.getBoundingClientRect().height;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Out of view above the bar's bottom edge, not below the window
        setIsUnder(
          !entry.isIntersecting &&
            entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) + 1,
        );
      },
      { rootMargin: `-${Math.round(topBarHeight)}px 0px 0px 0px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [topBar]);

  useEffect(() => {
    setPageHeaderUnderTopBar(isUnder);
  }, [isUnder, setPageHeaderUnderTopBar]);
  useEffect(
    () => () => setPageHeaderUnderTopBar(false),
    [setPageHeaderUnderTopBar],
  );

  const hasActionsInBar =
    isUnder && topBarActions !== false && Boolean(actionsSlot);
  useInert(actionsRef, hasActionsInBar);

  return (
    <div className={classNames(styles.pageHeader, className)}>
      <div ref={titleRef} className={styles.pageHeaderText}>
        <Text as="h1" variant="heading3">
          {title}
        </Text>
        {children}
      </div>
      {actions && (
        <div
          ref={actionsRef}
          className={styles.pageHeaderActions}
          aria-hidden={hasActionsInBar || undefined}
        >
          {actions}
        </div>
      )}
      {isUnder &&
        topBarTitle !== false &&
        titleSlot &&
        createPortal(
          <span className={styles.handoffTitleText}>{topBarTitle}</span>,
          titleSlot,
        )}
      {hasActionsInBar &&
        actionsSlot &&
        createPortal(
          <span className={styles.handoffItem}>{topBarActions}</span>,
          actionsSlot,
        )}
    </div>
  );
}
