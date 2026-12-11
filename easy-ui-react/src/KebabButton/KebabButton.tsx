import React from "react";
import MoreHorizBoldIcon from "@easypost/easy-ui-icons/MoreHorizBold";
import { AriaButtonProps } from "react-aria";
import { IconButton, IconButtonProps, IconButtonSize } from "../IconButton";
import { RouterLinkProps } from "../utilities/router";
import styles from "./KebabButton.module.scss";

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

// `IconButton` takes a `className` from Easy UI components built on it, but
// doesn't advertise one to consumers.
const BaseIconButton = IconButton as React.ForwardRefExoticComponent<
  IconButtonProps & { className?: string } & React.RefAttributes<null>
>;

/**
 * Typically used as a trigger to display a set of options
 * for the user to choose from.
 *
 * @remarks
 * Can be used alongside Easy UI's `<Menu />` as the trigger
 * element. Renders a ghost `<IconButton />` with three horizontal dots,
 * drawn heavier than the Material Symbols glyph so they stay legible at
 * the default 24px size.
 */
export const KebabButton = React.forwardRef<null, KebabButtonProps>(
  (props, inRef) => {
    const { accessibilityLabel = "Actions", size = "xs", ...restProps } = props;

    return (
      <BaseIconButton
        ref={inRef}
        icon={MoreHorizBoldIcon}
        accessibilityLabel={accessibilityLabel}
        variant="ghost"
        color="neutral"
        size={size}
        className={styles.KebabButton}
        {...restProps}
      />
    );
  },
);

KebabButton.displayName = "KebabButton";
