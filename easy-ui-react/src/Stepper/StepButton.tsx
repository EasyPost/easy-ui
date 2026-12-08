import React, { ReactNode } from "react";
import Brightness1 from "@easypost/easy-ui-icons/Brightness1";
import CheckCircle from "@easypost/easy-ui-icons/CheckCircle";
import { AriaButtonProps, useFocusRing, mergeProps } from "react-aria";
import { filterDOMProps } from "@react-aria/utils";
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
   * The step's 1-based position in the sequence.
   */
  stepNumber: number;
  /**
   * Whether or not the step can be reached. Unreachable steps render as
   * plain text rather than a disabled button.
   */
  isDisabled: boolean;
  /**
   * Step content, the actual text itself.
   */
  children: ReactNode;
};

/**
 * @privateRemarks
 * This component serves as the button for individual steps.
 * For each step, the button is not only the step text content,
 * but also the associated left-aligned indicator: the step's number, which
 * switches to a check once the step is complete.
 *
 * The number is decorative (`aria-hidden`); the ordered list already conveys
 * each step's position.
 *
 * The current step is exposed with `aria-current="step"` and completed steps
 * carry visually hidden text, so status isn't conveyed by color alone. When
 * the label is hidden visually (simple variant, or a horizontal stepper on a
 * small screen) it stays in the accessibility tree as the step's name.
 *
 * Steps that can't be reached render as plain text, following the W3C
 * multi-page form pattern, so they aren't announced as dimmed controls.
 */
export function StepButton(props: StepButtonProps) {
  const { status, stepNumber, isDisabled, children, onPress, ...restProps } =
    props;
  const { color, orientation, variant, completedLabel } =
    useInternalStepperContext();
  const { isFocusVisible, focusProps } = useFocusRing();

  const className = classNames(
    styles.StepButton,
    styles[variationName("status", status)],
    styles[variationName("color", color)],
    isDisabled && styles.unreachable,
    isFocusVisible && styles.focusVisible,
  );

  const content = (
    <>
      {status === "complete" ? (
        <Icon symbol={CheckCircle} size="md" />
      ) : (
        <span className={styles.indicator} aria-hidden="true">
          {status === "incomplete" && <Icon symbol={Brightness1} size="md" />}
          <span
            className={classNames(
              styles.number,
              styles[variationName("number", status)],
            )}
          >
            {stepNumber}
          </span>
        </span>
      )}
      <span
        className={classNames(
          styles.label,
          styles[variationName("label", variant)],
          styles[variationName("label", orientation)],
        )}
      >
        {children}
        {status === "complete" && (
          <span className={styles.visuallyHidden}>, {completedLabel}</span>
        )}
      </span>
    </>
  );

  if (isDisabled) {
    // Keep DOM attributes like `id` and `aria-describedby` while the step is
    // unreachable; only the button-specific props are dropped.
    return (
      <span
        {...filterDOMProps(restProps, { labelable: true })}
        className={className}
      >
        {content}
      </span>
    );
  }

  return (
    <UnstyledButton
      {...mergeProps(focusProps, restProps)}
      onPress={onPress}
      aria-current={status === "active" ? "step" : undefined}
      className={className}
    >
      {content}
    </UnstyledButton>
  );
}
