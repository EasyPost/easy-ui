import React, {
  ComponentPropsWithoutRef,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { classNames } from "../utilities/css";
import { useInert } from "../utilities/useInert";
import { useAppShellInternal } from "./context";

import styles from "./AppShell.module.scss";

type RegionProps = ComponentPropsWithoutRef<"div"> & { children?: ReactNode };

export type AppShellTopBarProps = {
  /**
   * The bar's regions: `<AppShell.TopBarStart />`,
   * `<AppShell.TopBarCenter />` and `<AppShell.TopBarEnd />`.
   */
  children: ReactNode;
  /** A class name for the bar's element. */
  className?: string;
};

/**
 * The bar across the top of the page, as a `header` landmark. It sticks to
 * the top of the window while the page scrolls under it.
 */
export function AppShellTopBar({ children, className }: AppShellTopBarProps) {
  const { setTopBar, isPageInert } = useAppShellInternal();
  const ref = useRef<HTMLElement | null>(null);
  // Anchors stop clear of the bar. The stylesheet can't read a height set on
  // the shell from the document's root, so the bar's own goes there.
  useEffect(() => {
    const bar = ref.current;
    if (!bar || typeof ResizeObserver === "undefined") {
      return;
    }
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.scrollPaddingTop = `${bar.getBoundingClientRect().height}px`;
    });
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty("scroll-padding-top");
    };
  }, []);
  const refCallback = useCallback(
    (element: HTMLElement | null) => {
      ref.current = element;
      setTopBar(element);
    },
    [setTopBar],
  );
  useInert(ref, isPageInert);
  return (
    <header ref={refCallback} className={classNames(styles.topBar, className)}>
      {children}
    </header>
  );
}

/**
 * The start of the top bar, for a menu trigger, a logo, or a product
 * selector. After them is `useAppShellTopBar()`'s `titleSlot`, for content
 * portaled up from the page.
 */
export function AppShellTopBarStart({
  className,
  children,
  ...props
}: RegionProps) {
  const { setTitleSlot } = useAppShellInternal();
  return (
    <div {...props} className={classNames(styles.start, className)}>
      {children}
      <div ref={setTitleSlot} className={styles.handoffTitle} />
    </div>
  );
}

/** The middle of the top bar, as for search. */
export function AppShellTopBarCenter({ className, ...props }: RegionProps) {
  return <div {...props} className={classNames(styles.center, className)} />;
}

/**
 * The end of the top bar, for the app's buttons and menus. Before them is
 * `useAppShellTopBar()`'s `actionsSlot`, for content portaled up from the
 * page.
 */
export function AppShellTopBarEnd({
  className,
  children,
  ...props
}: RegionProps) {
  const { setActionsSlot } = useAppShellInternal();
  return (
    <div {...props} className={classNames(styles.end, className)}>
      <div ref={setActionsSlot} className={styles.handoffActions} />
      {children}
    </div>
  );
}

export type AppShellMainProps = ComponentPropsWithoutRef<"main"> & {
  /** The page. Anything goes, such as a table of contents beside it. */
  children: ReactNode;
};

/**
 * The page, as the `main` landmark. The skip link goes here.
 */
export function AppShellMain({ className, id, ...props }: AppShellMainProps) {
  const { mainId, setOwnMainId, isPageInert } = useAppShellInternal();
  const ref = useRef<HTMLElement>(null);
  useInert(ref, isPageInert);
  // An id of the app's own stays, and the skip link follows it
  useEffect(() => {
    if (!id) {
      return;
    }
    setOwnMainId(id);
    return () => setOwnMainId(null);
  }, [id, setOwnMainId]);
  return (
    <main
      {...props}
      ref={ref}
      id={id ?? mainId}
      tabIndex={-1}
      className={classNames(styles.main, className)}
    />
  );
}

export type AppShellBackdropProps = {
  /** Art to show behind the page, such as images in its corners. */
  children: ReactNode;
  /** A class name for the backdrop's element. */
  className?: string;
};

/**
 * Art behind the page, fixed to the window. It's decorative, so it's hidden
 * from assistive technology and lets the pointer through.
 */
export function AppShellBackdrop({
  children,
  className,
}: AppShellBackdropProps) {
  return (
    <div aria-hidden="true" className={classNames(styles.backdrop, className)}>
      {children}
    </div>
  );
}
