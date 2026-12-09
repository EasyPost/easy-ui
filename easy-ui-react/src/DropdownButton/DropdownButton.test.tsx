import React from "react";
import { render, screen } from "@testing-library/react";
import { DropdownButton } from "./DropdownButton";

describe("<DropdownButton />", () => {
  it("should render a button with icon", () => {
    render(<DropdownButton />);
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(screen.getByRole("img", { hidden: true })).toBeInTheDocument();
  });

  it("should render a button with text", () => {
    render(<DropdownButton>Testing</DropdownButton>);
    expect(screen.getByText(/testing/i)).toBeInTheDocument();
  });

  it("should apply the primary color class", () => {
    render(<DropdownButton />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("colorPrimary"),
    );
  });

  it("should apply the secondary color class", () => {
    render(<DropdownButton color="secondary" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("colorSecondary"),
    );
  });

  it("should apply the outlined variant class", () => {
    render(<DropdownButton variant="outlined" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("variantOutlined"),
    );
  });

  it("should render a disabled button", () => {
    render(<DropdownButton isDisabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should apply the medium size class by default", () => {
    render(<DropdownButton />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeMd"),
    );
  });

  it.each([
    ["sm", "sizeSm", "xs"],
    ["md", "sizeMd", "sm"],
    ["lg", "sizeLg", "md"],
  ] as const)(
    "should apply the '%s' size class and a matching chevron",
    (size, className, iconSize) => {
      const { container } = render(<DropdownButton size={size} />);
      expect(screen.getByRole("button")).toHaveAttribute(
        "class",
        expect.stringContaining(className),
      );
      // The icon's size rides on an inline custom property
      expect(
        container.querySelector("span[style*='--ezui-c-icon-size']"),
      ).toHaveAttribute(
        "style",
        expect.stringContaining(`size-icon-${iconSize})`),
      );
    },
  );
});
