import { screen } from "@testing-library/react";
import React from "react";
import { Button } from "../Button";
import { render } from "../utilities/test";
import { FocusRingScope } from "./FocusRingScope";

describe("<FocusRingScope />", () => {
  it("should render its children", () => {
    render(
      <FocusRingScope>
        <Button>Buy label</Button>
      </FocusRingScope>,
    );
    expect(
      screen.getByRole("button", { name: "Buy label" }),
    ).toBeInTheDocument();
  });

  it("should place rings inside by default", () => {
    render(
      <FocusRingScope>
        <Button>Buy label</Button>
      </FocusRingScope>,
    );
    const scope = screen.getByRole("button").parentElement;
    expect(scope).toHaveAttribute("data-focus-ring-placement", "inside");
  });

  it("should restore outside rings in a nested scope", () => {
    render(
      <FocusRingScope>
        <FocusRingScope placement="outside">
          <Button>Add location</Button>
        </FocusRingScope>
      </FocusRingScope>,
    );
    const scope = screen.getByRole("button").parentElement;
    expect(scope).toHaveAttribute("data-focus-ring-placement", "outside");
  });

  it("should add no accessible role or name of its own", () => {
    render(
      <FocusRingScope>
        <Button>Buy label</Button>
      </FocusRingScope>,
    );
    const scope = screen.getByRole("button").parentElement;
    expect(scope).not.toHaveAttribute("role");
    expect(scope).not.toHaveAttribute("aria-label");
  });
});
