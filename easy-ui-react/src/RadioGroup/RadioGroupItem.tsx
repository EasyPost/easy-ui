import React, { ReactNode, useContext } from "react";
import { useFocusRing, useHover, useRadio } from "react-aria";
import { ValidationState } from "react-stately";
import { HorizontalStack } from "../HorizontalStack";
import { SelectorErrorTooltip } from "../SelectorErrorTooltip";
import { Text } from "../Text";
import { classNames, variationName } from "../utilities/css";
import {
  RadioGroupSizeContext,
  useRadioGroupContext,
} from "./RadioGroupContext";

import styles from "./RadioGroupItem.module.scss";

export type RadioGroupItemProps = {
  /**
   * The label for the radio.
   */
  children: ReactNode;

  /**
   * Error text that appears in a tooltip.
   */
  errorText?: ReactNode;

  /**
   * Whether the radio button is disabled or not.
   */
  isDisabled?: boolean;

  /**
   * Whether the radio should display its "valid" or "invalid" visual styling
   * @default valid
   */
  validationState?: ValidationState;

  /**
   * The value of the radio button, used when submitting an HTML form.
   * See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio#Value).
   */
  value: string;
};

export function RadioGroupItem(props: RadioGroupItemProps) {
  const { children, errorText, validationState } = props;

  const ref = React.useRef(null);
  const state = useRadioGroupContext();
  const size = useContext(RadioGroupSizeContext);

  const { inputProps, isSelected, isDisabled } = useRadio(props, state, ref);
  const { isFocusVisible, focusProps } = useFocusRing();
  const { isHovered, hoverProps } = useHover(props);

  const className = classNames(
    styles.RadioGroupItem,
    isSelected && styles.selected,
    isDisabled && styles.disabled,
    isFocusVisible && styles.focusVisible,
    isHovered && styles.hovered,
    validationState === "invalid" && styles.invalid,
    styles[variationName("size", size)],
  );

  const textColor = isDisabled
    ? "neutral.300"
    : validationState === "invalid"
      ? "negative.600"
      : "primary.800";

  return (
    <div className={className} data-testid="root">
      <HorizontalStack gap="1" blockAlign="center">
        <label className={styles.label}>
          <HorizontalStack
            blockAlign="start"
            gap={size === "lg" ? "1.5" : "1"}
            wrap={false}
            {...hoverProps}
          >
            <input
              aria-invalid={validationState === "invalid"}
              {...inputProps}
              {...focusProps}
              className={styles.input}
              ref={ref}
            />
            <span className={styles.radioOuter}>
              <span className={styles.radioInner} />
            </span>
            <span className={styles.text}>
              <Text variant="label1" color={textColor}>
                {children}
              </Text>
            </span>
          </HorizontalStack>
        </label>
        {validationState === "invalid" && errorText && (
          <SelectorErrorTooltip content={errorText} />
        )}
      </HorizontalStack>
    </div>
  );
}
