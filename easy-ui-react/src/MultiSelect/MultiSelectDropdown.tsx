import CheckIcon from "@easypost/easy-ui-icons/Check";
import React, { ReactNode, RefObject } from "react";
import { Key, ListBox, ListBoxItem, Popover } from "react-aria-components";
import { AsyncListData } from "react-stately";
import { Icon } from "../Icon";
import { MenuOverlayProps } from "../Menu/MenuOverlay";
import {
  DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
  getMenuPopoverMaxHeight,
  getMenuSizeStyles,
  getMenuTextVariants,
  getOverlayOffset,
  MenuDensity,
  MenuDensityContext,
  OVERLAY_PADDING_FROM_CONTAINER,
  useMenuDensity,
} from "../Menu/utilities";
import { Spinner } from "../Spinner";
import { Text, TextProps } from "../Text";
import { IconSymbol } from "../types";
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

/**
 * The list of options under a `<MultiSelect />`. The same surface, options,
 * and sizing as `<ComboBox />` and `<Select />`, with a check on each
 * selected option.
 */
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
      className={styles.popover}
      style={style}
      triggerRef={triggerRef}
      offset={getOverlayOffset(density)}
      containerPadding={OVERLAY_PADDING_FROM_CONTAINER}
    >
      <MenuDensityContext.Provider value={density}>
        <ScrollContainer
          scrollRef={menuRef}
          maxItemsUntilScroll={maxItemsUntilScroll}
          density={density}
        >
          {isLoading ? (
            <div className={styles.listState}>
              <Spinner isIndeterminate aria-label="Loading" size="sm" />
            </div>
          ) : (
            <ListBox
              className={styles.listbox}
              renderEmptyState={() => (
                <div className={styles.listState}>
                  <Text variant="subtitle2" color="neutral.400">
                    No results found
                  </Text>
                </div>
              )}
            >
              {children}
            </ListBox>
          )}
        </ScrollContainer>
      </MenuDensityContext.Provider>
    </Popover>
  );
}

export type MultiSelectOptionProps = {
  /**
   * The option's unique key. Not needed when options are rendered from
   * `dropdownItems`, which carry their own `key`.
   */
  id?: Key;
  /** An accessibility label for the option. */
  "aria-label"?: string;
  /** Rendered contents of the option. */
  children: ReactNode;
  /** Secondary text shown under the main option text. */
  description?: ReactNode;
  /** Icon shown ahead of the option's text. */
  iconAtStart?: IconSymbol;
  /**
   * Plain text value of the option, for accessibility. Defaults to
   * `children` when it's a string.
   */
  textValue?: string;
  /**
   * Whether the option is disabled.
   * @default false
   */
  isDisabled?: boolean;
};

export function MultiSelectDropdownOption(props: MultiSelectOptionProps) {
  const { children, description, iconAtStart, textValue, ...optionProps } =
    props;
  const density = useMenuDensity();
  const variants = getMenuTextVariants(density);
  return (
    <ListBoxItem
      {...optionProps}
      textValue={
        textValue ?? (typeof children === "string" ? children : undefined)
      }
      className={styles.option}
    >
      {({ isSelected }) => (
        <div className={styles.optionContent}>
          <span className={styles.optionLabel}>
            {iconAtStart && (
              <span className={styles.optionIcon}>
                <Icon
                  symbol={iconAtStart}
                  size={density === "compact" ? "xs" : "sm"}
                />
              </span>
            )}
            <Text variant={variants.label} truncate>
              {children}
            </Text>
            <span className={styles.optionCheck}>
              {isSelected && <Icon symbol={CheckIcon} size="sm" />}
            </span>
          </span>
          {description && (
            <span className={styles.optionDescription}>
              <Text variant={variants.description} color="neutral.600" truncate>
                {description}
              </Text>
            </span>
          )}
        </div>
      )}
    </ListBoxItem>
  );
}

/**
 * @deprecated `<MultiSelect.Option />` styles its own text now; pass the text
 * to it directly. This renders its children as they are.
 */
export function MultiSelectDropdownOptionText({ children }: TextProps) {
  return <>{children}</>;
}

function ScrollContainer({
  scrollRef,
  maxItemsUntilScroll,
  density,
  children,
}: {
  scrollRef: RefObject<HTMLDivElement | null>;
  maxItemsUntilScroll: number;
  density: MenuDensity;
  children: ReactNode;
}) {
  useScrollbar(scrollRef, "ezui-os-theme-overlay");
  return (
    <div
      className={styles.scrollContainer}
      ref={scrollRef}
      style={{
        maxHeight: getMenuPopoverMaxHeight({ maxItemsUntilScroll, density }),
      }}
    >
      {children}
    </div>
  );
}
