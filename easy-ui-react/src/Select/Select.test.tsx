import { screen, within } from "@testing-library/react";
import { UserEvent } from "@testing-library/user-event";
import React from "react";
import { vi } from "vitest";
import {
  mockGetComputedStyle,
  render,
  userClick,
  userKeyboard,
  userTab,
} from "../utilities/test";
import { Select } from "./Select";

describe("<Select />", () => {
  let restoreGetComputedStyle: () => void;

  beforeEach(() => {
    restoreGetComputedStyle = mockGetComputedStyle();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    restoreGetComputedStyle();
  });

  it("should show on trigger click", async () => {
    const { user } = render(getSelect());
    await clickElement(user, screen.getByRole("button"));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("should show expand icon by default", () => {
    render(getSelect());
    expect(screen.getByRole("img", { hidden: true })).toBeInTheDocument();
  });

  it("should announce required in the trigger's accessible name", () => {
    // The trigger is a `button`, which can't carry `aria-required`, so the
    // label's hidden "(required)" is the only cue assistive tech gets.
    render(getSelect({ selectProps: { isRequired: true } }));
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
    const trigger = screen.getByRole("button");
    expect(trigger).toHaveAccessibleName(/^Label \(required\)/);
    expect(trigger).not.toHaveAccessibleName(/\*/);
  });

  it("should not announce required when not required", () => {
    render(getSelect());
    expect(screen.getByRole("button")).not.toHaveAccessibleName(/required/);
  });

  it("should announce (required) from the label necessity indicator", () => {
    render(
      getSelect({
        selectProps: { isRequired: true, necessityIndicator: "label" },
      }),
    );
    expect(screen.getByText("(required)")).not.toHaveAttribute("aria-hidden");
    expect(screen.getByRole("button")).toHaveAccessibleName(
      /^Label \(required\)/,
    );
  });

  it("should display placeholder text", () => {
    render(getSelect({ selectProps: { placeholder: "placeholder" } }));
    expect(screen.getByText("placeholder")).toBeInTheDocument();
  });

  it("should support displaying an uncontrolled default option", () => {
    render(getSelect({ selectProps: { defaultSelectedKey: "3" } }));
    expect(screen.getAllByText("Option 3")[0]).toBeInTheDocument();
  });

  it("should size its menu to a default field", () => {
    render(
      getSelect({
        selectProps: { defaultOpen: true },
        options: [
          <Select.Option key="1" description="Details">
            Option 1
          </Select.Option>,
        ],
      }),
    );
    expect(getMenuItemHeight(screen.getByRole("listbox"))).toBe("2.25rem");
    expect(
      within(screen.getByRole("listbox")).getByText("Option 1"),
    ).toHaveAttribute("class", expect.stringContaining("body1"));
    expect(
      within(screen.getByRole("listbox")).getByText("Details"),
    ).toHaveAttribute("class", expect.stringContaining("label2"));
  });

  it("should match its menu's width to the field, with no floor", () => {
    render(getSelect({ selectProps: { defaultOpen: true } }));
    // The positioned surface around the listbox.
    const surface = screen.getByRole("listbox").parentElement as HTMLElement;
    expect(surface).toHaveStyle({ "--ezui-c-menu-min-width": "0px" });
  });

  it("should size its menu to a small field", () => {
    render(
      getSelect({
        selectProps: { defaultOpen: true, size: "sm" },
        options: [
          <Select.Option key="1" description="Details">
            Option 1
          </Select.Option>,
        ],
      }),
    );
    expect(getMenuItemHeight(screen.getByRole("listbox"))).toBe("1.75rem");
    expect(
      within(screen.getByRole("listbox")).getByText("Option 1"),
    ).toHaveAttribute("class", expect.stringContaining("label2"));
    expect(
      within(screen.getByRole("listbox")).getByText("Details"),
    ).toHaveAttribute("class", expect.stringContaining("caption2"));
  });

  it("should show with defaultOpen", async () => {
    render(getSelect({ selectProps: { defaultOpen: true } }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("should show on trigger keydown", async () => {
    const { user } = render(getSelect());
    await tabToAndEnterKeySelectTrigger(user);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("should be able to be disabled", async () => {
    render(getSelect({ selectProps: { isDisabled: true } }));
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should support helperText", () => {
    render(getSelect({ selectProps: { helperText: "Optional helper text" } }));
    expect(screen.getByText("Optional helper text")).toBeInTheDocument();
  });

  it("should support errorText", () => {
    render(
      getSelect({
        selectProps: {
          errorText: "Optional error text",
          validationState: "invalid",
        },
      }),
    );
    expect(screen.getByText("Optional error text")).toBeInTheDocument();
  });

  it("should support displaying a label with emphasis", () => {
    render(
      getSelect({
        selectProps: {
          isLabelEmphasized: true,
        },
      }),
    );
    expect(screen.getAllByText("Label")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Label")[0].tagName).toBe("STRONG");
  });

  it("should support being controlled", async () => {
    const handleSelectionChange = vi.fn();
    const { user } = render(
      getSelect({
        selectProps: { onSelectionChange: handleSelectionChange },
      }),
    );

    await clickElement(user, screen.getByRole("button"));
    await clickElement(user, screen.queryAllByRole("option")[0]);
    expect(handleSelectionChange).toHaveBeenCalledTimes(1);
  });
  it("should render option descriptions in the dropdown", async () => {
    const { user } = render(
      getSelect({
        options: [
          <Select.Option key="1" description="First description">
            Option 1
          </Select.Option>,
          <Select.Option key="2" description="Second description">
            Option 2
          </Select.Option>,
        ],
      }),
    );

    await clickElement(user, screen.getByRole("button"));

    expect(screen.getByText("First description")).toBeInTheDocument();
    expect(screen.getByText("Second description")).toBeInTheDocument();
  });

  it("should render selected option description in the closed field", () => {
    render(
      getSelect({
        selectProps: { defaultSelectedKey: "1" },
        options: [
          <Select.Option key="1" description="First description">
            Option 1
          </Select.Option>,
          <Select.Option key="2" description="Second description">
            Option 2
          </Select.Option>,
        ],
      }),
    );

    expect(screen.getAllByText("Option 1")[0]).toBeInTheDocument();
    expect(screen.getByText("First description")).toBeInTheDocument();
  });
});

/** The menu row height set on the nearest surface above `el`. */
function getMenuItemHeight(el: HTMLElement) {
  let node: HTMLElement | null = el;
  while (node) {
    const value = node.style.getPropertyValue("--ezui-c-menu-item-height");
    if (value) return value;
    node = node.parentElement;
  }
  return null;
}

function getSelect({
  selectProps = {},
  options = [
    <Select.Option key="1">Option 1</Select.Option>,
    <Select.Option key="2">Option 2</Select.Option>,
    <Select.Option key="3">Option 3</Select.Option>,
  ],
} = {}) {
  return (
    <Select label="Label" {...selectProps}>
      {...options}
    </Select>
  );
}

async function clickElement(user: UserEvent, el: HTMLElement) {
  await userClick(user, el);
}

async function tabToAndEnterKeySelectTrigger(user: UserEvent) {
  await userTab(user);
  await userKeyboard(user, "{enter}");
}
