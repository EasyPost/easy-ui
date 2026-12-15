import { RouterOptions } from "@react-types/shared";
import omit from "lodash/omit";
import React, {
  ComponentPropsWithoutRef,
  ElementType,
  MutableRefObject,
  ReactNode,
} from "react";
import { mergeProps, useMenuItem } from "react-aria";
import { Item, Node, TreeState } from "react-stately";
import CheckIcon from "@easypost/easy-ui-icons/Check";
import { Checkbox } from "../Checkbox";
import { Icon } from "../Icon";
import { Text } from "../Text";
import { IconSymbol, NoInfer } from "../types";
import {
  getMenuTextVariants,
  isSelectAllIndeterminate,
  isSelectAllSelected,
  SELECT_ALL_KEY,
  useMenuDensity,
} from "./utilities";

import styles from "./Menu.module.scss";

export type MenuItemProps = {
  /** An accessibility label for the item. */
  "aria-label"?: string;

  /** Rendered contents of the item or child items. */
  children: ReactNode;

  /**
   * Whether the menu should close when the menu item is selected.
   * @default true
   */
  closeOnSelect?: boolean;

  /**
   * An icon to show before the item's label. When any item in a menu has an
   * icon, items without one indent so every label lines up.
   */
  iconAtStart?: IconSymbol;

  /**
   * Whether the item is disabled. Equivalent to including its key in
   * `disabledKeys` on `<Menu.Overlay />`.
   */
  isDisabled?: boolean;

  /**
   * A plain-text representation of the item's contents, used for typeahead.
   * Defaults to `children` when it's a string. Set it when `children` isn't
   * plain text.
   */
  textValue?: string;

  /** A URL to link to if the menu item should be a link. */
  href?: string;

  /**
   * If `href` is provided, a custom component to render for the link. Useful for
   * framework link components like next/link.
   * @default "a"
   */
  hrefComponent?: ElementType;

  /** If `href` is provided, the relationship between the linked resource and the current page. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel). */
  rel?: string;

  /** If `href` is provided, the target window for the link. */
  target?: string;

  /** If `href` is provided, options for the client-side router set on `<Provider />`. */
  routerOptions?: RouterOptions;

  /**
   * The item's visual treatment. Use `"danger"` for a destructive action,
   * such as deleting something. Its color is a cue, not the whole message, so
   * the label should still say what the action does.
   * @default "default"
   */
  variant?: MenuItemVariant;
};

export type MenuItemVariant = "default" | "danger";

/**
 * @privateRemarks
 * This is what is exposed as `<Menu.Item />`. This is a wrapper around
 * @react-stately's Item collection component to control the props that are
 * allowed for the component.
 */
export function MenuItem<T>(_props: MenuItemProps & NoInfer<T>) {
  return null;
}
Object.assign(MenuItem, Item);

type MenuItemContentProps<T> = {
  item: Node<T>;
  state: TreeState<T>;
};

export function MenuItemContent<T>({ item, state }: MenuItemContentProps<T>) {
  const ref = React.useRef(null);
  const {
    selectionManager: { selectionMode },
  } = state;
  const {
    closeOnSelect,
    href,
    hrefComponent,
    iconAtStart,
    variant = "default",
  } = item.props;
  const { menuItemProps, isFocused, isSelected, isDisabled } = useMenuItem(
    { ...item, closeOnSelect },
    state,
    ref,
  );

  const MenuItemContainer = href
    ? LinkMenuItemContainer
    : StandardMenuItemContainer;

  const props = mergeProps(
    menuItemProps,
    href
      ? omit(item.props, [
          "aria-label",
          "as",
          "children",
          "closeOnSelect",
          "iconAtStart",
          "isDisabled",
          "routerOptions",
          "textValue",
          "variant",
          // a native anchor takes the href `useMenuItem()` resolved through the
          // client-side router, and re-applying the raw one here would undo it.
          // A custom `hrefComponent` keeps the raw value; it resolves its own
          // hrefs and may accept ones only it understands, such as next/link's
          // URL objects. Note that `useMenuItem()` reads the item straight from
          // the collection, so it still hands the click to the provider's
          // `navigate`—pair `hrefComponent` with a router, not instead of one
          ...(hrefComponent ? [] : ["href"]),
        ])
      : item.key === SELECT_ALL_KEY
        ? { "aria-checked": isSelectAllSelected(state) }
        : {},
  );

  return (
    <MenuItemContainer
      {...props}
      itemRef={ref}
      className={styles.item}
      data-is-disabled={isDisabled}
      data-is-focused={isFocused}
      data-variant={variant}
      data-is-selected={
        item.key === SELECT_ALL_KEY ? isSelectAllSelected(state) : isSelected
      }
    >
      <div className={styles.itemContent}>
        {selectionMode !== "multiple" ? (
          <MenuItemLabel
            iconAtStart={iconAtStart}
            isChecked={selectionMode === "single" ? isSelected : undefined}
          >
            {item.rendered}
          </MenuItemLabel>
        ) : (
          <Checkbox
            isDisabled={isDisabled}
            isIndeterminate={
              item.key === SELECT_ALL_KEY
                ? isSelectAllIndeterminate(state)
                : undefined
            }
            isSelected={
              item.key === SELECT_ALL_KEY
                ? isSelectAllSelected(state)
                : isSelected
            }
          >
            <MenuItemLabel iconAtStart={iconAtStart} isCheckboxLabel>
              {item.rendered}
            </MenuItemLabel>
          </Checkbox>
        )}
      </div>
    </MenuItemContainer>
  );
}

type MenuItemLabelProps = {
  children: ReactNode;
  iconAtStart?: IconSymbol;
  /** A checkbox styles its own label text, so it gets no `<Text />`. */
  isCheckboxLabel?: boolean;
  /**
   * In single selection, whether this is the chosen item, marked with a check
   * at its end. Every item in single selection keeps the check's space, so
   * the menu's width and labels' truncation don't depend on the choice.
   * Left out of other selection modes.
   */
  isChecked?: boolean;
};

// An item's label, with its icon ahead of it. The icon is decorative—the
// label names the item—and takes the item's text color, disabled included.
function MenuItemLabel({
  children,
  iconAtStart,
  isCheckboxLabel = false,
  isChecked,
}: MenuItemLabelProps) {
  const density = useMenuDensity();
  const text = isCheckboxLabel ? (
    children
  ) : (
    <Text variant={getMenuTextVariants(density).label} truncate>
      {children}
    </Text>
  );
  return (
    <span className={styles.itemLabel}>
      {iconAtStart && (
        <span className={styles.itemIcon}>
          <Icon
            symbol={iconAtStart}
            size={density === "compact" ? "xs" : "sm"}
          />
        </span>
      )}
      {text}
      {isChecked !== undefined && (
        <span className={styles.itemCheck}>
          {isChecked && <Icon symbol={CheckIcon} size="sm" />}
        </span>
      )}
    </span>
  );
}

type ContainerProps = ComponentPropsWithoutRef<ElementType> & {
  itemRef: MutableRefObject<null>;
  hrefComponent?: ElementType;
};

function StandardMenuItemContainer({ itemRef, ...props }: ContainerProps) {
  return <li ref={itemRef} {...props} />;
}

function LinkMenuItemContainer({
  itemRef,
  hrefComponent: Component = "a",
  ...props
}: ContainerProps) {
  return (
    <li role="none">
      <Component ref={itemRef} {...props} />
    </li>
  );
}
