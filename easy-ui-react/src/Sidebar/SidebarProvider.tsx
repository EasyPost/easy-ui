import React, {
  ReactNode,
  RefObject,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../utilities/useControllableState";
import { useMediaQuery } from "../utilities/useMediaQuery";

/**
 * Where the sidebar is showing.
 *
 * - `expanded`: docked beside the page at its full width.
 * - `rail`: docked beside the page, narrowed to its icons.
 * - `overlay`: not docked, so it opens over the page, behind a trigger.
 */
export type SidebarState = "expanded" | "rail" | "overlay";

/**
 * The breakpoint from which the sidebar docks beside the page. Below it, the
 * sidebar opens over the page. `xs` always docks it, and `never` never does.
 */
export type SidebarDockBreakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "never";

/** How `scrollToItem` places an item. */
export type SidebarScrollOptions = {
  /**
   * Where the item lines up in the sidebar's scroll area. `auto` leaves the
   * scroll position alone when the item is already in view.
   * @default "auto"
   */
  align?: "start" | "center" | "end" | "auto";
  /**
   * `smooth` animates the scroll, except where the user prefers reduced
   * motion.
   * @default "auto"
   */
  behavior?: "auto" | "smooth";
};

export type SidebarContextValue = {
  /** Where the sidebar is showing. */
  state: SidebarState;
  /** Whether the sidebar is docked beside the page at this screen size. */
  isDocked: boolean;
  /**
   * Whether the sidebar narrows to its icons when docked. It keeps this
   * while it's undocked, so it comes back the same.
   */
  isRail: boolean;
  setRail: (isRail: boolean) => void;
  /** Whether the undocked sidebar is open over the page. */
  isOverlayOpen: boolean;
  setOverlayOpen: (isOpen: boolean) => void;
  /**
   * Toggles whatever the sidebar's state calls for: the rail when docked, the
   * overlay otherwise.
   */
  toggle: () => void;
  /** The breakpoint the sidebar docks from. */
  dockAt: SidebarDockBreakpoint;
  /** The id of the sidebar's element, for a trigger's `aria-controls`. */
  sidebarId: string;
  /**
   * Whether the sidebar has been toggled since it mounted. Its width and the
   * page beside it animate only from then, so the first frame doesn't slide.
   */
  hasToggled: boolean;
  /** The trigger last pressed, for focus to go back to as the overlay closes. */
  openerRef: RefObject<HTMLElement | null>;
  /** Records the trigger being pressed. Custom triggers call it before toggling. */
  setOpener: (element: HTMLElement | null) => void;
  /** Scrolls an item, by its `id`, into the sidebar's view. */
  scrollToItem: (id: string, options?: SidebarScrollOptions) => void;
  /**
   * Registers an item's element under its id, for `scrollToItem`. Returns a
   * function that removes it.
   */
  registerItem: (id: string, element: HTMLElement) => () => void;
};

export const SidebarContext = createContext<SidebarContextValue | null>(null);

/**
 * The state of the nearest `<Sidebar.Provider />`.
 *
 * Custom parts use it to behave like the built-in ones: to know whether the
 * sidebar is on the rail, to toggle it, or to close its overlay.
 *
 * @throws when used outside a `<Sidebar.Provider />`
 */
export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a Sidebar.Provider");
  }
  return context;
}

/**
 * The state of the nearest `<Sidebar.Provider />`, or `null` outside one. For
 * parts that work with or without a sidebar, such as `<AppShell />`.
 */
export function useOptionalSidebar() {
  return useContext(SidebarContext);
}

// The breakpoint tokens. Media queries can't read custom properties, so
// they're repeated here; a test keeps them in step with the tokens
export const DOCK_BREAKPOINTS: Record<
  Exclude<SidebarDockBreakpoint, "never">,
  string
> = {
  xs: "0px",
  sm: "480px",
  md: "640px",
  lg: "1024px",
  xl: "1360px",
};

function dockMediaQuery(dockAt: SidebarDockBreakpoint) {
  return dockAt === "never"
    ? "not all"
    : `(min-width: ${DOCK_BREAKPOINTS[dockAt]})`;
}

export type SidebarProviderProps = {
  /** The sidebar, and anything that reads or toggles its state. */
  children: ReactNode;
  /**
   * The breakpoint from which the sidebar docks beside the page. Below it,
   * the sidebar opens over the page.
   * @default "lg"
   */
  dockAt?: SidebarDockBreakpoint;
  /** Whether the docked sidebar is narrowed to its icons (controlled). */
  isRail?: boolean;
  /**
   * Whether the docked sidebar starts narrowed to its icons (uncontrolled).
   * @default false
   */
  defaultRail?: boolean;
  /** Called when the docked sidebar narrows or widens. */
  onRailChange?: (isRail: boolean) => void;
  /** Whether the undocked sidebar is open over the page (controlled). */
  isOverlayOpen?: boolean;
  /**
   * Whether the undocked sidebar starts open over the page (uncontrolled).
   * @default false
   */
  defaultOverlayOpen?: boolean;
  /** Called when the undocked sidebar opens or closes. */
  onOverlayOpenChange?: (isOpen: boolean) => void;
};

/**
 * Holds a sidebar's state, so a trigger anywhere under it, such as in a top
 * bar, can toggle it.
 */
export function SidebarProvider(props: SidebarProviderProps) {
  const {
    children,
    dockAt = "lg",
    isRail: isRailProp,
    defaultRail = false,
    onRailChange,
    isOverlayOpen: isOverlayOpenProp,
    defaultOverlayOpen = false,
    onOverlayOpenChange,
  } = props;

  const sidebarId = useId();
  const isDocked = useMediaQuery(dockMediaQuery(dockAt));
  const [isRail, setRailState] = useControllableState(
    isRailProp,
    defaultRail,
    onRailChange,
  );
  const [isOverlayOpen, setOverlayOpen] = useControllableState(
    isOverlayOpenProp,
    defaultOverlayOpen,
    onOverlayOpenChange,
  );
  const [hasToggled, setHasToggled] = useState(false);

  const setRail = useCallback(
    (value: boolean) => {
      setHasToggled(true);
      setRailState(value);
    },
    [setRailState],
  );

  // Docking leaves nothing to show over the page
  useEffect(() => {
    if (isDocked && isOverlayOpen) {
      setOverlayOpen(false);
    }
  }, [isDocked, isOverlayOpen, setOverlayOpen]);

  const toggle = useCallback(() => {
    if (isDocked) {
      setRail(!isRail);
    } else {
      setOverlayOpen(!isOverlayOpen);
    }
  }, [isDocked, isRail, isOverlayOpen, setRail, setOverlayOpen]);

  const openerRef = useRef<HTMLElement | null>(null);
  const setOpener = useCallback((element: HTMLElement | null) => {
    openerRef.current = element;
  }, []);
  const itemsRef = useRef(new Map<string, HTMLElement>());
  const registerItem = useCallback((id: string, element: HTMLElement) => {
    itemsRef.current.set(id, element);
    return () => {
      if (itemsRef.current.get(id) === element) {
        itemsRef.current.delete(id);
      }
    };
  }, []);

  const scrollToItem = useCallback(
    (id: string, options: SidebarScrollOptions = {}) => {
      const element = itemsRef.current.get(id);
      if (!element) {
        return;
      }
      const { align = "auto", behavior = "auto" } = options;
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({
        block: align === "auto" ? "nearest" : align,
        inline: "nearest",
        behavior:
          behavior === "smooth" && !prefersReducedMotion ? "smooth" : "auto",
      });
    },
    [],
  );

  const state: SidebarState = !isDocked
    ? "overlay"
    : isRail
      ? "rail"
      : "expanded";

  const value = useMemo(
    () => ({
      state,
      isDocked,
      isRail,
      setRail,
      isOverlayOpen,
      setOverlayOpen,
      toggle,
      dockAt,
      sidebarId,
      hasToggled,
      openerRef,
      setOpener,
      scrollToItem,
      registerItem,
    }),
    [
      state,
      isDocked,
      isRail,
      setRail,
      isOverlayOpen,
      setOverlayOpen,
      toggle,
      dockAt,
      sidebarId,
      hasToggled,
      setOpener,
      scrollToItem,
      registerItem,
    ],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}
