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
  /**
   * Rendered contents of the option. Text is styled and truncated for you.
   * Anything else renders as it is; use `<MultiSelect.OptionText />` for the
   * text inside it.
   */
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
            {typeof children === "string" || typeof children === "number" ? (
              <Text variant={variants.label} truncate>
                {children}
              </Text>
            ) : (
              <span className={styles.optionCustom}>{children}</span>
            )}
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
 * Option text in the menu's style, for options with content of their own,
 * such as an icon beside the text. Options given only text don't need it.
 */
export function MultiSelectDropdownOptionText(props: TextProps) {
  const variants = getMenuTextVariants(useMenuDensity());
  return <Text variant={variants.label} {...props} />;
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
