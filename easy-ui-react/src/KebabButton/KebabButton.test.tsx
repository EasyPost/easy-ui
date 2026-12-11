import React from "react";
import { render, screen } from "@testing-library/react";
import { KebabButton } from "./KebabButton";

describe("<KebabButton />", () => {
  it("should render a button with icon", () => {
    render(<KebabButton />);
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(screen.getByRole("img", { hidden: true })).toBeInTheDocument();
  });

  it("should default to the accessibility label 'Actions'", () => {
    render(<KebabButton />);
    expect(screen.getByRole("button", { name: "Actions" })).toBeInTheDocument();
  });

  it("should render as an xs ghost IconButton by default", () => {
    render(<KebabButton />);
    const className = screen.getByRole("button").getAttribute("class");
    for (const name of [
      "IconButton",
      "variantGhost",
      "colorNeutral",
      "sizeXs",
      "KebabButton",
    ]) {
      expect(className).toContain(name);
    }
  });

  it("should support a size", () => {
    render(<KebabButton size="md" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeMd"),
    );
  });

  it("should support a custom accessibility label", () => {
    render(<KebabButton accessibilityLabel="Actions for row 1" />);
    expect(
      screen.getByRole("button", { name: "Actions for row 1" }),
    ).toBeInTheDocument();
  });

  it("should support being disabled", () => {
    render(<KebabButton isDisabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
