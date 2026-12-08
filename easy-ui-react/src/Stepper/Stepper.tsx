import React, { ReactNode, useMemo, Children } from "react";
import { InternalStepperContext } from "./StepperContext";
import { classNames, variationName } from "../utilities/css";
import { Step } from "./Step";

import styles from "./Stepper.module.scss";

export type StepperColor = "primary" | "inverse";

export type StepperOrientation = "horizontal" | "vertical";

export type StepperVariant = "detailed" | "simple";

export const DEFAULT_COMPLETED_LABEL = "completed";

export type StepperProps = {
  /**
   * Color scheme that applies to steps in various states.
   * @default primary
   */
  color?: StepperColor;
  /**
   * Orientation of stepper.
   * @default horizontal
   */
  orientation?: StepperOrientation;
  /**
   * Visual style of the steps. `detailed` shows each step's label next to
   * its number (or check, once complete); `simple` shows only the number or
   * check while keeping the label available to assistive technology.
   *
   * Horizontal `detailed` steppers also hide their labels visually on
   * small screens.
   * @default detailed
   */
  variant?: StepperVariant;
  /**
   * Accessible label for the list of steps, e.g. "Checkout progress".
   * @default Progress
   */
  accessibilityLabel?: string;
  /**
   * The visually hidden text announced after a completed step's label, e.g.
   * "Addresses, completed". Override it to localize.
   * @default "completed"
   */
  completedLabel?: string;
  /**
   * The active step, represented as an index of the sequence.
   */
  activeStepIndex: number;
  /**
   * The steps to render, represented as `<Stepper.Step/ >`.
   */
  children: ReactNode;
};

/**
* The `<Stepper />` component is used to indicate progress as the user goes
* through a multi-step process.
*
* @remarks
* A common use-case for this component is to guide a user through a large
* form where parts of the form can be separated into logical steps.
*
* @example
* _Default:_
*```tsx
* import { Stepper } from "@easypost/easy-ui/Stepper";
*
* export function Component() {
*  const steps = ["Step 1", "Step 2", "Step 3", "Step 4"]
*  const [activeStep, setActiveStep] = useState(0);
*  const [stepsState, setStepsState] = useState<
*   { isComplete: boolean; isAccessible: boolean }[]
*  >([{ isComplete: false, isAccessible: true }]);
*
*  const goToStep = (index: number) => () => {
*     setActiveStep(index);
*  }
*
*  return (
*   <Stepper activeStepIndex={activeStep}>
*     {steps.map((step, index) => (
*       <Stepper.Step
*         key={step}
*         stepIndex={index}
*         onPress={goToStep(index)}
*         isComplete={stepsState[index]?.isComplete || false}
*         isAccessible={stepsState[index]?.isAccessible || false}
*        >
*         {step}
*       </Stepper.Step>
*     ))}
*   </Stepper>
*  );
* }
```
*
* @example
* _Vertical orientation and inverse color:_
*```tsx
* import { Stepper } from "@easypost/easy-ui/Stepper";
*
* export function Component() {
*  const steps = ["Step 1", "Step 2", "Step 3", "Step 4"]
*  const [activeStep, setActiveStep] = useState(0);
*  const [stepsState, setStepsState] = useState<
*   { isComplete: boolean; isAccessible: boolean }[]
*  >([{ isComplete: false, isAccessible: true }]);
*
*  const goToStep = (index: number) => () => {
*     setActiveStep(index);
*  }
*
*  return (
*   <Stepper color="inverse" orientation="vertical" activeStepIndex={activeStep}>
*     {steps.map((step, index) => (
*       <Stepper.Step
*         key={step}
*         stepIndex={index}
*         onPress={goToStep(index)}
*         isComplete={stepsState[index]?.isComplete || false}
*         isAccessible={stepsState[index]?.isAccessible || false}
*        >
*         {step}
*       </Stepper.Step>
*     ))}
*   </Stepper>
*  );
* }
```
 */
export function Stepper(props: StepperProps) {
  const {
    color = "primary",
    orientation = "horizontal",
    variant = "detailed",
    accessibilityLabel = "Progress",
    completedLabel = DEFAULT_COMPLETED_LABEL,
    activeStepIndex,
    children,
  } = props;

  const totalSteps = Children.toArray(children).filter(Boolean).length;

  const context = useMemo(() => {
    return {
      color,
      orientation,
      variant,
      completedLabel,
      activeStepIndex,
      totalSteps,
    };
  }, [
    color,
    orientation,
    variant,
    completedLabel,
    activeStepIndex,
    totalSteps,
  ]);

  return (
    <InternalStepperContext.Provider value={context}>
      {/*
        WebKit drops list semantics from lists styled with
        `list-style: none`; the explicit role restores them so Safari users
        still hear each step's position.
      */}
      <ol
        role="list"
        aria-label={accessibilityLabel}
        className={classNames(
          styles.Stepper,
          styles[variationName("orientation", orientation)],
        )}
        data-testid="root"
      >
        {children}
      </ol>
    </InternalStepperContext.Provider>
  );
}

/**
 * Represents a step in a `<Stepper />`.
 *
 * @remarks
 * Should be used to render individual steps and wrapped by
 * `<Stepper />`
 */
Stepper.Step = Step;
