import React, { ReactNode } from "react";
import { Icon } from "../Icon";
import { Text } from "../Text";
import { IconSymbol } from "../types";
import { classNames, variationName } from "../utilities/css";

import styles from "./Badge.module.scss";

export const DEFAULT_VARIANT = "primary";

export type BadgeVariant =
  | "primary"
  | "secondary"
  | "black"
  | "inverse"
  | "gray"
  | "success"
  | "warning"
  | "danger";

export type BadgeEmphasis = "subtle" | "default" | "strong";

export type BadgeProps = {
  /**
   * Accessible label for the badge if it differs from its content. Required
   * for icon badges.
   */
  accessibilityLabel?: string;

  /**
   * Whether the badge should be displayed as a block element.
   * @default false
   */
  block?: boolean;

  /** Primary badge label. */
  children?: ReactNode;

  /**
   * Visual weight of the badge. `default` renders the primary segment in the
   * variant's solid tone; `subtle` renders it in the variant's light tone;
   * `strong` renders every segment in the variant's darkest tone. Subtle and
   * strong badges with an icon or secondary label step the primary segment
   * one shade darker (subtle) or lighter (strong) to keep the two segments
   * distinct.
   * @default default
   */
  emphasis?: BadgeEmphasis;

  /** Badge icon */
  icon?: IconSymbol;

  /**
   * Any additional text to support the primary label on text badges.
   */
  secondaryLabel?: ReactNode;

  /**
   * Badge variant.
   * @default primary
   */
  variant?: BadgeVariant;
};

/**
 * A visual text label for small bits of supporting information.
 *
 * @remarks
 * Badges can be used to support categorizing information, getting a user's
 * attention, and describing metadata.
 *
 * @example
 * _Simple text:_
 * ```tsx
 * <Badge>Badge text</Badge>
 * ```
 *
 * @example
 * _Simple icon:_
 * ```tsx
 * <Badge accessibilityLabel="Intent of badge" icon={IconSymbol} />
 * ```
 *
 * @example
 * _Detailed text:_
 * ```tsx
 * <Badge secondaryLabel="Last updated: Jan 3. 2023">
 *   Deprecated
 * </Badge>
 * ```
 *
 * @example
 * _Detailed icon:_
 * ```tsx
 * <Badge icon={IconSymbol}>Badge text</Badge>
 * ```
 *
 * @example
 * _Subtle:_
 * ```tsx
 * <Badge emphasis="subtle">Badge text</Badge>
 * ```
 *
 * @example
 * _Strong:_
 * ```tsx
 * <Badge emphasis="strong">Badge text</Badge>
 * ```
 *
 * @example
 * _Block:_
 * ```tsx
 * <Badge block>Badge text</Badge>
 * ```
 */
export function Badge(props: BadgeProps) {
  const {
    accessibilityLabel,
    block = false,
    children,
    emphasis = "default",
    secondaryLabel,
    icon,
    variant = DEFAULT_VARIANT,
  } = props;

  const className = classNames(
    styles.root,
    styles[variationName("variant", variant)],
    styles[variationName("emphasis", emphasis)],
    block && styles.block,
    (icon || secondaryLabel) && styles.hasSecondary,
  );

  // Ideally the below conditions could use discriminated type unions to enforce
  // constraints statically but as of now it makes for too rigorous of an API.
  // Can consider revisiting in the future.

  if (!icon && !children) {
    console.warn("Badge requires one of children or icon");
  }

  if (secondaryLabel && icon) {
    console.warn("secondaryLabel is not supported on a Badge with icon");
  }

  if (icon && !children && !accessibilityLabel) {
    console.warn("Badge with only icon must have accessibilityLabel");
  }

  return (
    <span className={className} data-testid="root">
      {accessibilityLabel && <Text visuallyHidden>{accessibilityLabel}</Text>}
      <span className={styles.primary}>
        {icon ? (
          <span className={styles.icon}>
            <Icon symbol={icon} size="xs" />
          </span>
        ) : (
          <span className={styles.text}>{children}</span>
        )}
      </span>
      {children && (icon || secondaryLabel) && (
        <span className={styles.secondary}>
          <span className={styles.text}>
            {icon ? <>{children}</> : <>{secondaryLabel}</>}
          </span>
        </span>
      )}
    </span>
  );
}
