import React from "react";
import { render, screen } from "@testing-library/react";
import CheckCircleIcon from "@easypost/easy-ui-icons/CheckCircle";
import { Button } from "./Button";

describe("<Button />", () => {
  it("should render a button", () => {
    render(<Button />);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("should render a button with text", () => {
    render(<Button>Testing</Button>);
    expect(screen.getByText(/testing/i)).toBeInTheDocument();
  });

  it("should render an anchor tag", () => {
    render(<Button href="https://www.easypost.com/">Testing</Button>);
    expect(screen.getByText(/testing/i).closest("a")).toHaveAttribute(
      "href",
      "https://www.easypost.com/",
    );
  });

  it("should render a button with an icon", () => {
    render(<Button iconAtStart={CheckCircleIcon} />);
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(screen.getByRole("img", { hidden: true })).toBeInTheDocument();
  });

  it("should apply the primary color class", () => {
    render(<Button />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("colorPrimary"),
    );
  });

  it("should apply the secondary color class", () => {
    render(<Button color="secondary" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("colorSecondary"),
    );
  });

  it("should apply the outlined variant class", () => {
    render(<Button variant="outlined" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("variantOutlined"),
    );
  });

  it("should apply the ghost variant class", () => {
    render(<Button variant="ghost" color="neutral" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("variantGhost"),
    );
  });

  it("should apply the outlined variant class with a color", () => {
    render(<Button color="warning" variant="outlined" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("variantOutlined"),
    );
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("colorWarning"),
    );
  });

  describe("soft variant", () => {
    let warn: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
      warn.mockRestore();
    });

    it("should apply the soft variant class", () => {
      render(<Button variant="soft" />);
      expect(screen.getByRole("button")).toHaveAttribute(
        "class",
        expect.stringContaining("variantSoft"),
      );
    });

    it.each([
      ["primary", "colorPrimary"],
      ["secondary", "colorSecondary"],
      ["success", "colorSuccess"],
      ["warning", "colorWarning"],
      ["neutral", "colorNeutral"],
      ["support", "colorSupport"],
      ["inverse", "colorInverse"],
    ] as const)(
      "should support the color '%s' without warning",
      (color, className) => {
        render(<Button variant="soft" color={color} />);
        expect(screen.getByRole("button")).toHaveAttribute(
          "class",
          expect.stringContaining(className),
        );
        expect(warn).not.toHaveBeenCalled();
      },
    );

    it("should render an anchor with the soft variant class", () => {
      render(
        <Button variant="soft" href="https://www.easypost.com/">
          Login
        </Button>,
      );
      const anchor = screen.getByText("Login").closest("a");
      expect(anchor).toHaveAttribute("href", "https://www.easypost.com/");
      expect(anchor).toHaveAttribute(
        "class",
        expect.stringContaining("variantSoft"),
      );
    });

    it("should apply the small size class", () => {
      render(<Button variant="soft" size="sm" />);
      expect(screen.getByRole("button")).toHaveAttribute(
        "class",
        expect.stringContaining("sizeSm"),
      );
    });

    it("should render a disabled soft button", () => {
      render(<Button variant="soft" isDisabled />);
      expect(screen.getByRole("button")).toBeDisabled();
    });
  });

  it("should render a disabled button", () => {
    render(<Button isDisabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should not support className", () => {
    // @ts-expect-error testing className omission
    render(<Button className="extend" />);
    expect(screen.getByRole("button")).not.toHaveAttribute(
      "class",
      expect.stringContaining("extend"),
    );
    // keep existing button class
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("_Button_"),
    );
  });

  it("should apply the large size class", () => {
    render(<Button size="lg" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeLg"),
    );
  });

  it.each([
    ["sm", "xs"],
    ["md", "sm"],
    ["lg", "md"],
  ] as const)(
    "should size the icon of a '%s' button to '%s'",
    (size, iconSize) => {
      const { container } = render(
        <Button size={size} iconAtStart={CheckCircleIcon} />,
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
