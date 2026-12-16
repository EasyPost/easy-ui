import React, {
  Children,
  ReactElement,
  ReactNode,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { useIsomorphicLayoutEffect } from "../utilities/react";
import { useControllableState } from "../utilities/useControllableState";

import styles from "./Sidebar.module.scss";

type ViewsContextValue = {
  /** The view showing now. */
  activeView: string;
  /**
   * Moves into a view, such as one product's own nav. Focus moves into it,
   * and comes back to what was focused here on `goBack()`.
   */
  showView: (view: string) => void;
  /** Moves back to the view that moved into this one. */
  goBack: () => void;
  /** Whether there's a view to go back to. */
  canGoBack: boolean;
  /** The view that `goBack()` returns to, if any. */
  previousView: string | undefined;
};

const ViewsContext = createContext<ViewsContextValue | null>(null);
const ViewContext = createContext<{ value: string; isActive: boolean } | null>(
  null,
);

/**
 * The views of the nearest `<Sidebar.Views />`: which one is showing, and
 * ways to move between them.
 *
 * @throws when used outside a `<Sidebar.Views />`
 */
export function useSidebarViews() {
  const context = useContext(ViewsContext);
  if (!context) {
    throw new Error("useSidebarViews must be used within a Sidebar.Views");
  }
  return context;
}

/** The view a part is in, and whether it's showing; `null` outside one. */
export function useSidebarView() {
  return useContext(ViewContext);
}

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex='-1'])";

export type SidebarViewsProps = {
  /** A `<Sidebar.View />` for each view. Their order sets the direction they slide. */
  children: ReactNode;
  /** The view showing (controlled). */
  activeView?: string;
  /** The view showing first (uncontrolled). Defaults to the first view. */
  defaultView?: string;
  /** Called when the sidebar moves to another view. */
  onActiveViewChange?: (view: string) => void;
};

/**
 * Lets a sidebar move between sets of nav, such as from an account's nav into
 * one product's and back. Each view slides in from the side it sits on, by
 * the order of the views. Views not showing are inert and hidden from
 * assistive technology.
 */
export function SidebarViews(props: SidebarViewsProps) {
  const {
    children,
    activeView: activeViewProp,
    defaultView,
    onActiveViewChange,
  } = props;
  const values = useMemo(
    () =>
      Children.toArray(children)
        .filter((child): child is ReactElement<SidebarViewProps> =>
          isValidElement(child),
        )
        .map((child) => child.props.value),
    [children],
  );
  const [activeView, setActiveView] = useControllableState(
    activeViewProp,
    defaultView ?? values[0] ?? "",
    onActiveViewChange,
  );

  // The views moved through to get here, and what opened each
  const [history, setHistory] = useState<string[]>([]);
  // The history a move will leave, kept until the view really changes: a
  // controlled parent can turn the move down. A change from outside, not
  // through a move, starts the history over.
  const [pendingMove, setPendingMove] = useState<{
    to: string;
    history: string[];
  } | null>(null);
  const [lastActiveView, setLastActiveView] = useState(activeView);
  if (lastActiveView !== activeView) {
    setLastActiveView(activeView);
    setHistory(
      pendingMove && pendingMove.to === activeView ? pendingMove.history : [],
    );
    setPendingMove(null);
  }
  const openersRef = useRef(new Map<string, HTMLElement>());
  const pendingFocusRef = useRef<"into" | HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isAnimated, setIsAnimated] = useState(false);

  const showView = useCallback(
    (view: string) => {
      if (view === activeView) {
        return;
      }
      if (document.activeElement instanceof HTMLElement) {
        openersRef.current.set(view, document.activeElement);
      }
      pendingFocusRef.current = "into";
      setIsAnimated(true);
      setPendingMove({ to: view, history: [...history, activeView] });
      setActiveView(view);
    },
    [activeView, history, setActiveView],
  );

  const previousView = history[history.length - 1];
  const goBack = useCallback(() => {
    if (previousView === undefined) {
      return;
    }
    pendingFocusRef.current = openersRef.current.get(activeView) ?? "into";
    openersRef.current.delete(activeView);
    setIsAnimated(true);
    setPendingMove({ to: previousView, history: history.slice(0, -1) });
    setActiveView(previousView);
  }, [activeView, history, previousView, setActiveView]);

  // Focus follows the move: into the new view, or back to what opened the one left
  useIsomorphicLayoutEffect(() => {
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (!target || !containerRef.current) {
      return;
    }
    if (target !== "into" && target.isConnected) {
      target.focus();
      return;
    }
    const view = containerRef.current.querySelector<HTMLElement>(
      `[data-view-position="active"]`,
    );
    view?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
  }, [activeView]);

  const activeIndex = values.indexOf(activeView);
  const value = useMemo(
    () => ({
      activeView,
      showView,
      goBack,
      canGoBack: previousView !== undefined,
      previousView,
    }),
    [activeView, showView, goBack, previousView],
  );

  return (
    <ViewsContext.Provider value={value}>
      <div
        ref={containerRef}
        className={styles.views}
        data-animated={isAnimated}
      >
        {Children.toArray(children).map((child) => {
          if (!isValidElement<SidebarViewProps>(child)) {
            return child;
          }
          const index = values.indexOf(child.props.value);
          const position =
            index === activeIndex
              ? "active"
              : index < activeIndex
                ? "before"
                : "after";
          return (
            <ViewPosition
              key={child.props.value}
              position={position}
              value={child.props.value}
            >
              {child}
            </ViewPosition>
          );
        })}
      </div>
    </ViewsContext.Provider>
  );
}

function ViewPosition({
  position,
  value,
  children,
}: {
  position: "active" | "before" | "after";
  value: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isActive = position === "active";
  const context = useMemo(() => ({ value, isActive }), [value, isActive]);
  // Set before paint, so an inactive view is never focusable for a frame
  useIsomorphicLayoutEffect(() => {
    if (ref.current) {
      ref.current.toggleAttribute("inert", !isActive);
    }
  }, [isActive]);
  return (
    <ViewContext.Provider value={context}>
      <div
        ref={ref}
        className={styles.view}
        data-position={position}
        data-view-position={position}
        aria-hidden={isActive ? undefined : true}
      >
        {children}
      </div>
    </ViewContext.Provider>
  );
}

export type SidebarViewProps = {
  /** The view's name, for `showView()` and `activeView`. */
  value: string;
  /**
   * The view's own regions: its `<Sidebar.Header />`, `<Sidebar.Content />`
   * and `<Sidebar.Footer />`.
   */
  children: ReactNode;
};

/**
 * One view in `<Sidebar.Views />`, with its own set of nav.
 */
export function SidebarView({ children }: SidebarViewProps) {
  return <>{children}</>;
}
