import React, { ReactNode, useMemo, Children } from "react";
import { InternalStepperContext } from "./StepperContext";
import { classNames, variationName } from "../utilities/css";
import { Step } from "./Step";

import styles from "./Stepper.module.scss";

export type StepperColor = "primary" | "inverse";

export type StepperOrientation = "horizontal" | "vertical";

export type StepperVariant = "detailed" | "simple";

export type StepperIndicator = "icon" | "number";

export type StepperProps = {
  /**
   * Color scheme that applies to steps in various states.
   * @default primary
   */
  color?: StepperColor;
  /**
   * Orientation of stepper, vertical replaces arrow icon with line.
   * @default horizontal
   */
  orientation?: StepperOrientation;
  /**
   * Visual style of the steps. `detailed` shows each step's label next to
   * its status icon; `simple` shows only the icon while keeping the label
   * available to assistive technology.
   *
   * Horizontal `detailed` steppers also hide their labels visually on
   * small screens.
   * @default detailed
   */
  variant?: StepperVariant;
  /**
   * How each step's status is drawn. `icon` uses a status icon for every
   * step; `number` shows the step's position, switching to a check once the
   * step is complete.
   * @default icon
   */
  indicator?: StepperIndicator;
  /**
   * Accessible label for the list of steps, e.g. "Checkout progress".
   * @default Progress
   */
  accessibilityLabel?: string;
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
    indicator = "icon",
    accessibilityLabel = "Progress",
    activeStepIndex,
    children,
  } = props;

  const totalSteps = Children.toArray(children).filter(Boolean).length;

  const context = useMemo(() => {
    return {
      color,
      orientation,
      variant,
      indicator,
      activeStepIndex,
      totalSteps,
    };
  }, [color, orientation, variant, indicator, activeStepIndex, totalSteps]);

  return (
    <InternalStepperContext.Provider value={context}>
      <ol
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
