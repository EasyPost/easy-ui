import { screen } from "@testing-library/react";
import React from "react";
import { vi } from "vitest";
import { render, selectCheckbox } from "../utilities/test";
import { Toggle } from "./Toggle";

describe("<Toggle />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render a toggle", () => {
    render(<Toggle>Toggle item</Toggle>);
    expect(screen.getByRole("switch")).toBeInTheDocument();
    expect(screen.getByRole("switch")).not.toBeChecked();
  });

  it("should support uncontrolled", async () => {
    const { user } = render(
      <Toggle defaultSelected={true}>Toggle item</Toggle>,
    );
    expect(screen.getByRole("switch")).toBeChecked();
    await selectCheckbox(user, screen.getByRole("switch"));
    expect(screen.getByRole("switch")).not.toBeChecked();
  });

  it("should support controlled", async () => {
    const handleChange = vi.fn();
    const { user, rerender } = render(
      <Toggle isSelected={false} onChange={handleChange}>
        Toggle item
      </Toggle>,
    );
    await selectCheckbox(user, screen.getByRole("switch"));
    expect(handleChange).toBeCalled();
    expect(screen.getByRole("switch")).not.toBeChecked();
    rerender(
      <Toggle isSelected={true} onChange={handleChange}>
        Toggle item
      </Toggle>,
    );
    expect(screen.getByRole("switch")).toBeChecked();
  });

  it("should support isDisabled", () => {
    render(<Toggle isDisabled>Toggle item</Toggle>);
    expect(screen.getByRole("switch")).toBeDisabled();
  });

  it("should support isReadOnly", async () => {
    const { user } = render(<Toggle isReadOnly>Toggle item</Toggle>);
    await selectCheckbox(user, screen.getByRole("switch"));
    expect(screen.getByRole("switch")).not.toBeChecked();
  });

  it("should support standalone", async () => {
    const { user } = render(<Toggle aria-label="Toggle item" />);
    await selectCheckbox(user, screen.getByRole("switch"));
    expect(screen.getByRole("switch")).toBeChecked();
  });

  it("should apply the primary variant class by default", () => {
    const { container } = render(<Toggle>Toggle item</Toggle>);
    expect(container.querySelector("span")).toHaveAttribute(
      "class",
      expect.stringContaining("variantPrimary"),
    );
  });

  it("should apply the success variant class", () => {
    const { container } = render(
      <Toggle variant="success">Toggle item</Toggle>,
    );
    expect(container.querySelector("span")).toHaveAttribute(
      "class",
      expect.stringContaining("variantSuccess"),
    );
  });

  it("should apply the danger variant class", () => {
    const { container } = render(<Toggle variant="danger">Toggle item</Toggle>);
    expect(container.querySelector("span")).toHaveAttribute(
      "class",
      expect.stringContaining("variantDanger"),
    );
  });

  it("should render a 32x16 switch by default", () => {
    const { container } = render(<Toggle>Toggle item</Toggle>);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("width", "32");
    expect(svg).toHaveAttribute("height", "16");
  });

  it("should support the large size", () => {
    const { container } = render(<Toggle size="lg">Toggle item</Toggle>);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("width", "48");
    expect(svg).toHaveAttribute("height", "24");
    expect(container.querySelector("circle")).toHaveAttribute("r", "9");
  });
});
