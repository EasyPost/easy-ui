import ExpandMoreIcon400 from "@easypost/easy-ui-icons/ExpandMore400";
import React, { ReactNode, createContext, forwardRef, useContext } from "react";
import { AriaButtonProps } from "react-aria";
import { ButtonColor, ButtonSize } from "../Button";
import { logWarningIfInvalidColorVariantCombination } from "../Button/utilities";
import { Icon } from "../Icon";
import { UnstyledButton } from "../UnstyledButton";
import { classNames, variationName } from "../utilities/css";
import { RouterLinkProps } from "../utilities/router";

import styles from "./SplitButton.module.scss";

export type SplitButtonVariant = "filled" | "outlined";

export type SplitButtonProps = {
  /**
   * Names the pair for assistive technology, usually after the main action,
   * such as `"Deploy"`. Required unless `aria-labelledby` is set.
   */
  "aria-label"?: string;

  /** Identifies the element that names the pair. */
  "aria-labelledby"?: string;

  /**
   * The main action and the menu's trigger: a `<SplitButton.Action />`, then
   * a `<Menu />` whose trigger is a `<SplitButton.MenuTrigger />`.
   */
  children: ReactNode;

  /**
   * The color of both halves.
   * @default "primary"
   */
  color?: ButtonColor;

  /**
   * Disables both halves.
   * @default false
   */
  isDisabled?: boolean;

  /**
   * The size of both halves.
   * @default "md"
   */
  size?: ButtonSize;

  /**
   * The variant of both halves.
   * @default "filled"
   */
  variant?: SplitButtonVariant;
};

export type SplitButtonActionProps = AriaButtonProps &
  RouterLinkProps & {
    /** The action's label. */
    children: ReactNode;

    /** Disables the action alone, leaving its menu open to use. */
    isDisabled?: boolean;
  };

export type SplitButtonMenuTriggerProps = Omit<
  AriaButtonProps,
  "children" | "aria-label"
> & {
  /**
   * Names the trigger, which shows only an arrow, after the menu it opens,
   * such as `"More deploy options"`.
   */
  "aria-label": string;

  /** Disables the trigger alone, leaving the main action to use. */
  isDisabled?: boolean;
};

type SplitButtonContextValue = {
  isDisabled: boolean;
  size: ButtonSize;
};

export const SplitButtonContext = createContext<SplitButtonContextValue>({
  isDisabled: false,
  size: "md",
});

/**
 * A main action joined to a menu of related ones. Pressing the main part
 * runs the action; the arrow beside it opens the others.
 *
 * @remarks
 * Use it when one action is the usual choice but has close variations, such
 * as deploying now or to staging. When the button only opens a menu, use
 * `<DropdownButton />`; for independent actions, use separate `<Button />`s.
 *
 * The two halves share one color, variant, and size, set on the root, and
 * meet at a single seam. The arrow is a trigger for Easy UI's `<Menu />`, so
 * the menu takes every `<Menu.Overlay />` option. The halves are separate tab
 * stops inside a `group`.
 *
 * @example
 * ```tsx
 * import { Menu } from "@easypost/easy-ui/Menu";
 * import { SplitButton } from "@easypost/easy-ui/SplitButton";
 *
 * export function Component() {
 *   return (
 *     <SplitButton aria-label="Deploy">
 *       <SplitButton.Action onPress={deploy}>Deploy</SplitButton.Action>
 *       <Menu>
 *         <Menu.Trigger>
 *           <SplitButton.MenuTrigger aria-label="More deploy options" />
 *         </Menu.Trigger>
 *         <Menu.Overlay placement="bottom right" onAction={handleAction}>
 *           <Menu.Item key="staging">Deploy to staging</Menu.Item>
 *           <Menu.Item key="schedule">Schedule deploy…</Menu.Item>
 *         </Menu.Overlay>
 *       </Menu>
 *     </SplitButton>
 *   );
 * }
 * ```
 */
export function SplitButton(props: SplitButtonProps) {
  const {
    children,
    color = "primary",
    isDisabled = false,
    size = "md",
    variant = "filled",
    ...restProps
  } = props;

  logWarningIfInvalidColorVariantCombination(color, variant);

  return (
    <div
      {...restProps}
      role="group"
      className={classNames(
        styles.SplitButton,
        styles[variationName("color", color)],
        styles[variationName("variant", variant)],
        styles[variationName("size", size)],
      )}
    >
      <SplitButtonContext.Provider value={{ isDisabled, size }}>
        {children}
      </SplitButtonContext.Provider>
    </div>
  );
}

/**
 * The main action: the label half of a `<SplitButton />`.
 */
export const SplitButtonAction = forwardRef<null, SplitButtonActionProps>(
  (props, ref) => {
    const { isDisabled: isActionDisabled = false, ...restProps } = props;
    const { isDisabled } = useContext(SplitButtonContext);
    return (
      <UnstyledButton
        {...restProps}
        ref={ref}
        isDisabled={isDisabled || isActionDisabled}
        className={styles.action}
      />
    );
  },
);

SplitButtonAction.displayName = "SplitButtonAction";

/**
 * The arrow half of a `<SplitButton />`, which opens its menu. Place it in a
 * `<Menu.Trigger />`.
 */
export const SplitButtonMenuTrigger = forwardRef<
  null,
  SplitButtonMenuTriggerProps
>((props, ref) => {
  const { isDisabled: isTriggerDisabled = false, ...restProps } = props;
  const { isDisabled, size } = useContext(SplitButtonContext);
  return (
    <UnstyledButton
      {...restProps}
      ref={ref}
      isDisabled={isDisabled || isTriggerDisabled}
      className={styles.menuTrigger}
    >
      <Icon
        symbol={ExpandMoreIcon400}
        size={size === "sm" ? "xs" : size === "lg" ? "md" : "sm"}
      />
    </UnstyledButton>
  );
});

SplitButtonMenuTrigger.displayName = "SplitButtonMenuTrigger";

SplitButton.Action = SplitButtonAction;
SplitButton.MenuTrigger = SplitButtonMenuTrigger;
