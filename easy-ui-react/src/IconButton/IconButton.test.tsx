import React from "react";
import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
import { render, screen } from "@testing-library/react";
import { IconButton } from "./IconButton";

describe("<IconButton />", () => {
  it("should render a button with an icon", () => {
    render(<IconButton icon={ArrowBackIcon} accessibilityLabel="Back" />);
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(screen.getByRole("img", { hidden: true })).toBeInTheDocument();
  });

  it("should apply the primary color class", () => {
    render(<IconButton icon={ArrowBackIcon} accessibilityLabel="Back" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("colorPrimary"),
    );
  });

  it("should apply the secondary color class", () => {
    render(
      <IconButton
        color="secondary"
        icon={ArrowBackIcon}
        accessibilityLabel="Back"
      />,
    );
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("colorSecondary"),
    );
  });

  it("should apply the outlined variant class", () => {
    render(
      <IconButton
        variant="outlined"
        icon={ArrowBackIcon}
        accessibilityLabel="Back"
      />,
    );
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("variantOutlined"),
    );
  });

  it("should render a disabled button", () => {
    render(
      <IconButton icon={ArrowBackIcon} accessibilityLabel="Back" isDisabled />,
    );
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should apply the medium size class by default", () => {
    render(<IconButton icon={ArrowBackIcon} accessibilityLabel="Back" />);
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeMd"),
    );
  });

  it("should apply the small size class", () => {
    render(
      <IconButton size="sm" icon={ArrowBackIcon} accessibilityLabel="Back" />,
    );
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeSm"),
    );
  });

  it("should apply the medium size class", () => {
    render(
      <IconButton size="md" icon={ArrowBackIcon} accessibilityLabel="Back" />,
    );
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeMd"),
    );
  });

  it("should apply the extra small size class with a 16px icon", () => {
    const { container } = render(
      <IconButton size="xs" icon={ArrowBackIcon} accessibilityLabel="Back" />,
    );
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeXs"),
    );
    // The icon's size rides on an inline custom property, `xs` being 16px.
    expect(
      container.querySelector("span[style*='--ezui-c-icon-size']"),
    ).toHaveAttribute("style", expect.stringContaining("size-icon-xs"));
  });

  it("should apply the large size class", () => {
    render(
      <IconButton size="lg" icon={ArrowBackIcon} accessibilityLabel="Back" />,
    );
    expect(screen.getByRole("button")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeLg"),
    );
  });

  it.each([
    ["xs", "xs"],
    ["sm", "xs"],
    ["md", "sm"],
    ["lg", "md"],
  ] as const)(
    "should size the icon of a '%s' button to '%s'",
    (size, iconSize) => {
      const { container } = render(
        <IconButton
          size={size}
          icon={ArrowBackIcon}
          accessibilityLabel="Back"
        />,
      );
      expect(
        container.querySelector("span[style*='--ezui-c-icon-size']"),
      ).toHaveAttribute(
        "style",
        expect.stringContaining(`size-icon-${iconSize})`),
      );
    },
  );

  describe("soft variant", () => {
    let warn: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
      warn.mockRestore();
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
      "should apply the soft variant class with the color '%s' without warning",
      (color, className) => {
        render(
          <IconButton
            variant="soft"
            color={color}
            icon={ArrowBackIcon}
            accessibilityLabel="Back"
          />,
        );
        const button = screen.getByRole("button");
        expect(button).toHaveAttribute(
          "class",
          expect.stringContaining("variantSoft"),
        );
        expect(button).toHaveAttribute(
          "class",
          expect.stringContaining(className),
        );
        expect(warn).not.toHaveBeenCalled();
      },
    );

    it.each(["xs", "sm", "md"] as const)(
      "should apply the '%s' size class",
      (size) => {
        render(
          <IconButton
            variant="soft"
            size={size}
            icon={ArrowBackIcon}
            accessibilityLabel="Back"
          />,
        );
        expect(screen.getByRole("button")).toHaveAttribute(
          "class",
          expect.stringContaining(
            `size${size[0].toUpperCase()}${size.slice(1)}`,
          ),
        );
      },
    );
  });

  describe("ghost variant", () => {
    let warn: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
      warn.mockRestore();
    });

    it("should apply the ghost variant class", () => {
      render(
        <IconButton
          variant="ghost"
          icon={ArrowBackIcon}
          accessibilityLabel="Back"
        />,
      );
      expect(screen.getByRole("button")).toHaveAttribute(
        "class",
        expect.stringContaining("variantGhost"),
      );
      expect(warn).not.toHaveBeenCalled();
    });

    it.each([
      ["primary", "colorPrimary"],
      ["secondary", "colorSecondary"],
      ["support", "colorSupport"],
      ["warning", "colorWarning"],
      ["inverse", "colorInverse"],
    ] as const)(
      "should support the outlined color '%s' without warning",
      (color, className) => {
        render(
          <IconButton
            variant="ghost"
            color={color}
            icon={ArrowBackIcon}
            accessibilityLabel="Back"
          />,
        );
        expect(screen.getByRole("button")).toHaveAttribute(
          "class",
          expect.stringContaining(className),
        );
        expect(warn).not.toHaveBeenCalled();
      },
    );

    it("should warn about an unsupported color", () => {
      render(
        <IconButton
          variant="ghost"
          color="success"
          icon={ArrowBackIcon}
          accessibilityLabel="Back"
        />,
      );
      expect(warn).toHaveBeenCalledWith(
        "The color 'success' is not supported with the 'ghost' variant",
      );
    });

    it("should apply the small size class", () => {
      render(
        <IconButton
          variant="ghost"
          size="sm"
          icon={ArrowBackIcon}
          accessibilityLabel="Back"
        />,
      );
      expect(screen.getByRole("button")).toHaveAttribute(
        "class",
        expect.stringContaining("sizeSm"),
      );
      expect(warn).not.toHaveBeenCalled();
    });

    it("should apply the extra small size class", () => {
      render(
        <IconButton
          variant="ghost"
          size="xs"
          icon={ArrowBackIcon}
          accessibilityLabel="Back"
        />,
      );
      expect(screen.getByRole("button")).toHaveAttribute(
        "class",
        expect.stringContaining("sizeXs"),
      );
      expect(warn).not.toHaveBeenCalled();
    });
  });
});
