import ExpandMoreIcon400 from "@easypost/easy-ui-icons/ExpandMore400";
import React, { KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { Key, useFilter, useFocusWithin, VisuallyHidden } from "react-aria";
import { Button, ComboBox, ComboBoxProps, Input } from "react-aria-components";
import { AsyncListData, useAsyncList, useListData } from "react-stately";
import { Icon } from "../Icon";
import { mapIconSize } from "../InputField/utilities";
import { MenuOverlayProps } from "../Menu/MenuOverlay";
import {
  DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
  getMenuDensity,
} from "../Menu/utilities";
import { PillGroup, PillProps, PillBackground } from "../PillGroup";
import { IconSymbol } from "../types";
import {
  classNames,
  getComponentThemeToken,
  variationName,
} from "../utilities/css";
import {
  MultiSelectDropdown,
  MultiSelectDropdownOption,
  MultiSelectDropdownOptionText,
} from "./MultiSelectDropdown";
import { useElementWidth } from "./utilities";

import styles from "./MultiSelect.module.scss";
import { Text } from "../Text";

export type Item = { key: Key } & PillProps;

export type MultiSelectSize = "sm" | "md" | "lg";

export type MultiSelectProps<T extends object> = {
  /**
   * The children to render inside the multi-select component. This can either be a direct
   * React node or a function that takes an item from the provided collection and returns a React node.
   */
  children: React.ReactNode | ((item: T) => React.ReactNode);

  /**
   * A list of keys representing disabled items in the dropdown. These items will be
   * non-selectable in the multi-select input.
   */
  disabledKeys?: ComboBoxProps<T>["disabledKeys"];

  /**
   * The list of items to display in the dropdown. These items are typically passed down
   * from a ComboBox component and represent the available options for selection.
   */
  dropdownItems: ComboBoxProps<T>["items"];

  /**
   * Left aligned icon on the multi-select field.
   */
  iconAtStart?: IconSymbol;

  /**
   * The current input value in the multi-select input field. This is used to filter or search
   * for items within the dropdown list.
   */
  inputValue: ComboBoxProps<T>["inputValue"];

  /**
   * A boolean flag that indicates whether the dropdown is in a loading state.
   * When true, the dropdown will display a loading spinner or indicator.
   */
  isLoading?: AsyncListData<T>["isLoading"];

  /**
   * The maximum number of items to show before the dropdown becomes scrollable.
   * This value is passed down from the MenuOverlay component and controls the
   * appearance of the dropdown when there are too many items to display.
   */
  maxItemsUntilScroll?: MenuOverlayProps<T>["maxItemsUntilScroll"];

  /**
   * Handler that is triggered whenever the input value changes. It is typically used to
   * filter or update the available dropdown items based on the input.
   */
  onInputChange: ComboBoxProps<T>["onInputChange"];

  /**
   * A callback handler that is invoked when the selection changes. It receives the updated
   * list of selected items and is typically used to manage state or trigger other side effects.
   */
  onSelectionChange: (items: T[]) => void;

  /**
   * Placeholder text that appears when no items are selected in the multi-select input.
   */
  placeholder?: string;

  /**
   * Function that renders a "pill" or tag-like element for each selected item in the multi-select.
   * This is useful for custom rendering of selected items.
   */
  renderPill: (item: T) => React.ReactNode;

  /**
   * The currently selected items in the collection. This is a controlled value that reflects
   * the currently selected items.
   */
  selectedItems: T[];

  /**
   * Size affects the overall size of the multi-select field, and it also
   * influences the size of the selected item pills.
   * @default md
   */
  size?: MultiSelectSize;

  /**
   * The background of individual pills. Maps to token theme colors.
   */
  pillBackground?: PillBackground;

  /**
   * Whether or not individual pills have a border.
   *
   * @default false
   */
  isPillBorderless?: boolean;

  /**
   * What happens to selected pills that don't fit. `wrap` grows the field
   * onto more lines. `collapse` keeps it to one line, with a "+N" pill for
   * the rest, and opens it out over the content below while it has focus, so
   * the layout around it never moves—such as a filter in a `Toolbar`.
   *
   * @default wrap
   */
  pillOverflow?: "wrap" | "collapse";
};

/**
 * An input and dropdown that allows users to select multiple options from a list.
 *
 * @privateRemarks
 * Some inspiration from
 * https://github.com/irsyadadl/justd/blob/2.x/components/ui/multiple-select.tsx
 * Note that there are some limitations to this component until React Aria
 * builds a dedicated component:
 * https://github.com/adobe/react-spectrum/issues/2140
 *
 * @example
 * _Sync list:_
 * ```tsx
 * const [selectedItems, setSelectedItems] = React.useState<Item[]>([]);
 * const { contains } = useFilter({ sensitivity: "base" });
 * const filter = useCallback(
 *   (item: Item, filterText: string) => contains(item.label, filterText),
 *   [contains],
 * );
 * const list = useListData<Item>({
 *   initialSelectedKeys: [],
 *   initialItems: [{ key: 1, label: "Apple" }, { key: 2, label: "Banana" }],
 *   filter,
 * });
 *
 * <MultiSelect
 *   isLoading={list.isLoading}
 *   dropdownItems={list.items}
 *   inputValue={list.filterText}
 *   onInputChange={list.setFilterText}
 *   disabledKeys={selectedItems.map((item) => item.key)}
 *   selectedItems={selectedItems}
 *   onSelectionChange={setSelectedItems}
 *   placeholder="Select a fruit"
 *   maxItemsUntilScroll={10}
 *   renderPill={(item) => (
 *     <MultiSelect.Pill label={item.label} />
 *   )}
 * >
 *   {(item) => (
 *     <MultiSelect.Option textValue={item.label}>
 *       <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
 *     </MultiSelect.Option>
 *   )}
 * </MultiSelect>
 * ```
 */
export function MultiSelect<T extends Item>(props: MultiSelectProps<T>) {
  const {
    children,
    disabledKeys,
    dropdownItems = [],
    iconAtStart,
    inputValue,
    isLoading,
    maxItemsUntilScroll = DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
    onInputChange = () => {},
    onSelectionChange,
    placeholder,
    renderPill,
    selectedItems,
    size = "md",
    pillBackground,
    isPillBorderless,
    pillOverflow = "wrap",
  } = props;

  const isCollapsing = pillOverflow === "collapse";
  const [isFocused, setIsFocused] = useState(false);
  const { focusWithinProps } = useFocusWithin({
    onFocusWithinChange: setIsFocused,
  });
  const isOpenedOut = isCollapsing && isFocused;
  const [hiddenCount, setHiddenCount] = useState(0);
  const [isTallerThanRest, setIsTallerThanRest] = useState(false);
  const isOverlaying = isOpenedOut && isTallerThanRest;
  // The field's one-line height, held by its frame while it's opened out.
  const [restHeight, setRestHeight] = useState<number | undefined>(undefined);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const clearComboBoxButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // ComboBox needs a temporary selected key to handle changes properly
  const [tempSelectedKey, setTempSelectedKey] = useState<Key | null>(null);

  const rootWidth = useElementWidth(rootRef);

  // `pillOverflow="collapse"` at rest: show the pills that fit on one line
  // beside the input, and count the rest in a "+N" pill. Measured whenever
  // the field resizes or its pills change. Opened out, every pill shows.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (
      !isCollapsing ||
      isFocused ||
      !root ||
      typeof ResizeObserver === "undefined"
    ) {
      return;
    }
    const measure = () => {
      const pills = Array.from(
        root.querySelectorAll<HTMLElement>(PILL_SELECTOR),
      );
      pills.forEach((pill) => pill.removeAttribute(COLLAPSED_ATTRIBUTE));
      const count = countPillsThatFit(root, pills);
      pills
        .slice(count)
        .forEach((pill) => pill.setAttribute(COLLAPSED_ATTRIBUTE, ""));
      setHiddenCount(pills.length - count);
      setRestHeight(root.offsetHeight);
      // Measuring adds and removes a copy of the "+N" pill; those aren't
      // changes to the field, so drop them rather than measure again.
      mutationObserver?.takeRecords();
    };
    // Called once on observing, before the first paint.
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(root);
    let mutationObserver: MutationObserver | undefined = new MutationObserver(
      measure,
    );
    mutationObserver.observe(root, { childList: true, subtree: true });
    return () => {
      resizeObserver.disconnect();
      mutationObserver?.disconnect();
      mutationObserver = undefined;
    };
  }, [isCollapsing, isFocused]);

  // Opened out, the field overlays what's below it once it grows past its one
  // line, and takes a popup's corners and shadow while it does.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!isOpenedOut || !root || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(() =>
      setIsTallerThanRest(root.offsetHeight > (restHeight ?? 0) + 1),
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [isOpenedOut, restHeight]);

  const onRemoveSelectedItem = (keys: Set<Key>) => {
    const key = keys.values().next().value;
    if (key) {
      onSelectionChange(selectedItems.filter((k) => k.key !== key));
      onInputChange("");
      setTempSelectedKey(null);
    }
  };

  const onComboBoxSelectionChange = (key: Key | null) => {
    if (!key) {
      return;
    }

    const item = [...dropdownItems].find((i) => i.key === key);
    if (!item) {
      return;
    }

    if (!selectedItems.map((i) => i.key).includes(key)) {
      onSelectionChange([...selectedItems, item]);
      setTempSelectedKey(key);
    }

    onInputChange("");
  };

  const onComboBoxInputChange = (value: string) => {
    onInputChange(value);
    setTempSelectedKey((prevSelectedKey) =>
      value === "" ? null : prevSelectedKey,
    );
  };

  const onComboBoxInputKeyDownCapture = (
    e: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && inputValue === "") {
      if (selectedItems.length === 0) {
        return;
      }

      if (selectedItems.length > 0) {
        const endItem = selectedItems[selectedItems.length - 1];
        onSelectionChange(selectedItems.filter((k) => k.key !== endItem.key));
      }

      onInputChange("");
      setTempSelectedKey(null);
    }
  };

  const onComboBoxInputBlur = () => {
    onInputChange("");
    setTempSelectedKey(null);
  };

  const field = (
    <div
      ref={rootRef}
      {...(isCollapsing ? focusWithinProps : {})}
      // Collapsed, the input may be only a sliver beside the pills, so a
      // press anywhere on the field but a pill's remove button focuses it.
      onMouseDown={
        isCollapsing && !isFocused
          ? (e) => {
              const target = e.target as HTMLElement;
              if (target.closest("button, input")) {
                return;
              }
              e.preventDefault();
              rootRef.current?.querySelector("input")?.focus();
            }
          : undefined
      }
      className={classNames(
        styles.MultiSelect,
        styles[variationName("size", size)],
        isCollapsing && styles.collapse,
        isOpenedOut && styles.openedOut,
        isOverlaying && styles.overlaying,
      )}
      data-pill-overlay={isOverlaying || undefined}
    >
      {iconAtStart && (
        <span className={styles.iconAtStart}>
          <Icon symbol={iconAtStart} size={mapIconSize(size)} />
        </span>
      )}
      {selectedItems.length > 0 ? (
        <PillGroup
          items={selectedItems}
          horizontalStackContainerProps={{ gap: "1" }}
          onRemove={onRemoveSelectedItem}
          label="Selected items"
          background={pillBackground}
          isBorderless={isPillBorderless}
          size={size === "sm" ? "sm" : "md"}
          isFlattened
        >
          {renderPill}
        </PillGroup>
      ) : (
        <VisuallyHidden>
          <Text>No selected items</Text>
        </VisuallyHidden>
      )}
      {isCollapsing && selectedItems.length > 0 && (
        // Always rendered while collapsing, so it can be measured; hidden
        // and out of the flow when nothing's collapsed. Pressing it, like the
        // rest of the field, opens the field out to show every pill.
        // Styled as one of the pills: their background, border, and text.
        <span
          className={classNames(
            styles.overflowCount,
            isPillBorderless && styles.overflowCountBorderless,
          )}
          style={
            getComponentThemeToken(
              "pill",
              "background",
              "color",
              pillBackground,
            ) as React.CSSProperties
          }
          data-empty={hiddenCount === 0 || undefined}
          aria-hidden={hiddenCount === 0 || undefined}
        >
          <Text
            color="primary.800"
            variant={size === "sm" ? "caption" : "subtitle2"}
          >
            +{hiddenCount}
          </Text>
          <Text visuallyHidden> more selected</Text>
        </span>
      )}
      <div className={styles.comboBoxContainer}>
        <ComboBox
          className={styles.comboBox}
          menuTrigger="focus"
          allowsEmptyCollection
          aria-label="Available items"
          selectedKey={tempSelectedKey}
          onSelectionChange={onComboBoxSelectionChange}
          items={dropdownItems}
          inputValue={inputValue}
          onInputChange={onComboBoxInputChange}
          disabledKeys={disabledKeys}
        >
          <div
            className={classNames(
              styles.inputContainer,
              selectedItems.length > 0 && styles.inputContainerAfterPills,
            )}
          >
            <Input
              placeholder={placeholder}
              className={styles.input}
              onBlur={onComboBoxInputBlur}
              onKeyDownCapture={onComboBoxInputKeyDownCapture}
            />
            <VisuallyHidden>
              <Button
                type="button"
                slot="remove"
                aria-label="Clear"
                ref={clearComboBoxButtonRef}
              />
            </VisuallyHidden>
          </div>
          <MultiSelectDropdown
            triggerRef={rootRef}
            menuRef={menuRef}
            maxItemsUntilScroll={maxItemsUntilScroll}
            isLoading={isLoading}
            width={rootWidth}
            density={getMenuDensity(size)}
          >
            {children}
          </MultiSelectDropdown>
        </ComboBox>
        <button
          type="button"
          className={styles.dropdownArrowButton}
          onClick={() => clearComboBoxButtonRef.current?.click()}
          tabIndex={-1}
        >
          <Text visuallyHidden>Open dropdown</Text>
          <Icon symbol={ExpandMoreIcon400} size={mapIconSize(size)} />
        </button>
      </div>
    </div>
  );

  if (!isCollapsing) {
    return field;
  }

  // Opened out, the field lifts out of the flow to grow over what's below,
  // and its frame holds the one-line height so the layout doesn't move.
  return (
    <div
      className={styles.collapseFrame}
      style={isOpenedOut ? { minHeight: restHeight } : undefined}
    >
      {field}
    </div>
  );
}

const PILL_SELECTOR = "[role='row']";
const COLLAPSED_ATTRIBUTE = "data-collapsed";

/**
 * How many of a collapsing field's pills fit on its one line, beside its
 * icon and its input at the input's narrowest. Leaves room for the "+N" pill
 * when they don't all fit, at the width it will have with the count it will
 * show, not the one it shows now: "+12" is wider than "+0".
 */
function countPillsThatFit(root: HTMLElement, pills: HTMLElement[]) {
  const style = getComputedStyle(root);
  const gap = parseFloat(style.columnGap) || 0;
  let available =
    root.clientWidth -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight);

  const icon = root.querySelector<HTMLElement>(`.${styles.iconAtStart}`);
  if (icon) {
    available -= icon.offsetWidth + gap;
  }
  const input = root.querySelector<HTMLElement>("input");
  const arrow = root.querySelector<HTMLElement>(
    `.${styles.dropdownArrowButton}`,
  );
  available -=
    (input ? parseFloat(getComputedStyle(input).minWidth) || 0 : 0) +
    (arrow?.offsetWidth ?? 0);

  const widths = pills.map((pill) => pill.getBoundingClientRect().width + gap);
  const total = widths.reduce((sum, width) => sum + width, 0);
  if (total <= available) {
    return pills.length;
  }

  const counter = root.querySelector<HTMLElement>(`.${styles.overflowCount}`);
  // The most pills that fit with the counter beside them, from the most down,
  // since showing fewer pills only makes the counter's number bigger.
  let used = widths.reduce((sum, width) => sum + width, 0);
  for (let count = pills.length - 1; count >= 0; count--) {
    used -= widths[count];
    const counterWidth = counter
      ? measureCounter(counter, pills.length - count)
      : 0;
    if (used + counterWidth + gap <= available) {
      return count;
    }
  }
  return 0;
}

/**
 * The width of a "+N" pill showing `hidden`. Measures a hidden copy, since
 * the pill itself still shows the last count, and changing its text would
 * leave React's copy of it out of date.
 */
function measureCounter(counter: HTMLElement, hidden: number) {
  const copy = counter.cloneNode(true) as HTMLElement;
  copy.setAttribute("data-empty", "");
  copy.setAttribute("aria-hidden", "true");
  const number = copy.firstElementChild;
  if (number) {
    number.textContent = `+${hidden}`;
  }
  counter.after(copy);
  const width = copy.offsetWidth;
  copy.remove();
  return width;
}

/**
 * Represents a selected item as pill in a `<MultiSelect />`.
 */
MultiSelect.Pill = PillGroup.Pill;

/**
 * Represents a dropdown option in a `<MultiSelect />`.
 */
MultiSelect.Option = MultiSelectDropdownOption;

/**
 * Represents the default text in a dropdown option in a `<MultiSelect />`.
 */
MultiSelect.OptionText = MultiSelectDropdownOptionText;

export { useAsyncList, useFilter, useListData };
export type { Key };
