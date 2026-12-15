import React, { ReactNode, RefObject } from "react";
import {
  ListBox,
  ListBoxItem,
  ListBoxItemProps,
  Popover,
} from "react-aria-components";
import { AsyncListData } from "react-stately";
import { MenuOverlayProps } from "../Menu/MenuOverlay";
import {
  DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
  getMenuPopoverMaxHeight,
  getOverlayOffset,
  getMenuSizeStyles,
  getMenuTextVariants,
  MenuDensity,
  MenuDensityContext,
  useMenuDensity,
} from "../Menu/utilities";
import { Spinner } from "../Spinner";
import { Text, TextProps } from "../Text";
import { useScrollbar } from "../utilities/useScrollbar";
import { Item } from "./MultiSelect";

import styles from "./MultiSelectDropdown.module.scss";

type MultiSelectDropdownProps<T extends object> = {
  children: React.ReactNode | ((item: T) => React.ReactNode);
  isLoading?: AsyncListData<T>["isLoading"];
  maxItemsUntilScroll?: MenuOverlayProps<T>["maxItemsUntilScroll"];
  menuRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLDivElement | null>;
  width: number;
  density?: MenuDensity;
};

type MultiSelectDropdownOptionProps = {
  children: React.ReactNode;
} & ListBoxItemProps;

export function MultiSelectDropdown<T extends Item>(
  props: MultiSelectDropdownProps<T>,
) {
  const {
    children,
    maxItemsUntilScroll = DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
    isLoading,
    triggerRef,
    menuRef,
    width,
    density = "default",
  } = props;

  const style = {
    width,
    ...getMenuSizeStyles(density),
  };

  return (
    <Popover
      isNonModal
      className={styles.popover}
      style={style}
      triggerRef={triggerRef}
      scrollRef={menuRef}
      trigger="ComboBox"
      offset={getOverlayOffset(density)}
      maxHeight={getMenuPopoverMaxHeight({ maxItemsUntilScroll, density })}
    >
      <MenuDensityContext.Provider value={density}>
        {isLoading ? (
          <div className={styles.spinnerContainer}>
            <div className={styles.spinner}>
              <Spinner isIndeterminate aria-label="Loading" size="sm" />
            </div>
          </div>
        ) : (
          <ScrollContainer scrollRef={menuRef}>
            <ListBox
              renderEmptyState={() => (
                <div className={styles.listEmptyState}>
                  <Text variant="subtitle2" color="neutral.400">
                    No results found
                  </Text>
                </div>
              )}
              selectionMode="multiple"
            >
              {children}
            </ListBox>
          </ScrollContainer>
        )}
      </MenuDensityContext.Provider>
    </Popover>
  );
}

export function MultiSelectDropdownOption(
  props: MultiSelectDropdownOptionProps,
) {
  return <ListBoxItem {...props} className={styles.option} />;
}

export function MultiSelectDropdownOptionText(props: TextProps) {
  const variants = getMenuTextVariants(useMenuDensity());
  return <Text variant={variants.label} {...props} />;
}

function ScrollContainer({
  scrollRef,
  children,
}: {
  scrollRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  useScrollbar(scrollRef, "ezui-os-theme-overlay");
  return (
    <div className={styles.menu} ref={scrollRef}>
      {children}
    </div>
  );
}
