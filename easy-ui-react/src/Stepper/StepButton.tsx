import React, { ReactNode } from "react";
import Brightness1 from "@easypost/easy-ui-icons/Brightness1";
import CheckCircle from "@easypost/easy-ui-icons/CheckCircle";
import RadioButtonChecked from "@easypost/easy-ui-icons/RadioButtonChecked";
import { AriaButtonProps, useFocusRing, mergeProps } from "react-aria";
import { useInternalStepperContext } from "./StepperContext";
import { UnstyledButton } from "../UnstyledButton";
import { classNames, variationName } from "../utilities/css";
import { Icon } from "../Icon";

import styles from "./StepButton.module.scss";

export type StepStatus = "active" | "complete" | "incomplete";

export type StepButtonProps = AriaButtonProps & {
  /**
   * Represents status for each step.
   */
  status: StepStatus;
  /**
   * Whether or not button should be disabled.
   */
  isDisabled: boolean;
  /**
   * Step content, the actual text itself.
   */
  children: ReactNode;
};

const statusIcons = {
  active: RadioButtonChecked,
  complete: CheckCircle,
  incomplete: Brightness1,
};

/**
 * @privateRemarks
 * This component serves as the button for individual steps.
 * For each step, the button is not only the step text content,
 * but also the associated left-aligned status icon.
 *
 * The current step is exposed with `aria-current="step"` and completed steps
 * carry visually hidden text, so status isn't conveyed by color alone. When
 * the label is hidden visually (simple variant, or a horizontal stepper on a
 * small screen) it stays in the accessibility tree as the button's name.
 */
export function StepButton(props: StepButtonProps) {
  const { status, isDisabled, children, onPress, ...restProps } = props;
  const { color, orientation, variant } = useInternalStepperContext();
  const { isFocusVisible, focusProps } = useFocusRing();

  return (
    <UnstyledButton
      {...mergeProps(focusProps, restProps)}
      onPress={onPress}
      isDisabled={isDisabled}
      aria-current={status === "active" ? "step" : undefined}
      className={classNames(
        styles.StepButton,
        styles[variationName("status", status)],
        styles[variationName("color", color)],
        isFocusVisible && styles.focusVisible,
      )}
    >
      <Icon symbol={statusIcons[status]} size="md" />
      <span
        className={classNames(
          styles.label,
          styles[variationName("label", variant)],
          styles[variationName("label", orientation)],
        )}
      >
        {children}
        {status === "complete" && (
          <span className={styles.visuallyHidden}>, completed</span>
        )}
      </span>
    </UnstyledButton>
  );
}
