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
 * - `hidden`: docked, but slid away, so the page takes the full width.
 * - `overlay`: not docked, so it opens over the page, behind a trigger.
 */
export type SidebarState = "expanded" | "rail" | "hidden" | "overlay";

/** How a docked sidebar collapses: to its rail, away entirely, or not at all. */
export type SidebarCollapsible = "rail" | "hidden" | "none";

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
  /**
   * Whether the sidebar is showing as the rail, for blocks of your own that
   * show one way on the rail and another at full width. It follows `isRail`
   * a step behind, so nothing is laid out at the widths in between:
   * collapsing, the full blocks fade out before the sidebar narrows; expanding,
   * the rail blocks stay while it widens, and the full ones fade in after.
   */
  isRailShown: boolean;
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
  /** How the docked sidebar collapses. */
  collapsible: SidebarCollapsible;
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
  /**
   * How the docked sidebar collapses: to a `"rail"` of its icons; away
   * entirely, for `"hidden"`, leaving the page the full width; or not at all,
   * for `"none"`. A nav whose top-level rows are headings rather than pages,
   * as a docs site's, has no icons worth a rail, so it hides or stays.
   * Undocked, it opens over the page whichever it is.
   *
   * Collapsed, whether to the rail or away, is the state `isRail`,
   * `defaultRail` and `onRailChange` hold.
   * @default "rail"
   */
  collapsible?: SidebarCollapsible;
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

// How long the content takes to fade out before the sidebar narrows, and the
// sidebar to widen before the content fades in. Match the stylesheet's.
const RAIL_FADE_MS = 100;
const RAIL_SLIDE_MS = 150;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Holds a sidebar's state, so a trigger anywhere under it, such as in a top
 * bar, can toggle it.
 */
export function SidebarProvider(props: SidebarProviderProps) {
  const {
    children,
    dockAt = "lg",
    collapsible = "rail",
    isRail: isRailProp,
    defaultRail = false,
    onRailChange,
    isOverlayOpen: isOverlayOpenProp,
    defaultOverlayOpen = false,
    onOverlayOpenChange,
  } = props;

  const sidebarId = useId();
  const isDocked = useMediaQuery(dockMediaQuery(dockAt));
  const [isRailSet, setRailState] = useControllableState(
    isRailProp,
    defaultRail,
    onRailChange,
  );
  // A sidebar that doesn't collapse is never collapsed, whatever was set
  const canCollapse = collapsible !== "none";
  const isCollapsed = canCollapse && isRailSet;
  const isRail = collapsible === "rail" && isCollapsed;
  const [isOverlayOpen, setOverlayOpen] = useControllableState(
    isOverlayOpenProp,
    defaultOverlayOpen,
    onOverlayOpenChange,
  );
  const [hasToggled, setHasToggled] = useState(false);

  // The rail as shown, a step behind the rail as set: collapsing, it waits
  // for the content to fade out; expanding, for the sidebar to widen. Without
  // the animation, as before the first toggle, it keeps up.
  const isSequenced = hasToggled && isDocked && !prefersReducedMotion();
  const [lastRailShown, setLastRailShown] = useState(isRail);
  // Without the animation it keeps up as it renders, so a later toggle
  // starts from where the sidebar really is
  if (!isSequenced && lastRailShown !== isRail) {
    setLastRailShown(isRail);
  }
  useEffect(() => {
    if (!isSequenced || lastRailShown === isRail) {
      return;
    }
    const timeout = setTimeout(
      () => setLastRailShown(isRail),
      isRail ? RAIL_FADE_MS : RAIL_SLIDE_MS,
    );
    return () => clearTimeout(timeout);
  }, [isRail, lastRailShown, isSequenced]);
  const isRailShown = isSequenced ? lastRailShown : isRail;

  const setRail = useCallback(
    (value: boolean) => {
      if (!canCollapse) {
        return;
      }
      setHasToggled(true);
      setRailState(value);
    },
    [canCollapse, setRailState],
  );

  // Docking leaves nothing to show over the page
  useEffect(() => {
    if (isDocked && isOverlayOpen) {
      setOverlayOpen(false);
    }
  }, [isDocked, isOverlayOpen, setOverlayOpen]);

  const toggle = useCallback(() => {
    if (isDocked) {
      setRail(!isCollapsed);
    } else {
      setOverlayOpen(!isOverlayOpen);
    }
  }, [isDocked, isCollapsed, isOverlayOpen, setRail, setOverlayOpen]);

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
      element.scrollIntoView({
        block: align === "auto" ? "nearest" : align,
        inline: "nearest",
        behavior:
          behavior === "smooth" && !prefersReducedMotion() ? "smooth" : "auto",
      });
    },
    [],
  );

  const state: SidebarState = !isDocked
    ? "overlay"
    : isRail
      ? "rail"
      : isCollapsed
        ? "hidden"
        : "expanded";

  const value = useMemo(
    () => ({
      state,
      isDocked,
      isRail,
      isRailShown,
      setRail,
      isOverlayOpen,
      setOverlayOpen,
      toggle,
      dockAt,
      collapsible,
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
      isRailShown,
      setRail,
      isOverlayOpen,
      setOverlayOpen,
      toggle,
      dockAt,
      collapsible,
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
