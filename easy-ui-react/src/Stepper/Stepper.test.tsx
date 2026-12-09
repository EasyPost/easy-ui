import { screen, within } from "@testing-library/react";
import React from "react";
import { vi } from "vitest";
import { render } from "../utilities/test";
import { Stepper } from "./Stepper";

describe("<Stepper />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render a stepper", () => {
    render(getStepper({ stepperProps: { color: "primary" } }));
    expect(screen.getByTestId("root")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").length).toBe(4);
    expect(screen.getAllByRole("button").length).toBe(3);
  });

  it("should render steps without children", () => {
    render(
      <Stepper activeStepIndex={0}>
        <Stepper.Step stepIndex={0} isComplete={false} isAccessible />
        <Stepper.Step stepIndex={1} isComplete={false} isAccessible={false} />
      </Stepper>,
    );
    expect(screen.getAllByRole("listitem").length).toBe(2);
    expect(screen.getAllByRole("button").length).toBe(1);
  });

  it("should render a stepper with appropriate orientation styles", () => {
    const { rerender } = render(
      getStepper({ stepperProps: { orientation: "vertical" } }),
    );
    expect(screen.getByTestId("root")).toHaveAttribute(
      "class",
      expect.stringContaining("orientationVertical"),
    );
    rerender(getStepper({ stepperProps: { orientation: "horizontal" } }));
    expect(screen.getByTestId("root")).toHaveAttribute(
      "class",
      expect.stringContaining("orientationHorizontal"),
    );
  });

  it("should render steps as an ordered list with a label", () => {
    render(getStepper({}));
    const list = screen.getByRole("list", { name: "Progress" });
    expect(list.tagName).toBe("OL");
    expect(within(list).getAllByRole("listitem")).toHaveLength(4);
  });

  it("should accept a custom accessibility label", () => {
    render(
      getStepper({ stepperProps: { accessibilityLabel: "Label purchase" } }),
    );
    expect(
      screen.getByRole("list", { name: "Label purchase" }),
    ).toBeInTheDocument();
  });

  it("should mark only the active step as the current step", () => {
    render(getStepper({}));
    const buttons = screen.getAllByRole("button");
    expect(buttons[2]).toHaveAttribute("aria-current", "step");
    expect(buttons[0]).not.toHaveAttribute("aria-current");
    expect(buttons[1]).not.toHaveAttribute("aria-current");
  });

  it("should announce completed steps", () => {
    render(getStepper({}));
    expect(
      screen.getByRole("button", { name: /^Step 1\s*, completed$/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Step 3" })).toBeInTheDocument();
  });

  it("should localize the completed step announcement", () => {
    render(getStepper({ stepperProps: { completedLabel: "terminé" } }));
    expect(
      screen.getByRole("button", { name: /^Step 1\s*, terminé$/ }),
    ).toBeInTheDocument();
  });

  it("should set an explicit list role so WebKit keeps list semantics", () => {
    render(getStepper({}));
    expect(screen.getByTestId("root")).toHaveAttribute("role", "list");
  });

  it("should keep DOM props on unreachable steps", () => {
    render(
      <Stepper activeStepIndex={0}>
        <Stepper.Step stepIndex={0} isComplete={false} isAccessible>
          Step 1
        </Stepper.Step>
        <Stepper.Step
          stepIndex={1}
          isComplete={false}
          isAccessible={false}
          id="step-2"
          aria-describedby="step-2-hint"
        >
          Step 2
        </Stepper.Step>
      </Stepper>,
    );
    const step = screen.getByText("Step 2").closest("#step-2");
    expect(step).not.toBe(null);
    expect(step).toHaveAttribute("aria-describedby", "step-2-hint");
  });

  it("should keep labels accessible in the simple variant", () => {
    render(getStepper({ stepperProps: { variant: "simple" } }));
    const step = screen.getByRole("button", { name: "Step 3" });
    expect(within(step).getByText("Step 3")).toHaveAttribute(
      "class",
      expect.stringContaining("labelSimple"),
    );
  });

  it("should hide separators from assistive technology", () => {
    const { rerender } = render(getStepper({}));
    const root = screen.getByTestId("root");
    expect(
      root.querySelectorAll('[aria-hidden="true"][class*="line"]'),
    ).toHaveLength(3);
    rerender(getStepper({ stepperProps: { orientation: "vertical" } }));
    expect(
      root.querySelectorAll('[aria-hidden="true"][class*="line"]'),
    ).toHaveLength(3);
  });

  it("should mark the lines after completed steps as complete", () => {
    render(getStepper({}));
    const lines = screen
      .getByTestId("root")
      .querySelectorAll('[aria-hidden="true"][class*="line"]');
    expect(lines[0]).toHaveAttribute(
      "class",
      expect.stringContaining("lineComplete"),
    );
    expect(lines[1]).toHaveAttribute(
      "class",
      expect.stringContaining("lineComplete"),
    );
    expect(lines[2]).not.toHaveAttribute(
      "class",
      expect.stringContaining("lineComplete"),
    );
  });

  it("should render steps with inverted color styles", () => {
    render(getStepper({ stepperProps: { color: "inverse" } }));
    expect(screen.getAllByRole("button")[0]).toHaveAttribute(
      "class",
      expect.stringContaining("colorInverse"),
    );
  });

  it("should render steps in appropriate states", () => {
    render(getStepper({}));
    expect(screen.getAllByRole("button")[1]).toHaveAttribute(
      "class",
      expect.stringContaining("statusComplete"),
    );
    expect(screen.getAllByRole("button")[2]).toHaveAttribute(
      "class",
      expect.stringContaining("statusActive"),
    );
  });

  it("should render completed steps with appropriate icon", () => {
    render(getStepper({}));
    const completedStep = screen.getAllByRole("button")[0];
    expect(
      within(completedStep).getByRole("img", { hidden: true }),
    ).toBeInTheDocument();
    expect(within(completedStep).queryByText("1")).not.toBeInTheDocument();
  });

  it("should number steps that aren't complete", () => {
    render(getStepper({}));
    const steps = screen.getAllByRole("listitem");
    expect(within(steps[2]).getByText("3")).toBeInTheDocument();
    expect(within(steps[3]).getByText("4")).toBeInTheDocument();
  });

  it("should keep step numbers out of the accessible name", () => {
    render(getStepper({}));
    expect(screen.getByText("3").closest('[aria-hidden="true"]')).not.toBe(
      null,
    );
    expect(screen.getByRole("button", { name: "Step 3" })).toBeInTheDocument();
  });

  it("should render unreachable steps as plain text", () => {
    render(getStepper({}));
    const lastStep = screen.getAllByRole("listitem")[3];
    expect(within(lastStep).queryByRole("button")).not.toBeInTheDocument();
    expect(within(lastStep).getByText("Step 4")).toBeInTheDocument();
  });
});

function getStepper({ stepperProps = {} }) {
  return (
    <Stepper activeStepIndex={2} {...stepperProps}>
      <Stepper.Step stepIndex={0} isComplete isAccessible>
        Step 1
      </Stepper.Step>
      <Stepper.Step stepIndex={1} isComplete isAccessible>
        Step 2
      </Stepper.Step>
      <Stepper.Step stepIndex={2} isComplete={false} isAccessible>
        Step 3
      </Stepper.Step>
      <Stepper.Step stepIndex={3} isComplete={false} isAccessible={false}>
        Step 4
      </Stepper.Step>
    </Stepper>
  );
}
