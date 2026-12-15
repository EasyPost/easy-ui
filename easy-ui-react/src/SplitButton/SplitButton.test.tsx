import { screen } from "@testing-library/react";
import React from "react";
import { vi } from "vitest";
import { Menu } from "../Menu";
import { mockGetComputedStyle, render } from "../utilities/test";
import { SplitButton, SplitButtonProps } from "./SplitButton";

describe("<SplitButton />", () => {
  let restoreGetComputedStyle: () => void;

  beforeEach(() => {
    restoreGetComputedStyle = mockGetComputedStyle();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    restoreGetComputedStyle();
  });

  it("renders a named group of the action and the menu trigger", () => {
    render(getSplitButton());
    const group = screen.getByRole("group", { name: "Deploy" });
    expect(group).toHaveAttribute(
      "class",
      expect.stringContaining("variantFilled"),
    );
    expect(group).toHaveAttribute(
      "class",
      expect.stringContaining("colorPrimary"),
    );
    expect(screen.getByRole("button", { name: "Deploy" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "More deploy options" }),
    ).toHaveAttribute("aria-haspopup", "true");
  });

  it("runs the action without opening the menu", async () => {
    const handleDeploy = vi.fn();
    const { user } = render(getSplitButton({ onDeploy: handleDeploy }));
    await user.click(screen.getByRole("button", { name: "Deploy" }));
    expect(handleDeploy).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens the menu from the trigger and reports its choice", async () => {
    const handleAction = vi.fn();
    const { user } = render(getSplitButton({ onAction: handleAction }));
    await user.click(
      screen.getByRole("button", { name: "More deploy options" }),
    );
    await user.click(
      screen.getByRole("menuitem", { name: "Deploy to staging" }),
    );
    expect(handleAction).toHaveBeenCalledWith("staging");
  });

  it("sets the variant and size on the group", () => {
    render(getSplitButton({ props: { variant: "outlined", size: "sm" } }));
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute(
      "class",
      expect.stringContaining("variantOutlined"),
    );
    expect(group).toHaveAttribute("class", expect.stringContaining("sizeSm"));
  });

  it("disables both halves from the root", () => {
    render(getSplitButton({ props: { isDisabled: true } }));
    screen
      .getAllByRole("button")
      .forEach((button) => expect(button).toBeDisabled());
  });

  it("disables one half on its own", () => {
    render(
      <SplitButton aria-label="Deploy">
        <SplitButton.Action isDisabled>Deploy</SplitButton.Action>
        <Menu>
          <Menu.Trigger>
            <SplitButton.MenuTrigger aria-label="More deploy options" />
          </Menu.Trigger>
          <Menu.Overlay>
            <Menu.Item key="staging">Deploy to staging</Menu.Item>
          </Menu.Overlay>
        </Menu>
      </SplitButton>,
    );
    expect(screen.getByRole("button", { name: "Deploy" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "More deploy options" }),
    ).not.toBeDisabled();
  });

  it("disables the trigger on its own", () => {
    render(
      <SplitButton aria-label="Deploy">
        <SplitButton.Action>Deploy</SplitButton.Action>
        <Menu>
          <Menu.Trigger>
            <SplitButton.MenuTrigger
              aria-label="More deploy options"
              isDisabled
            />
          </Menu.Trigger>
          <Menu.Overlay>
            <Menu.Item key="staging">Deploy to staging</Menu.Item>
          </Menu.Overlay>
        </Menu>
      </SplitButton>,
    );
    expect(screen.getByRole("button", { name: "Deploy" })).not.toBeDisabled();
    expect(
      screen.getByRole("button", { name: "More deploy options" }),
    ).toBeDisabled();
  });

  it("tabs to each half and opens the menu from the keyboard", async () => {
    const { user } = render(getSplitButton());
    await user.tab();
    expect(screen.getByRole("button", { name: "Deploy" })).toHaveFocus();
    await user.tab();
    expect(
      screen.getByRole("button", { name: "More deploy options" }),
    ).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it.each([
    ["sm", "1.75rem"],
    ["md", "2.25rem"],
    ["lg", "2.25rem"],
  ] as const)(
    "opens a menu sized to a '%s' split button",
    async (size, height) => {
      const { user } = render(getSplitButton({ props: { size } }));
      await user.click(
        screen.getByRole("button", { name: "More deploy options" }),
      );
      const surface = screen.getByRole("menu").parentElement as HTMLElement;
      expect(surface.style.getPropertyValue("--ezui-c-menu-item-height")).toBe(
        height,
      );
    },
  );
});

function getSplitButton({
  props = {},
  onDeploy = () => {},
  onAction = () => {},
}: {
  props?: Partial<SplitButtonProps>;
  onDeploy?: () => void;
  onAction?: (key: React.Key) => void;
} = {}) {
  return (
    <SplitButton aria-label="Deploy" {...props}>
      <SplitButton.Action onPress={onDeploy}>Deploy</SplitButton.Action>
      <Menu>
        <Menu.Trigger>
          <SplitButton.MenuTrigger aria-label="More deploy options" />
        </Menu.Trigger>
        <Menu.Overlay onAction={onAction}>
          <Menu.Item key="staging">Deploy to staging</Menu.Item>
          <Menu.Item key="schedule">Schedule deploy…</Menu.Item>
        </Menu.Overlay>
      </Menu>
    </SplitButton>
  );
}
