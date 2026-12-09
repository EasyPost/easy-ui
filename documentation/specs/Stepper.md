# `Stepper` Component Specification

## Overview

A `Stepper` component is used to indicate progress as the user goes through a multi-step process.

### Use Cases

- Guide a user through a large form where parts of the form can be separated into logical steps.
- Guide a user through a sequence of steps where the next step depends on data from the previous step.

### Features

- The `orientation` property can be used to display a vertical or horizontal stepper.
- The `color` property can be used to display a stepper with primary or inverse colors; inverse is suitable on darker backgrounds.
- The `variant` property can be used to display a `detailed` stepper (number and label) or a `simple` one (number only).
- Steps are numbered; a step's number switches to a check once it's complete. Lines between steps turn blue once the step before them is complete.
- The step sequence is non-linear, which means users can navigate to previously completed steps. Steps that can't be reached yet render as plain text.
- On small screens, horizontal step labels are hidden visually but stay available to assistive technology.

---

## Design

In contrast to most Easy UI components, the `Stepper` component does not have an immediate `react-aria` primitive to build on top of.

The `Stepper` component has two considerations: The outer container and individual steps. The outer container is an `<ol>` labelled by `accessibilityLabel` and handles orientation. Individual steps are represented as `Stepper.Step`, and each `Stepper.Step` renders an `<li>` containing a `StepButton` and, except for the last step, a decorative line separator. The `StepButton` uses the `UnstyledButton` component, and the clickable area includes both the label and the left-aligned number or check. Representing reachable steps as buttons supports a non-linear step sequence where previously completed steps can be clicked and returned to; steps that can't be reached render as plain text, following the W3C multi-page form pattern.

The active step has `aria-current="step"` and completed steps carry visually hidden ", completed" text (localizable via `completedLabel`), so status isn't conveyed by color alone. Step numbers and separators are `aria-hidden`; the ordered list already conveys position. The `<ol>` carries an explicit `role="list"` because WebKit drops list semantics from lists styled with `list-style: none`.

Numbers follow the convention of MUI, Mantine and Chakra (numbers that switch to a check). They were chosen over status-only icons (the Carbon approach) because they convey position even when labels are hidden in the `simple` variant or on small screens.

### API

```ts
export type StepperColor = "primary" | "inverse";
export type StepperOrientation = "horizontal" | "vertical";
export type StepperVariant = "detailed" | "simple";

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

export type StepProps = AriaButtonProps & {
  /**
   * Step index, the ith step in the sequence.
   */
  stepIndex: number;
  /**
   * Wheter or not the step is complete; a completed
   * step is a visual indication and does not make any
   * assumptions behind the scenes about the state of the
   * step sequence.
   */
  isComplete: boolean;
  /**
   * Whether or not the step is accessible; an accessible
   * step is one that is not active or complete, but can be
   * reached by the user.
   */
  isAccessible: boolean;
  /**
   * Step content, the actual step text itself.
   */
  children?: ReactNode;
};
```

### Example Usage

_Basic usage_:

```tsx
import { Stepper } from "@easypost/easy-ui/Stepper";

export function Component() {
  const steps = ["Step 1", "Step 2", "Step 3", "Step 4"];
  const [activeStep, setActiveStep] = useState(0);
  const [stepsState, setStepsState] = useState<
    { isComplete: boolean; isAccessible: boolean }[]
  >([{ isComplete: false, isAccessible: true }]);

  const goToStep = (index: number) => () => {
    setActiveStep(index);
  };

  return (
    <Stepper activeStepIndex={activeStep}>
      {steps.map((step, index) => (
        <Stepper.Step
          key={step}
          stepIndex={index}
          onPress={goToStep(index)}
          isComplete={stepsState[index]?.isComplete || false}
          isAccessible={stepsState[index]?.isAccessible || false}
        >
          {step}
        </Stepper.Step>
      ))}
    </Stepper>
  );
}
```
