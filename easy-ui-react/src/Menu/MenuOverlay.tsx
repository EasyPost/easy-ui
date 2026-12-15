import { useEnterAnimation, useExitAnimation } from "@react-aria/utils";
import { CollectionChildren } from "@react-types/shared";
import noop from "lodash/noop";
import React, { useCallback } from "react";
import {
  DismissButton,
  Overlay,
  Placement,
  mergeProps,
  useMenu,
  usePopover,
  Key,
} from "react-aria";
import { useTreeState, Selection, SelectionMode } from "react-stately";
import { ResponsiveProp } from "../utilities/css";
import { useScrollbar } from "../utilities/useScrollbar";
import { useInternalMenuContext } from "./MenuContext";
import { MenuItemContent } from "./MenuItem";
import { MenuSectionContent } from "./MenuSection";
import {
  DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
  DEFAULT_PLACEMENT,
  DEFAULT_WIDTH,
  MenuDensityContext,
  OVERLAY_PADDING_FROM_CONTAINER,
  SELECT_ALL_KEY,
  filterSelectedKeys,
  getMenuPopoverMaxHeight,
  getOverlayOffset,
  getPopupTransitionAttributes,
  getUnmergedPopoverStyles,
  isSelectAllSelected,
  useOpenCount,
  useSelectionCapture,
} from "./utilities";

import styles from "./Menu.module.scss";

export type MenuOverlayWidth =
  "auto" | "fit-content" | ResponsiveProp<string | number>;

export type MenuOverlayProps<T> = {
  /** The contents of the menu. */
  children: CollectionChildren<T>;

  /**
   * The initial selected keys in the collection (uncontrolled).
   */
  defaultSelectedKeys?: "all" | Iterable<Key>;

  /** The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. */
  disabledKeys?: Iterable<Key>;

  /** Number of menu items to show before menu scrolls. */
  maxItemsUntilScroll?: number;

  /** Handler that is called when an item is selected. */
  onAction?: (key: Key) => void;

  /** Handler that is called when the menu should close after selecting an item. */
  onClose?: () => void;

  /**
   * The placement of the element with respect to its anchor element.
   * @default bottom
   */
  placement?: Placement;

  /**
   * The width of the menu overlay.
   * @default auto
   */
  width?: MenuOverlayWidth;

  /**
   * The type of selection that is allowed in the collection. `"none"` makes
   * items plain actions. `"single"` makes them a choice of one, marking the
   * chosen item with a check and closing the menu on a choice. `"multiple"`
   * gives each item a checkbox and keeps the menu open.
   * @default "none"
   */
  selectionMode?: SelectionMode;

  /**
   * The currently selected keys in the collection (controlled).
   */
  selectedKeys?: "all" | Iterable<Key>;

  /**
   * Handler that is called when the selection changes.
   */
  onSelectionChange?: (keys: Selection) => void;
};

export function MenuOverlay<T extends object>(props: MenuOverlayProps<T>) {
  const { menuTriggerState, triggerWidth } = useInternalMenuContext();
  const popoverRef = React.useRef<HTMLDivElement>(null);
  // Keeps the menu mounted while its closing animation plays.
  const isExiting = useExitAnimation(popoverRef, menuTriggerState.isOpen);
  const openCount = useOpenCount(menuTriggerState.isOpen);
  if ((!menuTriggerState.isOpen && !isExiting) || triggerWidth === null) {
    return null;
  }
  return (
    <MenuOverlayContent
      key={openCount}
      {...props}
      popoverRef={popoverRef}
      isExiting={isExiting}
    />
  );
}

type MenuOverlayContentProps<T> = MenuOverlayProps<T> & {
  popoverRef: React.RefObject<HTMLDivElement | null>;
  isExiting: boolean;
};

function MenuOverlayContent<T extends object>(
  props: MenuOverlayContentProps<T>,
) {
  const {
    children,
    defaultSelectedKeys,
    disabledKeys,
    maxItemsUntilScroll = DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
    onAction = noop,
    onClose,
    placement = DEFAULT_PLACEMENT,
    width = DEFAULT_WIDTH,
    selectionMode,
    onSelectionChange = noop,
    selectedKeys,
    popoverRef,
    isExiting,
  } = props;

  const menuRef = React.useRef(null);

  const { isSelectionPending, markSelectionPending, markSelectionStale } =
    useSelectionCapture();
  const {
    density: triggerDensity,
    menuTriggerState,
    triggerRef,
    triggerWidth,
    menuPropsFromTrigger,
  } = useInternalMenuContext();
  // A multiple-selection item is a `<Checkbox />`, which has no compact size:
  // its 24px label won't fit a 28px compact row, so these menus keep the
  // default rows whatever their trigger's size.
  const density = selectionMode === "multiple" ? "default" : triggerDensity;

  const {
    popoverProps,
    underlayProps,
    placement: resolvedPlacement,
  } = usePopover(
    {
      containerPadding: OVERLAY_PADDING_FROM_CONTAINER,
      maxHeight: getMenuPopoverMaxHeight({ maxItemsUntilScroll, density }),
      offset: getOverlayOffset(density),
      placement,
      popoverRef,
      scrollRef: menuRef,
      triggerRef,
    },
    menuTriggerState,
  );
  // Holds the menu hidden until it's positioned, then plays its opening.
  const isEntering = useEnterAnimation(popoverRef, !!resolvedPlacement);

  // Override the onSelectionChange handler to handle custom
  // "Select all" behavior.
  const handleSelectionChange = useCallback(
    (keys: Selection) => {
      if (!isSelectionPending()) {
        return;
      }
      onSelectionChange(keys === "all" ? keys : filterSelectedKeys(keys));
      markSelectionStale();
    },
    [isSelectionPending, markSelectionStale, onSelectionChange],
  );

  const menuTreeState = useTreeState({
    children,
    defaultSelectedKeys,
    disabledKeys,
    selectionMode,
    selectedKeys,
    onSelectionChange: handleSelectionChange,
  });

  // Override the onAction handler to handle custom "Select all" behavior.
  const handleAction = useCallback(
    (key: Key) => {
      markSelectionPending();
      if (key === SELECT_ALL_KEY && isSelectAllSelected(menuTreeState)) {
        menuTreeState.selectionManager.clearSelection();
      } else if (key === SELECT_ALL_KEY) {
        menuTreeState.selectionManager.selectAll();
      } else {
        menuTreeState.selectionManager.toggleSelection(key);
      }
      onAction(key);
    },
    [markSelectionPending, menuTreeState, onAction],
  );

  const { menuProps } = useMenu(
    mergeProps(
      { disabledKeys, onAction: handleAction, onClose },
      menuPropsFromTrigger,
    ),
    menuTreeState,
    menuRef,
  );

  useScrollbar(menuRef, "ezui-os-theme-overlay");

  const style = {
    ...popoverProps.style,
    ...getUnmergedPopoverStyles(width, triggerWidth, density, {
      hasMinWidth: true,
    }),
  } as React.CSSProperties;

  return (
    <Overlay isExiting={isExiting}>
      {/* Gone while closing, so the page takes clicks again right away. */}
      {!isExiting && <div {...underlayProps} className={styles.underlay} />}
      <div
        {...mergeProps(popoverProps, { style })}
        ref={popoverRef}
        className={styles.root}
        {...getPopupTransitionAttributes({
          placement: resolvedPlacement,
          isEntering,
          isExiting,
        })}
      >
        <DismissButton onDismiss={menuTriggerState.close} />
        <div
          {...menuProps}
          ref={menuRef}
          className={styles.menu}
          data-width={width}
          data-max-items-until-scroll={maxItemsUntilScroll}
          data-overlayscrollbars-initialize
        >
          <MenuDensityContext.Provider value={density}>
            <ul className={styles.menuList}>
              {[...menuTreeState.collection].map((item) => {
                return item.type === "section" ? (
                  <MenuSectionContent
                    key={item.key}
                    section={item}
                    state={menuTreeState}
                  />
                ) : (
                  <MenuItemContent
                    key={item.key}
                    item={item}
                    state={menuTreeState}
                  />
                );
              })}
            </ul>
          </MenuDensityContext.Provider>
        </div>
        <DismissButton onDismiss={menuTriggerState.close} />
      </div>
    </Overlay>
  );
}
