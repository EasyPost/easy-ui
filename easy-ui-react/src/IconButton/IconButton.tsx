import React, { forwardRef } from "react";
import { AriaButtonProps } from "react-aria";
import { ButtonColor } from "../Button";
import { logWarningIfInvalidColorVariantCombination } from "../Button/utilities";
import { Icon } from "../Icon";
import { Text } from "../Text";
import { IconSymbol } from "../types";
import { classNames, variationName } from "../utilities/css";
import { RouterLinkProps } from "../utilities/router";
import styles from "./IconButton.module.scss";
import { UnstyledButton } from "../UnstyledButton";

export type IconButtonVariant = "filled" | "soft" | "outlined" | "ghost";
export type IconButtonSize = "xs" | "sm" | "md";

export type IconButtonProps = AriaButtonProps &
  RouterLinkProps & {
    /** Button color */
    color?: ButtonColor;
    /** Button variant */
    variant?: IconButtonVariant;
    /** Icon symbol */
    icon: IconSymbol;
    /**
     * Button size: 48px (`md`), 32px (`sm`), or 24px (`xs`) square. Use `xs`
     * for compact controls inside other components, like a dismiss button.
     * @default "md"
     */
    size?: IconButtonSize;
    /** Description of icon */
    accessibilityLabel: string;
    /** Disables button */
    isDisabled?: boolean;
  };

/**
 * Button element that represents its behavior with a contextually
 * appropriate icon instead of text.
 *
 * @remarks
 * Use to communicate an action the user can take in order to continue
 * flow in the UI. Supports multiple colors, soft, outlined, and ghost
 * variations, and an accessibility label that describes the icon.
 * Underlying element is a button.
 *
 * Use the ghost variant for quiet actions, such as a back arrow in a
 * page header or an edit icon beside a value. It's the outlined variant
 * without the border, and supports the same colors.
 *
 * @example
 * _Default:_
 * ```tsx
 * import { IconButton } from "@easypost/easy-ui/IconButton";
 * import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
 *
 * export function Component() {
 *  return (
 *    <IconButton
 *      onPress={() => alert("clicked")}
 *      icon={ArrowBackIcon}
 *      accessibilityLabel="Back"
 *    />
 *  );
 * }
 * ```
 *
 * @example
 * _Soft variant:_
 * ```tsx
 * import { IconButton } from "@easypost/easy-ui/IconButton";
 * import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
 *
 * export function Component() {
 *  return (
 *    <IconButton
 *      onPress={() => alert("clicked")}
 *      icon={ArrowBackIcon}
 *      accessibilityLabel="Back"
 *      variant="soft"
 *    />
 *  );
 * }
 * ```
 *
 * @example
 * _Outlined variant:_
 * ```tsx
 * import { IconButton } from "@easypost/easy-ui/IconButton";
 * import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
 *
 * export function Component() {
 *  return (
 *    <IconButton
 *      onPress={() => alert("clicked")}
 *      icon={ArrowBackIcon}
 *      accessibilityLabel="Back"
 *      variant="outlined"
 *    />
 *  );
 * }
 * ```
 * @example
 * _Ghost variant:_
 * ```tsx
 * import { IconButton } from "@easypost/easy-ui/IconButton";
 * import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
 *
 * export function Component() {
 *  return (
 *    <IconButton
 *      onPress={() => alert("clicked")}
 *      icon={ArrowBackIcon}
 *      accessibilityLabel="Back"
 *      variant="ghost"
 *      color="support"
 *    />
 *  );
 * }
 * ```
 *
 * @example
 * _Success color:_
 * ```tsx
 * import { IconButton } from "@easypost/easy-ui/IconButton";
 * import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
 *
 * export function Component() {
 *  return (
 *    <IconButton
 *      onPress={() => alert("clicked")}
 *      icon={ArrowBackIcon}
 *      accessibilityLabel="Back"
 *      color="success"
 *    />
 *  );
 * }
 * ```
 */
export const IconButton = forwardRef<null, IconButtonProps>((props, inRef) => {
  const {
    color = "primary",
    variant = "filled",
    icon,
    size = "md",
    accessibilityLabel,
    isDisabled = false,
    ...restProps
  } = props;

  logWarningIfInvalidColorVariantCombination(color, variant);

  // A 16px icon at `sm` and `xs` matches the non-icon small button; `xs`
  // trims the padding for compact spots like banner and dialog dismissals.
  const iconSize = size === "md" ? "md" : "xs";

  return (
    <UnstyledButton
      isDisabled={isDisabled}
      ref={inRef}
      className={classNames(
        styles.IconButton,
        styles[variationName("variant", variant)],
        styles[variationName("color", color)],
        styles[variationName("size", size)],
      )}
      {...restProps}
    >
      <Text visuallyHidden>{accessibilityLabel}</Text>
      <Icon symbol={icon} size={iconSize} />
    </UnstyledButton>
  );
});

IconButton.displayName = "IconButton";
