import { Key } from "react-aria";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { TreeState } from "react-stately";
import {
  getComponentToken,
  getResponsiveValue,
  pxToRem,
} from "../utilities/css";
import { MenuOverlayWidth } from "./MenuOverlay";

export const DEFAULT_MAX_ITEMS_UNTIL_SCROLL = 5;
export const DEFAULT_PLACEMENT = "bottom";
export const DEFAULT_WIDTH = "auto";
export const ITEM_HEIGHT = 36;
export const COMPACT_ITEM_HEIGHT = 28;
export const Y_PADDING_INSIDE_OVERLAY = 4;
export const OVERLAY_OFFSET = 8;
export const COMPACT_OVERLAY_OFFSET = 4;
export const OVERLAY_PADDING_FROM_CONTAINER = 12;
export const SELECT_ALL_KEY = "all";
export const MIN_OVERLAY_WIDTH = 160;

/**
 * How roomy a menu's rows are. A menu follows the size of the control that
 * opens it: `"default"` pairs with medium and large fields and buttons,
 * `"compact"` with small ones.
 */
export type MenuDensity = "default" | "compact";

/** The size of the control a menu opens from. */
export type MenuSize = "sm" | "md" | "lg";

/**
 * The density of the menu an option renders in, so options rendered by the
 * consumer (`ComboBox.Option`, `Select.Option`, and so on) size their text to
 * match their rows.
 */
export const MenuDensityContext = createContext<MenuDensity>("default");

export function useMenuDensity() {
  return useContext(MenuDensityContext);
}

/** The menu density that matches a field or button of the given size. */
export function getMenuDensity(size?: MenuSize): MenuDensity {
  return size === "sm" ? "compact" : "default";
}

/**
 * How far a popup sits from the control that opens it. A compact popup hangs
 * closer, so it reads as part of the smaller control it opened from.
 */
export function getOverlayOffset(density: MenuDensity = "default") {
  return density === "compact" ? COMPACT_OVERLAY_OFFSET : OVERLAY_OFFSET;
}

export function getItemHeight(density: MenuDensity = "default") {
  return density === "compact" ? COMPACT_ITEM_HEIGHT : ITEM_HEIGHT;
}

/** Text variants for an option's label and description at a density. */
export function getMenuTextVariants(density: MenuDensity) {
  return density === "compact"
    ? ({ label: "label2", description: "caption2" } as const)
    : ({ label: "body1", description: "label2" } as const);
}

export function getMenuPopoverMaxHeight({
  maxItemsUntilScroll,
  density = "default",
}: {
  maxItemsUntilScroll: number;
  density?: MenuDensity;
}) {
  return (
    getItemHeight(density) * maxItemsUntilScroll + Y_PADDING_INSIDE_OVERLAY * 2
  );
}

// Line height of the label's text variant, `font.line_height.2` for body1 and
// `font.line_height.1` for label2.
const LABEL_LINE_HEIGHT: Record<MenuDensity, number> = {
  default: 24,
  compact: 16,
};

/** Row height and list padding tokens for a menu surface at a density. */
export function getMenuSizeStyles(
  density: MenuDensity = "default",
): React.CSSProperties {
  const itemHeight = getItemHeight(density);
  return {
    ...getComponentToken("menu", "item_height", `${pxToRem(itemHeight)}rem`),
    // Centers a lone label in its row, and keeps it there when a
    // description grows the row.
    ...getComponentToken(
      "menu",
      "item.padding.y",
      `${pxToRem((itemHeight - LABEL_LINE_HEIGHT[density]) / 2)}rem`,
    ),
    ...getComponentToken(
      "menu",
      "padding.y",
      `${pxToRem(Y_PADDING_INSIDE_OVERLAY)}rem`,
    ),
  };
}

/**
 * The attributes the `transition` mixin in `_mixins.scss` keys on, for a
 * surface positioned with `usePopover()`. React Aria Components' `Popover`
 * sets these itself.
 *
 * Pair it with `useExitAnimation()` where the surface mounts, so it stays
 * mounted while closing, and `useEnterAnimation()` inside, ready once
 * `usePopover()` has placed it, so it stays hidden until then.
 */
export function getPopupTransitionAttributes({
  placement,
  isEntering,
  isExiting,
}: {
  placement: string | null;
  isEntering: boolean;
  isExiting: boolean;
}) {
  return {
    "data-placement": placement ?? undefined,
    "data-entering": isEntering || undefined,
    "data-exiting": isExiting || undefined,
  };
}

/**
 * Counts how many times a surface has opened, to key its content with.
 *
 * A surface reopened while it's still closing would otherwise keep the
 * closing instance, which already ran its mount-time setup—React Aria moves
 * focus into a menu only on mount—so the reopened menu wouldn't take focus.
 * A new key mounts it fresh instead.
 */
export function useOpenCount(isOpen: boolean) {
  const [count, setCount] = useState(isOpen ? 1 : 0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setCount(count + 1);
    }
  }
  return count;
}

// With `hasMinWidth`, a menu that sizes itself never gets narrower than
// `MIN_OVERLAY_WIDTH`, so one opened from a short button or an icon button
// still has room around its items. A width set by the consumer is left
// alone, and without it, an `"auto"` menu is exactly its trigger's width.
function getMinWidth(
  width: MenuOverlayWidth,
  triggerWidth: number | null,
  hasMinWidth: boolean,
) {
  const floor = hasMinWidth ? `${pxToRem(MIN_OVERLAY_WIDTH)}rem` : null;
  if (width === "auto") {
    return floor ? `max(${triggerWidth}px, ${floor})` : `${triggerWidth}px`;
  }
  return width === "fit-content" && floor ? floor : undefined;
}

export function getUnmergedPopoverStyles(
  width: MenuOverlayWidth,
  triggerWidth: number | null,
  density: MenuDensity = "default",
  {
    hasMinWidth = false,
  }: {
    /**
     * Whether the surface has the 160px floor. `Menu` does, since it opens
     * from buttons of any width. A field's listbox (`Select`) matches its
     * field instead.
     */
    hasMinWidth?: boolean;
  } = {},
): React.CSSProperties {
  return {
    ...getMenuSizeStyles(density),
    ...getComponentToken(
      "menu",
      "min-width",
      getMinWidth(width, triggerWidth, hasMinWidth),
    ),
    ...getResponsiveValue(
      "menu",
      "width",
      width !== "auto" && width !== "fit-content" ? width : "auto",
    ),
  };
}

export function getAllSelectableItems<T>(state: TreeState<T>): Set<Key> {
  // `selectionManager.isDisabled()` covers both `disabledKeys` and an item's
  // own `isDisabled` prop, as `useMenuItem()` and the keyboard delegate do.
  // `state.disabledKeys` alone misses the prop.
  const isSelectable = (key: Key) =>
    key !== SELECT_ALL_KEY && !state.selectionManager.isDisabled(key);
  return [...state.collection].reduce((acc, item) => {
    if (item.type === "section") {
      [...item.childNodes].forEach((child) => {
        if (isSelectable(child.key)) {
          acc.add(child.key);
        }
      });
    } else if (isSelectable(item.key)) {
      acc.add(item.key);
    }
    return acc;
  }, new Set<Key>());
}

export function filterSelectedKeys(keys: Set<Key>) {
  return new Set([...keys].filter((v) => v !== SELECT_ALL_KEY));
}

export function getFilteredSelectedKeys<T>(state: TreeState<T>) {
  return filterSelectedKeys(state.selectionManager.selectedKeys);
}

export function isSelectAllSelected<T>(state: TreeState<T>) {
  return (
    state.selectionManager.isSelectAll ||
    getFilteredSelectedKeys(state).size === getAllSelectableItems(state).size
  );
}

export function isSelectAllIndeterminate<T>(state: TreeState<T>) {
  return !isSelectAllSelected(state) && getFilteredSelectedKeys(state).size > 0;
}

export function useSelectionCapture() {
  const selectionPendingRef = React.useRef(false);

  const isSelectionPending = useCallback(() => {
    return selectionPendingRef.current === true;
  }, []);

  const markSelectionPending = useCallback(() => {
    selectionPendingRef.current = true;
  }, []);

  const markSelectionStale = useCallback(() => {
    selectionPendingRef.current = false;
  }, []);

  // This effect ensures that keyboard shortcuts (i.e. `cmd + a`) still
  // works with our custom "select all" logic
  useEffect(() => {
    window.addEventListener("keydown", markSelectionPending);
    window.addEventListener("pointerdown", markSelectionStale, {
      capture: true,
    });
    window.addEventListener("keyup", markSelectionStale);
    return () => {
      window.removeEventListener("keydown", markSelectionPending);
      window.removeEventListener("pointerdown", markSelectionStale, {
        capture: true,
      });
      window.removeEventListener("keyup", markSelectionStale);
    };
  }, [markSelectionPending, markSelectionStale]);

  return { isSelectionPending, markSelectionPending, markSelectionStale };
}
