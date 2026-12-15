import React, {
  CSSProperties,
  KeyboardEvent,
  ReactNode,
  createContext,
  forwardRef,
  RefObject,
  useContext,
  useEffect,
} from "react";
import { AriaButtonProps, useObjectRef } from "react-aria";
import MoreHorizBoldIcon from "@easypost/easy-ui-icons/MoreHorizBold";
import { Icon } from "../Icon";
import { Menu } from "../Menu";
import { MenuOverlayProps } from "../Menu/MenuOverlay";
import { IconSymbol } from "../types";
import { UnstyledButton } from "../UnstyledButton";
import { RouterLinkProps } from "../utilities/router";
import {
  BreakpointsAlias,
  ResponsiveProp,
  classNames,
  variationName,
} from "../utilities/css";

import styles from "./Toolbar.module.scss";

export type ToolbarSize = "sm" | "md";

type ToolbarContextValue = { size: ToolbarSize };

const ToolbarContext = createContext<ToolbarContextValue | null>(null);

function useToolbarContext() {
  const context = useContext(ToolbarContext);
  if (!context) {
    throw new Error("Toolbar subcomponents must be rendered in a <Toolbar />");
  }
  return context;
}

export type ToolbarProps = {
  /** The controls in the toolbar. */
  children: ReactNode;

  /**
   * Height of the toolbar's buttons. Fields in the toolbar take their own
   * `size`, so set it to match.
   * @default md
   */
  size?: ToolbarSize;

  /** Whether the toolbar fills the width of its container. */
  isBlock?: boolean;

  /**
   * Whether the toolbar lays its controls out in a row or a stack, at each
   * breakpoint, such as `{ xs: "vertical", md: "horizontal" }`. Without it,
   * the toolbar is a row, and stacks below the `md` breakpoint if it holds a
   * field. Applies when the toolbar is one card; with groups, set it on each
   * `Toolbar.Group`.
   */
  orientation?: ResponsiveProp<ToolbarOrientation>;

  /** Names the toolbar for assistive technology. */
  "aria-label"?: string;

  /** Identifies the element that names the toolbar. */
  "aria-labelledby"?: string;
};

/**
 * A `<Toolbar />` groups related controls, such as the filters, search, and
 * actions above a data grid, into a single card.
 *
 * @remarks
 * Controls sit edge to edge with a divider between each one, and only the
 * card's outer corners are rounded. Easy UI fields—`TextField`, `Select`,
 * `MultiSelect`, `DatePicker`, `DateRangePicker`—drop their own border and
 * corners when placed inside a toolbar, so they compose without extra props.
 * Use `Toolbar.Button` for actions; it's a quiet button sized to the toolbar.
 *
 * Wrap a control in `Toolbar.Item` to size it, such as `isExpanded` for a
 * search field that takes the remaining width. To split a busy toolbar into
 * separate cards on one row—filters, search, actions—wrap each set of
 * controls in `Toolbar.Group`. `Toolbar.Row` keeps controls together on one
 * row of a card when it stacks, and `Toolbar.Slot` puts any other content,
 * such as a result count, into the toolbar's layout.
 *
 * Fields in a toolbar have no visible label, so give each one an
 * `aria-label`. Validation messages don't fit in a toolbar; use `validationState`
 * for the error border and surface the message elsewhere.
 *
 * Each control is its own Tab stop. Left and Right arrows also move between
 * controls, except inside a text field where the caret isn't at the start or
 * end, so typing and editing work as usual.
 *
 * @example
 * ```tsx
 * <Toolbar aria-label="Shipment filters">
 *   <Toolbar.Item isExpanded>
 *     <TextField
 *       aria-label="Search shipments"
 *       iconAtStart={SearchIcon}
 *       placeholder="ID, reference or tracking code"
 *     />
 *   </Toolbar.Item>
 *   <Toolbar.Button onPress={search}>Search</Toolbar.Button>
 * </Toolbar>
 * ```
 */
const ToolbarRoot = forwardRef<HTMLDivElement, ToolbarProps>(
  function Toolbar(props, forwardedRef) {
    const {
      children,
      size = "md",
      isBlock = false,
      orientation,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
    } = props;

    // The same element as the caller's ref; the toolbar measures its cards
    // through it.
    const ref = useObjectRef(forwardedRef);
    useScrollEdges(ref);

    return (
      <ToolbarContext.Provider value={{ size }}>
        <div
          ref={ref}
          role="toolbar"
          aria-orientation="horizontal"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : ariaLabelledBy}
          className={classNames(
            styles.Toolbar,
            styles[variationName("size", size)],
            isBlock && styles.block,
            getOrientationClasses(orientation),
          )}
          // Capture phase, so the toolbar moves focus before a control's own
          // arrow handling runs—a closed `Select` would otherwise change its
          // value on Left and Right.
          onKeyDownCapture={(e) => handleArrowNavigation(e, ref.current)}
        >
          {children}
        </div>
      </ToolbarContext.Provider>
    );
  },
);

export type ToolbarGroupProps = {
  /** The controls in the group. */
  children: ReactNode;

  /** Whether the group grows to take the remaining width. */
  isExpanded?: boolean;

  /**
   * Whether the group fills a line it has to itself, such as after it wraps,
   * while keeping its natural width on a line it shares. It only grows into
   * room that no `isExpanded` group on its line takes.
   */
  isExpandedWhenAlone?: boolean;

  /**
   * The group's width, as any CSS length, at each breakpoint, such as
   * `{ xs: "100%", lg: "auto" }` to take a line of its own until `lg`.
   */
  width?: ToolbarWidth;

  /**
   * Whether the group's card lays its controls out in a row or a stack, at
   * each breakpoint. Without it, the card is a row, and stacks below the `md`
   * breakpoint if it holds a field.
   */
  orientation?: ResponsiveProp<ToolbarOrientation>;

  /** Names the group for assistive technology, such as "Filters". */
  "aria-label"?: string;
};

/**
 * Splits a `<Toolbar />` into separate cards on one row, one per set of
 * related controls—filters, search, actions. Arrow keys still move across
 * every group, since they're all one toolbar.
 *
 * A group of groups has no card of its own: its cards, and any slots in it,
 * sit and wrap together as one unit, such as a set of buttons and the result
 * count beside them.
 */
const ToolbarGroup = forwardRef<HTMLDivElement, ToolbarGroupProps>(
  function ToolbarGroup(props, ref) {
    const {
      children,
      isExpanded = false,
      isExpandedWhenAlone = false,
      width,
      orientation,
      "aria-label": ariaLabel,
    } = props;
    useToolbarContext();
    const sizing = getWidth(width);
    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        className={classNames(
          styles.group,
          getOrientationClasses(orientation),
          isExpanded && styles.groupExpanded,
          isExpandedWhenAlone && styles.groupExpandedWhenAlone,
          sizing.className,
        )}
        style={sizing.style}
      >
        {children}
      </div>
    );
  },
);

ToolbarGroup.displayName = "Toolbar.Group";

export type ToolbarRowProps = {
  /** The controls to keep on one row. */
  children: ReactNode;

  /** Whether the row grows to take its card's remaining width. */
  isExpanded?: boolean;

  /** The row's width, as any CSS length, at each breakpoint. */
  width?: ToolbarWidth;

  /**
   * Whether the row lays its controls out side by side or stacks them, at
   * each breakpoint, such as `{ xs: "vertical", md: "horizontal" }` for a row
   * too wide for a phone. Without it, the row is always side by side.
   */
  orientation?: ResponsiveProp<ToolbarOrientation>;

  /** Names the row for assistive technology, such as "Search". */
  "aria-label"?: string;
};

/**
 * Keeps a set of controls together on one row of their card, even when the
 * card stacks—such as a search field and its button, or a run of icon
 * buttons. A row has no card of its own; it takes its corners from its place
 * in the card.
 */
const ToolbarRow = forwardRef<HTMLDivElement, ToolbarRowProps>(
  function ToolbarRow(props, ref) {
    const {
      children,
      isExpanded = false,
      width,
      orientation,
      "aria-label": ariaLabel,
    } = props;
    useToolbarContext();
    const sizing = getWidth(width);
    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        className={classNames(
          styles.row,
          // Only when given: a row has no automatic layout.
          orientation && getOrientationClasses(orientation),
          isExpanded && styles.rowExpanded,
          sizing.className,
        )}
        style={sizing.style}
      >
        {children}
      </div>
    );
  },
);

ToolbarRow.displayName = "Toolbar.Row";

export type ToolbarSlotProps = {
  /** Any content, such as a result count. */
  children: ReactNode;

  /**
   * Which end of the row the slot sits at. `end` pushes it, and anything
   * after it, to the far end, and keeps it there when it wraps.
   * @default start
   */
  align?: "start" | "end";

  /** The slot's width, as any CSS length, at each breakpoint. */
  width?: ToolbarWidth;
};

/**
 * Puts any content into the toolbar's layout, such as "Showing 25 of 210"
 * beside the filters. Among groups, a slot is a card-less cell that sits and
 * wraps with them; inside a card, it's a cell of the card. To keep it with a
 * card when they wrap, put both in a group of their own. It isn't a control,
 * so the arrow keys pass over it unless it holds one.
 */
const ToolbarSlot = forwardRef<HTMLDivElement, ToolbarSlotProps>(
  function ToolbarSlot(props, ref) {
    const { children, align = "start", width } = props;
    useToolbarContext();
    const sizing = getWidth(width);
    return (
      <div
        ref={ref}
        className={classNames(
          styles.slot,
          align === "end" && styles.slotEnd,
          sizing.className,
        )}
        style={sizing.style}
      >
        {children}
      </div>
    );
  },
);

ToolbarSlot.displayName = "Toolbar.Slot";

export type ToolbarOrientation = "horizontal" | "vertical";

const BREAKPOINTS: BreakpointsAlias[] = ["xs", "sm", "md", "lg", "xl", "xxl"];

/**
 * The classes for a card's `orientation`: a `vertical` class, such as
 * `verticalMd`, for each breakpoint where it stacks, carrying each value
 * forward until the next breakpoint names one; or the automatic layout when
 * there's no `orientation`. A row needs no class—it's the card's base.
 */
function getOrientationClasses(
  orientation?: ResponsiveProp<ToolbarOrientation>,
) {
  if (!orientation) {
    return styles.orientationAuto;
  }
  const byBreakpoint: Partial<Record<BreakpointsAlias, ToolbarOrientation>> =
    typeof orientation === "string" ? { xs: orientation } : orientation;
  let current: ToolbarOrientation = "horizontal";
  return classNames(
    ...BREAKPOINTS.map((bp) => {
      current = byBreakpoint[bp] ?? current;
      return (
        current === "vertical" &&
        styles[`vertical${bp[0].toUpperCase()}${bp.slice(1)}`]
      );
    }),
  );
}

/**
 * A width as any CSS length—`240px`, `50%`, `20rem`, `auto`—or one per
 * breakpoint, such as `{ xs: "100%", md: "50%" }`. Each value holds until
 * the next breakpoint named.
 */
export type ToolbarWidth = ResponsiveProp<string>;

/**
 * The classes and variables for a `width`: a `width` class, such as
 * `widthMd`, for each breakpoint from the first one named, with its value in
 * `--ezui-c-toolbar-width-md`. Carried forward, like `orientation`.
 */
function getWidth(width?: ToolbarWidth): {
  className?: string;
  style?: CSSProperties;
} {
  if (!width) {
    return {};
  }
  const byBreakpoint: Partial<Record<BreakpointsAlias, string>> =
    typeof width === "string" ? { xs: width } : width;
  const classes: string[] = [];
  const style: Record<string, string> = {};
  let current: string | undefined;
  BREAKPOINTS.forEach((bp) => {
    current = byBreakpoint[bp] ?? current;
    if (current) {
      classes.push(styles[`width${bp[0].toUpperCase()}${bp.slice(1)}`]);
      style[`--ezui-c-toolbar-width-${bp}`] = current;
    }
  });
  return { className: classNames(...classes), style: style as CSSProperties };
}

export type ToolbarItemProps = {
  /** The control to size. */
  children: ReactNode;

  /** Whether the item grows to take the toolbar's remaining width. */
  isExpanded?: boolean;

  /**
   * The item's width, as any CSS length, at each breakpoint, such as
   * `"200px"` or `{ xs: "50%", lg: "200px" }`. When a card stacks, its items
   * take the full width instead.
   */
  width?: ToolbarWidth;
};

/**
 * Sizes a control within a `<Toolbar />`. Controls that don't need sizing
 * can go in the toolbar directly.
 */
const ToolbarItem = forwardRef<HTMLDivElement, ToolbarItemProps>(
  function ToolbarItem(props, ref) {
    const { children, isExpanded = false, width } = props;
    useToolbarContext();
    const sizing = getWidth(width);
    return (
      <div
        ref={ref}
        className={classNames(
          styles.item,
          isExpanded && styles.itemExpanded,
          sizing.className,
        )}
        style={sizing.style}
      >
        {children}
      </div>
    );
  },
);

ToolbarItem.displayName = "Toolbar.Item";

export type ToolbarButtonColor = "neutral" | "primary";

export type ToolbarButtonProps = AriaButtonProps &
  RouterLinkProps & {
    /** Text inside the button. Leave out for an icon-only button. */
    children?: ReactNode;

    /**
     * Renders an icon-only, square button. Give it an `aria-label`, and
     * consider a `<Tooltip />` so sighted users can read the label too.
     */
    icon?: IconSymbol;

    /** Icon before the text. */
    iconAtStart?: IconSymbol;

    /** Icon after the text. */
    iconAtEnd?: IconSymbol;

    /**
     * Text color. Use `primary` for the toolbar's main action, such as the
     * button that submits a search.
     * @default neutral
     */
    color?: ToolbarButtonColor;

    /** Disables the button. */
    isDisabled?: boolean;

    /** Turns the button into a link to this destination. */
    href?: string;
  };

/**
 * A quiet button sized to its `<Toolbar />`.
 */
const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  (props, ref) => {
    const {
      children,
      icon,
      iconAtStart,
      iconAtEnd,
      color = "neutral",
      ...restProps
    } = props;
    const { size } = useToolbarContext();
    // 20px at `md` (40px) and 16px at `sm` (32px), as on `IconButton`.
    const iconSize = size === "md" ? "sm" : "xs";
    const isIconOnly = !!icon;

    return (
      <UnstyledButton
        ref={ref}
        {...restProps}
        className={classNames(
          styles.button,
          styles[variationName("buttonColor", color)],
          isIconOnly && styles.buttonIconOnly,
        )}
      >
        {isIconOnly ? (
          <Icon symbol={icon} size={iconSize} />
        ) : (
          <>
            {iconAtStart && <Icon symbol={iconAtStart} size={iconSize} />}
            {children}
            {iconAtEnd && <Icon symbol={iconAtEnd} size={iconSize} />}
          </>
        )}
      </UnstyledButton>
    );
  },
);

ToolbarButton.displayName = "Toolbar.Button";

export type ToolbarMenuProps<T> = Pick<
  MenuOverlayProps<T>,
  "children" | "onAction" | "disabledKeys" | "maxItemsUntilScroll"
> & {
  /**
   * Names the menu's button for assistive technology.
   * @default More actions
   */
  label?: string;

  /**
   * The menu button's icon.
   * @default MoreHorizBold, the dots `<KebabButton />` uses
   */
  icon?: IconSymbol;

  /** Disables the menu button. */
  isDisabled?: boolean;
};

/**
 * An icon button that opens a menu of extra actions, for the ones that don't
 * earn a place of their own in the toolbar. Fill it with `Menu.Item`s and
 * `Menu.Section`s.
 */
function ToolbarMenu<T extends object>(props: ToolbarMenuProps<T>) {
  const {
    children,
    label = "More actions",
    icon = MoreHorizBoldIcon,
    isDisabled,
    ...overlayProps
  } = props;
  return (
    <Menu>
      <Menu.Trigger>
        <ToolbarButton icon={icon} aria-label={label} isDisabled={isDisabled} />
      </Menu.Trigger>
      {/* Sized to the items, since a square icon button is too narrow to
      match, and aligned to the button's end so it opens inward from the
      toolbar's edge. */}
      <Menu.Overlay<T>
        {...overlayProps}
        placement="bottom end"
        width="fit-content"
      >
        {children}
      </Menu.Overlay>
    </Menu>
  );
}

ToolbarMenu.displayName = "Toolbar.Menu";

ToolbarRoot.displayName = "Toolbar";

export const Toolbar = Object.assign(ToolbarRoot, {
  Group: ToolbarGroup,
  Row: ToolbarRow,
  Slot: ToolbarSlot,
  Item: ToolbarItem,
  Button: ToolbarButton,
  Menu: ToolbarMenu,
});

/**
 * Marks each of the toolbar's cards—the toolbar itself, or each group in it—
 * with `data-scroll-start` and `data-scroll-end` while it has content scrolled
 * past that edge, so the card can fade the edge to show it scrolls.
 */
function useScrollEdges(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const toolbar = ref.current;
    if (!toolbar || typeof ResizeObserver === "undefined") {
      return;
    }

    const update = (card: HTMLElement) => {
      // Negative in right-to-left, so measure the distance from the start.
      const scrolled = Math.abs(card.scrollLeft);
      const max = card.scrollWidth - card.clientWidth;
      card.toggleAttribute("data-scroll-start", scrolled > 1);
      card.toggleAttribute("data-scroll-end", max - scrolled > 1);
    };
    const onScroll = (e: Event) => update(e.currentTarget as HTMLElement);

    let cards: HTMLElement[] = [];
    // Catches the card resizing and its controls resizing within it.
    const resizeObserver = new ResizeObserver(() => cards.forEach(update));

    // Re-watches when controls or groups are added or removed. Only the
    // toolbar's and cards' own children, so typing in a field doesn't count.
    const mutationObserver = new MutationObserver(() => watch());

    const watch = () => {
      cards.forEach((card) => card.removeEventListener("scroll", onScroll));
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      mutationObserver.observe(toolbar, { childList: true });
      const groups = Array.from(
        toolbar.querySelectorAll<HTMLElement>(`.${styles.group}`),
      );
      // A group of groups isn't a card; the groups in it are.
      groups.forEach((group) =>
        mutationObserver.observe(group, { childList: true }),
      );
      const cardGroups = groups.filter(
        (group) =>
          !Array.from(group.children).some((child) =>
            child.classList.contains(styles.group),
          ),
      );
      cards = cardGroups.length > 0 ? cardGroups : [toolbar];
      cards.forEach((card) => {
        card.addEventListener("scroll", onScroll, { passive: true });
        resizeObserver.observe(card);
        Array.from(card.children).forEach((child) =>
          resizeObserver.observe(child),
        );
        update(card);
      });
    };

    watch();

    return () => {
      mutationObserver.disconnect();
      resizeObserver.disconnect();
      cards.forEach((card) => card.removeEventListener("scroll", onScroll));
    };
  }, [ref]);
}

const TABBABLE_SELECTOR = [
  "a[href]",
  "button",
  "input",
  "select",
  "textarea",
  "[tabindex]",
  "[contenteditable='true']",
].join(",");

const TEXT_INPUT_TYPES = new Set([
  "",
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
  "number",
]);

// Widgets that move focus or selection with the arrow keys themselves, often
// through a roving tab stop, such as a radio group or tabs in a
// `Toolbar.Slot`. Taking the arrows from one would strand every item but its
// one Tab stop, so the toolbar leaves them to it.
const ARROW_KEY_WIDGET_SELECTOR = [
  "[role='radiogroup']",
  "[role='tablist']",
  "[role='listbox']",
  "[role='grid']",
  "[role='treegrid']",
  "[role='tree']",
  "[role='menu']",
  "[role='menubar']",
  "[role='slider']",
  "input[type='radio']",
  "input[type='range']",
].join(",");

/** The controls a toolbar's arrow keys visit, in document order. */
function getTabbables(toolbar: HTMLElement) {
  return Array.from(
    toolbar.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR),
  ).filter(
    (el) =>
      el.tabIndex >= 0 &&
      !(el as HTMLButtonElement).disabled &&
      !el.closest("[aria-hidden='true'], [inert]") &&
      isShown(el),
  );
}

/**
 * Whether a control is shown, skipping ones that are rendered but hidden,
 * such as by `display: none`. Assumes it is where `checkVisibility` isn't
 * supported, such as jsdom.
 */
function isShown(el: HTMLElement) {
  if (typeof el.checkVisibility !== "function") {
    return true;
  }
  return el.checkVisibility();
}

/** The control `el` is part of: the child of the toolbar, or of a group in it. */
function getItem(toolbar: HTMLElement, el: Element) {
  const isContainer = (parent: Element | null) =>
    parent === toolbar || !!parent?.classList.contains(styles.group);
  let node: Element | null = el;
  while (node && !isContainer(node.parentElement)) {
    node = node.parentElement;
  }
  return node;
}

/** Whether the caret can still move within `el` in the given direction. */
function isCaretInside(el: HTMLElement, direction: 1 | -1) {
  const isTextField =
    el instanceof HTMLTextAreaElement ||
    (el instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(el.type));
  if (!isTextField) {
    return false;
  }
  const field = el as HTMLInputElement | HTMLTextAreaElement;
  const { selectionStart, selectionEnd, value } = field;
  // Some input types don't expose a selection; let the field keep the keys.
  if (selectionStart === null || selectionEnd === null) {
    return true;
  }
  if (selectionStart !== selectionEnd) {
    return true;
  }
  return direction === -1 ? selectionStart > 0 : selectionEnd < value.length;
}

function handleArrowNavigation(
  e: KeyboardEvent<HTMLDivElement>,
  toolbar: HTMLDivElement | null,
) {
  if (!toolbar || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) {
    return;
  }
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") {
    return;
  }
  const target = e.target as HTMLElement;
  // React bubbles events from portals, such as an open listbox; leave those
  // to the popup.
  if (!toolbar.contains(target)) {
    return;
  }
  const isRtl = getComputedStyle(toolbar).direction === "rtl";
  const direction: 1 | -1 = (e.key === "ArrowRight") !== isRtl ? 1 : -1;

  if (isCaretInside(target, direction)) {
    return;
  }

  const widget = target.closest(ARROW_KEY_WIDGET_SELECTOR);
  if (widget && widget !== toolbar && toolbar.contains(widget)) {
    return;
  }

  const tabbables = getTabbables(toolbar);
  // The deepest match: a `DateRangePicker`'s trigger is itself focusable and
  // wraps its segments, so a segment has to win over the trigger around it.
  // Ancestors come first in document order, so the last match is the deepest.
  let index = -1;
  tabbables.forEach((el, i) => {
    if (el.contains(target)) {
      index = i;
    }
  });
  const next = index === -1 ? undefined : tabbables[index + direction];
  if (!next) {
    return;
  }

  // Date segments step between each other on their own; only take over at
  // the first and last segment, so the arrow leaves the date field.
  if (
    target.getAttribute("role") === "spinbutton" &&
    next.getAttribute("role") === "spinbutton" &&
    getItem(toolbar, next) === getItem(toolbar, target)
  ) {
    return;
  }

  e.preventDefault();
  e.stopPropagation();
  next.focus();
}
