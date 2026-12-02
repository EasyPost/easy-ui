import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { vi } from "vitest";
import { Banner } from "./Banner";

describe("<Banner />", () => {
  it("renders a landmark named by its title", () => {
    render(
      <Banner>
        <Banner.Title>Action needed</Banner.Title>
        <Banner.Description>Update your payment method.</Banner.Description>
      </Banner>,
    );
    expect(
      screen.getByRole("region", { name: "Action needed" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Action needed" }),
    ).toBeInTheDocument();
  });

  it("lets aria-label override the landmark name", () => {
    render(
      <Banner aria-label="Account notice">
        <Banner.Title>Action needed</Banner.Title>
      </Banner>,
    );
    expect(
      screen.getByRole("region", { name: "Account notice" }),
    ).toBeInTheDocument();
  });

  it("keeps a visually hidden title in the accessibility tree", () => {
    render(
      <Banner>
        <Banner.Title visuallyHidden>Two-factor authentication</Banner.Title>
        <Banner.Description>Enable it now.</Banner.Description>
      </Banner>,
    );
    expect(
      screen.getByRole("region", { name: "Two-factor authentication" }),
    ).toHaveClass(/titleHidden/);
    expect(
      screen.getByRole("heading", { name: "Two-factor authentication" }),
    ).toHaveClass(/visuallyHidden/);
  });

  it("honors the title's heading level", () => {
    render(
      <Banner>
        <Banner.Title as="h3">Heads up</Banner.Title>
      </Banner>,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Heads up" }),
    ).toBeInTheDocument();
  });

  it("applies status, size, padding, and fill style classes", () => {
    render(
      <Banner status="error" size="lg" padding="sm" fillStyle="subtleFill">
        <Banner.Title>Error</Banner.Title>
      </Banner>,
    );
    const banner = screen.getByRole("region");
    expect(banner).toHaveClass(/statusError/);
    expect(banner).toHaveClass(/sizeLg/);
    expect(banner).toHaveClass(/paddingSm/);
    expect(banner).toHaveClass(/fillStyleSubtleFill/);
  });

  it("scales the title and description with size", () => {
    render(
      <Banner size="sm">
        <Banner.Title>Title</Banner.Title>
        <Banner.Description>Description</Banner.Description>
      </Banner>,
    );
    expect(screen.getByText("Title")).toHaveClass(/subtitle2/);
    expect(screen.getByText("Description")).toHaveClass(/caption/);
  });

  it("renders the status icon unless hideIcon is set", () => {
    const { container, rerender } = render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
      </Banner>,
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
    rerender(
      <Banner hideIcon>
        <Banner.Title>Title</Banner.Title>
      </Banner>,
    );
    expect(container.querySelector("svg")).not.toBeInTheDocument();
  });

  it("renders the primary action before the secondary action", () => {
    render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
        <Banner.PrimaryAction>Primary</Banner.PrimaryAction>
        <Banner.SecondaryAction>Secondary</Banner.SecondaryAction>
      </Banner>,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Primary", "Secondary"]);
  });

  it("renders an action with href as a link", () => {
    render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
        <Banner.PrimaryAction href="/billing">Update</Banner.PrimaryAction>
      </Banner>,
    );
    expect(screen.getByRole("link", { name: "Update" })).toHaveAttribute(
      "href",
      "/billing",
    );
    expect(
      screen.queryByRole("button", { name: "Update" }),
    ).not.toBeInTheDocument();
  });

  it("passes link props through to an href action", () => {
    render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
        <Banner.PrimaryAction href="https://example.com" target="_blank">
          API docs
        </Banner.PrimaryAction>
      </Banner>,
    );
    expect(
      screen.getByRole("link", { name: "API docs (opens in a new tab)" }),
    ).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders an action with only onPress as a button", () => {
    render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
        <Banner.SecondaryAction onPress={() => {}}>
          Dismiss
        </Banner.SecondaryAction>
      </Banner>,
    );
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("calls an action's onPress", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
        <Banner.PrimaryAction onPress={onPress}>Update</Banner.PrimaryAction>
      </Banner>,
    );
    await user.click(screen.getByRole("button", { name: "Update" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("renders a dismiss button only with onDismiss", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const { rerender } = render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
      </Banner>,
    );
    expect(
      screen.queryByRole("button", { name: "Dismiss banner" }),
    ).not.toBeInTheDocument();
    rerender(
      <Banner onDismiss={onDismiss}>
        <Banner.Title>Title</Banner.Title>
      </Banner>,
    );
    await user.click(screen.getByRole("button", { name: "Dismiss banner" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("moves focus to itself with autoFocus", () => {
    render(
      <Banner autoFocus>
        <Banner.Title>Title</Banner.Title>
      </Banner>,
    );
    expect(screen.getByRole("region")).toHaveFocus();
  });

  it("warns when the title is missing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <Banner aria-label="Notice">
        <Banner.Description>No title</Banner.Description>
      </Banner>,
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("include a <Banner.Title />"),
    );
    warn.mockRestore();
  });

  it("throws when a part renders outside a Banner", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Banner.Title>Orphan</Banner.Title>)).toThrow(
      "Banner.Title must be rendered inside a Banner",
    );
    error.mockRestore();
  });

  it("separates two actions with a decorative dot", () => {
    const { container } = render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
        <Banner.PrimaryAction>Primary</Banner.PrimaryAction>
        <Banner.SecondaryAction>Secondary</Banner.SecondaryAction>
      </Banner>,
    );
    const separator = container.querySelector('[class*="actionSeparator"]');
    expect(separator).toHaveAttribute("aria-hidden", "true");
  });

  it("omits the separator with a single action", () => {
    const { container } = render(
      <Banner>
        <Banner.Title>Title</Banner.Title>
        <Banner.PrimaryAction>Primary</Banner.PrimaryAction>
      </Banner>,
    );
    expect(
      container.querySelector('[class*="actionSeparator"]'),
    ).not.toBeInTheDocument();
  });
});
