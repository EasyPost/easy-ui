import React, { ReactElement, ReactNode, useContext, useMemo } from "react";
import { useMenuTrigger } from "react-aria";
import { useMenuTriggerState } from "react-stately";
import { Button } from "../Button";
import { DropdownButton } from "../DropdownButton";
import { IconButton } from "../IconButton";
import {
  SplitButtonContext,
  SplitButtonMenuTrigger,
} from "../SplitButton/SplitButton";
import { InternalMenuContext } from "./MenuContext";
import { MenuItem } from "./MenuItem";
import { MenuOverlay } from "./MenuOverlay";
import { MenuSection } from "./MenuSection";
import { MenuTrigger } from "./MenuTrigger";
import { MenuSize, getMenuDensity } from "./utilities";
import { useTriggerWidth } from "./useTriggerWidth";

export type MenuProps = {
  /** The trigger and menu to render. */
  children: ReactNode;

  /** Whether the menu is open by default (uncontrolled). */
  defaultOpen?: boolean;

  /** Whether the menu should be disabled, independent from the trigger. */
  isDisabled?: boolean;

  /** Whether the menu is open by default (controlled). */
  isOpen?: boolean;

  /** Handler that is called when the menu's open state changes. */
  onOpenChange?: (isOpen: boolean) => void;

  /**
   * The size of the control that opens the menu. Small controls get compact
   * rows; medium and large get the default rows. When unset, the menu reads
   * the `size` of a `<Button />`, `<IconButton />`, or `<DropdownButton />`
   * inside `<Menu.Trigger />`, falling back to `"md"`. Set it for any other
   * trigger.
   */
  size?: MenuSize;
};

const TRIGGER_SIZES: Record<string, MenuSize> = {
  xs: "sm",
  sm: "sm",
  md: "md",
  lg: "lg",
};

/**
 * The triggers whose `size` is a control size the menu can match. Any other
 * element's `size` may mean something else, such as an avatar's, so it's
 * ignored and the menu needs an explicit `size`.
 */
const SIZED_TRIGGERS: ReadonlySet<unknown> = new Set([
  Button,
  IconButton,
  DropdownButton,
]);

/**
 * The `size` of the Easy UI button inside `<Menu.Trigger />`, so a menu
 * opened from `<DropdownButton size="sm" />` or `<IconButton size="xs" />`
 * comes out compact without repeating the size on the menu. A
 * `<SplitButton.MenuTrigger />` takes its size from its `<SplitButton />`,
 * passed in as `splitButtonSize`.
 */
function getTriggerSize(
  children: ReactNode,
  splitButtonSize: string,
): MenuSize | undefined {
  for (const child of React.Children.toArray(children)) {
    if (React.isValidElement(child) && child.type === MenuTrigger) {
      const trigger = (child as ReactElement<{ children?: ReactNode }>).props
        .children;
      if (
        React.isValidElement(trigger) &&
        trigger.type === SplitButtonMenuTrigger
      ) {
        return TRIGGER_SIZES[splitButtonSize];
      }
      if (React.isValidElement(trigger) && SIZED_TRIGGERS.has(trigger.type)) {
        const size = (trigger.props as { size?: unknown }).size;
        return typeof size === "string" ? TRIGGER_SIZES[size] : undefined;
      }
    }
  }
  return undefined;
}

/**
 * An overlay that presents a list of items that a user can choose to perform
 * an action through a trigger element.
 *
 * @remarks
 * A menu item can be used to perform a single action.
 *
 * A menu must only be placed on a natively focusable HTML element. Good
 * candidates include a `<DropdownButton />`, `<Button />`, or `<IconButton />`.
 *
 * @example
 * _Simple menu:_
 * ```tsx
 * <Menu>
 *   <Menu.Trigger>
 *     <DropdownButton>Click me</DropdownButton>
 *   </Menu.Trigger>
 *   <Menu.Overlay onAction={(key) => {}}>
 *     <Menu.Item key="copy">Copy</Menu.Item>
 *     <Menu.Item key="cut">Cut</Menu.Item>
 *     <Menu.Item key="paste">Paste</Menu.Item>
 *   </Menu.Overlay>
 * </Menu>
 * ```
 *
 * @example
 * _With separated sections:_
 * ```tsx
 * <Menu>
 *   <Menu.Trigger>
 *     <DropdownButton>Click me</DropdownButton>
 *   </Menu.Trigger>
 *   <Menu.Overlay onAction={(key) => {}}>
 *     <Menu.Section>
 *       <Menu.Item key="edit">Edit</Menu.Item>
 *       <Menu.Item key="duplicate">Duplicate</Menu.Item>
 *     </Menu.Section>
 *     <Menu.Section>
 *       <Menu.Item key="copy">Copy</Menu.Item>
 *       <Menu.Item key="cut">Cut</Menu.Item>
 *       <Menu.Item key="paste">Paste</Menu.Item>
 *     </Menu.Section>
 *   </Menu.Overlay>
 * </Menu>
 * ```
 *
 * @example
 * _Sized to its trigger:_
 * ```tsx
 * // Compact rows, read from the trigger's size
 * <Menu>
 *   <Menu.Trigger>
 *     <DropdownButton size="sm">Click me</DropdownButton>
 *   </Menu.Trigger>
 *   <Menu.Overlay onAction={(key) => {}}>
 *     <Menu.Item key="copy">Copy</Menu.Item>
 *   </Menu.Overlay>
 * </Menu>
 * ```
 */
export function Menu(props: MenuProps) {
  const { children, size } = props;
  const { size: splitButtonSize } = useContext(SplitButtonContext);
  const density = getMenuDensity(
    size ?? getTriggerSize(children, splitButtonSize) ?? "md",
  );

  const triggerRef = React.useRef<HTMLElement | null>(null);

  const menuTriggerState = useMenuTriggerState(props);
  const { menuTriggerProps, menuProps: menuPropsFromTrigger } = useMenuTrigger(
    { ...props, type: "menu" },
    menuTriggerState,
    triggerRef,
  );

  const triggerWidth = useTriggerWidth(triggerRef);

  const context = useMemo(() => {
    return {
      density,
      menuPropsFromTrigger,
      menuTriggerProps,
      menuTriggerState,
      triggerRef,
      triggerWidth,
    };
  }, [
    density,
    triggerWidth,
    menuTriggerProps,
    menuPropsFromTrigger,
    menuTriggerState,
  ]);

  return (
    <InternalMenuContext.Provider value={context}>
      {children}
    </InternalMenuContext.Provider>
  );
}

/**
 * Represents the trigger in a `<Menu />`.
 *
 * @remarks
 * Should contain a single natively focusable Easy UI element such as a
 * `<DropdownButton />` or `<Button />`.
 */
Menu.Trigger = MenuTrigger;

/**
 * Represents the overlay in a `<Menu />`.
 *
 * @remarks
 * Should contain `<Menu.Item />`s and `<Menu.Section />`s as
 * immediate children.
 */
Menu.Overlay = MenuOverlay;

/**
 * Represents a section in a `<Menu />`.
 *
 * @remarks
 * Should be used within a `<Menu.Overlay />` component as `<Menu.Section />`.
 */
Menu.Section = MenuSection;

/**
 * Represents an item in a `<Menu />`.
 *
 * @remarks
 * Should be used within a `<Menu.Overlay />` or `<Menu.Section />` component
 * as `<Menu.Item />`.
 */
Menu.Item = MenuItem;
