import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { vi } from "vitest";
import { InlineAlert } from "./InlineAlert";

describe("<InlineAlert />", () => {
  it("renders a landmark named by its title", () => {
    render(
      <InlineAlert>
        <InlineAlert.Title>Action needed</InlineAlert.Title>
        <InlineAlert.Description>
          Update your payment method.
        </InlineAlert.Description>
      </InlineAlert>,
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
      <InlineAlert aria-label="Account notice">
        <InlineAlert.Title>Action needed</InlineAlert.Title>
      </InlineAlert>,
    );
    expect(
      screen.getByRole("region", { name: "Account notice" }),
    ).toBeInTheDocument();
  });

  it("keeps a visually hidden title in the accessibility tree", () => {
    render(
      <InlineAlert>
        <InlineAlert.Title visuallyHidden>
          Two-factor authentication
        </InlineAlert.Title>
        <InlineAlert.Description>Enable it now.</InlineAlert.Description>
      </InlineAlert>,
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
      <InlineAlert>
        <InlineAlert.Title as="h3">Heads up</InlineAlert.Title>
      </InlineAlert>,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Heads up" }),
    ).toBeInTheDocument();
  });

  it("defaults to the subtleFill fill style", () => {
    render(
      <InlineAlert>
        <InlineAlert.Title>Info</InlineAlert.Title>
      </InlineAlert>,
    );
    expect(screen.getByRole("region")).toHaveClass(/fillStyleSubtleFill/);
  });

  it("applies status, size, padding, and fill style classes", () => {
    render(
      <InlineAlert status="error" size="lg" padding="sm" fillStyle="border">
        <InlineAlert.Title>Error</InlineAlert.Title>
      </InlineAlert>,
    );
    const alert = screen.getByRole("region");
    expect(alert).toHaveClass(/statusError/);
    expect(alert).toHaveClass(/sizeLg/);
    expect(alert).toHaveClass(/paddingSm/);
    expect(alert).toHaveClass(/fillStyleBorder/);
  });

  it("scales the title and description with size", () => {
    render(
      <InlineAlert size="sm">
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.Description>Description</InlineAlert.Description>
      </InlineAlert>,
    );
    expect(screen.getByText("Title")).toHaveClass(/subtitle2/);
    expect(screen.getByText("Description")).toHaveClass(/caption/);
  });

  it("renders the status icon unless hideIcon is set", () => {
    const { container, rerender } = render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
      </InlineAlert>,
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
    rerender(
      <InlineAlert hideIcon>
        <InlineAlert.Title>Title</InlineAlert.Title>
      </InlineAlert>,
    );
    expect(container.querySelector("svg")).not.toBeInTheDocument();
  });

  it("renders the primary action before the secondary action", () => {
    render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.PrimaryAction>Primary</InlineAlert.PrimaryAction>
        <InlineAlert.SecondaryAction>Secondary</InlineAlert.SecondaryAction>
      </InlineAlert>,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Primary", "Secondary"]);
  });

  it("renders an action with href as a link", () => {
    render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.PrimaryAction href="/billing">
          Update
        </InlineAlert.PrimaryAction>
      </InlineAlert>,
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
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.PrimaryAction href="https://example.com" target="_blank">
          API docs
        </InlineAlert.PrimaryAction>
      </InlineAlert>,
    );
    expect(
      screen.getByRole("link", { name: "API docs (opens in a new tab)" }),
    ).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders an action with only onPress as a button", () => {
    render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.SecondaryAction onPress={() => {}}>
          Dismiss
        </InlineAlert.SecondaryAction>
      </InlineAlert>,
    );
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("calls an action's onPress", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.PrimaryAction onPress={onPress}>
          Update
        </InlineAlert.PrimaryAction>
      </InlineAlert>,
    );
    await user.click(screen.getByRole("button", { name: "Update" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("renders a dismiss button only with onDismiss", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const { rerender } = render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
      </InlineAlert>,
    );
    expect(
      screen.queryByRole("button", { name: "Dismiss alert" }),
    ).not.toBeInTheDocument();
    rerender(
      <InlineAlert onDismiss={onDismiss}>
        <InlineAlert.Title>Title</InlineAlert.Title>
      </InlineAlert>,
    );
    await user.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("moves focus to itself with autoFocus", () => {
    render(
      <InlineAlert autoFocus>
        <InlineAlert.Title>Title</InlineAlert.Title>
      </InlineAlert>,
    );
    expect(screen.getByRole("region")).toHaveFocus();
  });

  it("warns when there's neither a title nor an aria-label", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <InlineAlert>
        <InlineAlert.Description>No name</InlineAlert.Description>
      </InlineAlert>,
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "include an <InlineAlert.Title /> or an `aria-label`",
      ),
    );
    warn.mockRestore();
  });

  it("doesn't warn when aria-label names an alert without a title", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <InlineAlert aria-label="Notice">
        <InlineAlert.Description>Named by aria-label</InlineAlert.Description>
      </InlineAlert>,
    );
    expect(warn).not.toHaveBeenCalled();
    expect(screen.getByRole("region", { name: "Notice" })).toBeInTheDocument();
    warn.mockRestore();
  });

  it("lays out an alert without a title like one with a hidden title", () => {
    render(
      <InlineAlert aria-label="Notice">
        <InlineAlert.Description>No title</InlineAlert.Description>
      </InlineAlert>,
    );
    expect(screen.getByRole("region")).toHaveClass(/titleHidden/);
  });

  it("throws when a part renders outside an InlineAlert", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<InlineAlert.Title>Orphan</InlineAlert.Title>)).toThrow(
      "InlineAlert.Title must be rendered inside an InlineAlert",
    );
    error.mockRestore();
  });

  it("separates two actions with a decorative dot", () => {
    const { container } = render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.PrimaryAction>Primary</InlineAlert.PrimaryAction>
        <InlineAlert.SecondaryAction>Secondary</InlineAlert.SecondaryAction>
      </InlineAlert>,
    );
    const separator = container.querySelector('[class*="actionSeparator"]');
    expect(separator).toHaveAttribute("aria-hidden", "true");
  });

  it("omits the separator with a single action", () => {
    const { container } = render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.PrimaryAction>Primary</InlineAlert.PrimaryAction>
      </InlineAlert>,
    );
    expect(
      container.querySelector('[class*="actionSeparator"]'),
    ).not.toBeInTheDocument();
  });
});
