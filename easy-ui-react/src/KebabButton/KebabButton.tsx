import React from "react";
import MoreHorizBoldIcon from "@easypost/easy-ui-icons/MoreHorizBold";
import { AriaButtonProps } from "react-aria";
import { IconButton, IconButtonSize } from "../IconButton";
import { RouterLinkProps } from "../utilities/router";

export type KebabButtonSize = IconButtonSize;

export type KebabButtonProps = AriaButtonProps &
  RouterLinkProps & {
    /** Optional custom accessibility label describing the action. */
    accessibilityLabel?: string;
    /**
     * Button size, the same square as `<IconButton />` of that size: 24px
     * (`xs`), 32px (`sm`), 40px (`md`), or 48px (`lg`). A `<Menu />` reads
     * an explicit `size`, so `size="xs"` or `"sm"` opens compact rows; left
     * unset, the menu keeps its default rows.
     * @default "xs"
     */
    size?: KebabButtonSize;
  };

/**
 * Typically used as a trigger to display a set of options
 * for the user to choose from.
 *
 * @remarks
 * Can be used alongside Easy UI's `<Menu />` as the trigger
 * element. It's a ghost `<IconButton />` in the `support` color, the quiet
 * one Easy UI uses for dismiss buttons, with three horizontal dots, drawn
 * heavier than the Material Symbols glyph so they stay legible at the
 * default 24px size, and it looks and behaves like any other ghost
 * `<IconButton />`.
 *
 * @example
 * ```tsx
 * import { KebabButton } from "@easypost/easy-ui/KebabButton";
 * import { Menu } from "@easypost/easy-ui/Menu";
 *
 * export function Component() {
 *   return (
 *     <Menu>
 *       <Menu.Trigger>
 *         <KebabButton accessibilityLabel="Shipment actions" />
 *       </Menu.Trigger>
 *       <Menu.Overlay onAction={(key) => alert(key)}>
 *         <Menu.Item key="edit">Edit</Menu.Item>
 *         <Menu.Item key="delete">Delete</Menu.Item>
 *       </Menu.Overlay>
 *     </Menu>
 *   );
 * }
 * ```
 */
export const KebabButton = React.forwardRef<null, KebabButtonProps>(
  (props, inRef) => {
    const { accessibilityLabel = "Actions", size = "xs", ...restProps } = props;

    return (
      <IconButton
        ref={inRef}
        icon={MoreHorizBoldIcon}
        accessibilityLabel={accessibilityLabel}
        variant="ghost"
        color="support"
        size={size}
        {...restProps}
      />
    );
  },
);

KebabButton.displayName = "KebabButton";
