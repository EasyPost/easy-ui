import { act, screen } from "@testing-library/react";
import React, { useState } from "react";
import { vi } from "vitest";
import { Key } from "react-aria-components";
import { mockGetComputedStyle, render } from "../utilities/test";
import { TextField } from "../TextField";
import { ComboBox, ComboBoxProps } from "./ComboBox";

type Fruit = { id: number; name: string };

const fruits: Fruit[] = [
  { id: 1, name: "Apple" },
  { id: 2, name: "Banana" },
  { id: 3, name: "Cherry" },
];

describe("<ComboBox />", () => {
  let restoreGetComputedStyle: () => void;

  beforeEach(() => {
    restoreGetComputedStyle = mockGetComputedStyle();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    restoreGetComputedStyle();
  });

  it("should render a labeled combobox", () => {
    render(getComboBox());
    expect(screen.getByRole("combobox", { name: "Fruit" })).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should filter options as the user types", async () => {
    const { user } = render(getComboBox());
    await user.type(screen.getByRole("combobox"), "ban");
    expect(screen.getByRole("option", { name: "Banana" })).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "Apple" }),
    ).not.toBeInTheDocument();
  });

  it("should fill the input with the selected option", async () => {
    const onSelectionChange = vi.fn();
    const { user } = render(getComboBox({ onSelectionChange }));
    await user.type(screen.getByRole("combobox"), "ch");
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    expect(onSelectionChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("combobox")).toHaveValue("Cherry");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should select the focused option with Enter", async () => {
    const onSelectionChange = vi.fn();
    const { user } = render(getComboBox({ onSelectionChange }));
    await user.type(screen.getByRole("combobox"), "a");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onSelectionChange).toHaveBeenCalledWith(1);
  });

  it("should fill a controlled input with the selected option", async () => {
    function Controlled() {
      const [inputValue, setInputValue] = useState("");
      return getComboBox({
        allowsCustomValue: true,
        inputValue,
        onInputChange: setInputValue,
      });
    }
    const { user } = render(<Controlled />);
    await user.type(screen.getByRole("combobox"), "ch");
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    expect(screen.getByRole("combobox")).toHaveValue("Cherry");
  });

  it("should leave the input to onSelectionChange when selection and input are both controlled", async () => {
    function Controlled() {
      const [selectedKey, setSelectedKey] = useState<Key | null>(null);
      const [inputValue, setInputValue] = useState("");
      return getComboBox({
        selectedKey,
        onSelectionChange: (key) => {
          setSelectedKey(key);
          setInputValue(fruits.find((f) => f.id === key)?.name ?? "");
        },
        inputValue,
        onInputChange: setInputValue,
      });
    }
    const { user } = render(<Controlled />);
    await user.type(screen.getByRole("combobox"), "ch");
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    expect(screen.getByRole("combobox")).toHaveValue("Cherry");
  });

  it("should keep free text with allowsCustomValue", async () => {
    const { user } = render(getComboBox({ allowsCustomValue: true }));
    await user.type(screen.getByRole("combobox"), "Durian");
    await user.tab();
    expect(screen.getByRole("combobox")).toHaveValue("Durian");
  });

  it("should clear the selection when its text is edited with allowsCustomValue", async () => {
    const onSelectionChange = vi.fn();
    const { user } = render(
      getComboBox({ allowsCustomValue: true, onSelectionChange }),
    );
    await user.type(screen.getByRole("combobox"), "ch");
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(3);
    await user.type(screen.getByRole("combobox"), " pie");
    await user.tab();
    expect(screen.getByRole("combobox")).toHaveValue("Cherry pie");
    expect(onSelectionChange).toHaveBeenLastCalledWith(null);
  });

  it("should revert edited text to the selection without allowsCustomValue", async () => {
    const onSelectionChange = vi.fn();
    const { user } = render(getComboBox({ onSelectionChange }));
    await user.type(screen.getByRole("combobox"), "ch");
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    await user.type(screen.getByRole("combobox"), " pie");
    await user.tab();
    expect(screen.getByRole("combobox")).toHaveValue("Cherry");
    expect(onSelectionChange).toHaveBeenLastCalledWith(3);
  });

  it("should describe the input with helper text", () => {
    render(getComboBox({ helperText: "Pick one" }));
    expect(screen.getByRole("combobox")).toHaveAccessibleDescription(
      "Pick one",
    );
  });

  it("should show error text in place of helper text when invalid", () => {
    render(
      getComboBox({
        helperText: "Pick one",
        errorText: "Required",
        validationState: "invalid",
      }),
    );
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Required");
    expect(screen.queryByText("Pick one")).not.toBeInTheDocument();
  });

  it("should mark the input as required", () => {
    render(getComboBox({ isRequired: true }));
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-required",
      "true",
    );
  });

  it("should mark its label when required, outside the accessible name", () => {
    render(getComboBox({ isRequired: true }));
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("combobox", { name: "Fruit" })).toBeInTheDocument();
  });

  it("should render its label like other input fields", () => {
    render(
      <>
        <TextField label="Text field" />
        {getComboBox({ label: "Combo box" })}
      </>,
    );
    const textFieldLabel = screen.getByText("Text field");
    const comboBoxLabel = screen.getByText("Combo box");
    expect(comboBoxLabel.tagName).toBe(textFieldLabel.tagName);
    expect(comboBoxLabel.className).toBe(textFieldLabel.className);
    expect(comboBoxLabel.parentElement?.className).toBe(
      textFieldLabel.parentElement?.className,
    );
  });

  it("should render its caption like other input fields", () => {
    render(
      <>
        <TextField label="Text field" helperText="Text field help" />
        {getComboBox({ helperText: "Combo box help" })}
      </>,
    );
    const textFieldCaption = screen.getByText("Text field help");
    const comboBoxCaption = screen.getByText("Combo box help");
    expect(comboBoxCaption.className).toBe(textFieldCaption.className);
    expect(comboBoxCaption.parentElement?.className).toBe(
      textFieldCaption.parentElement?.className,
    );
  });

  it("should render option descriptions", async () => {
    const { user } = render(
      <ComboBox label="Rate adjustment">
        <ComboBox.Option id="standard" description="Added to all shipments">
          Standard
        </ComboBox.Option>
      </ComboBox>,
    );
    await user.type(screen.getByRole("combobox"), "s");
    expect(screen.getByRole("option", { name: /Standard/ })).toHaveTextContent(
      "Added to all shipments",
    );
  });

  it.each([
    ["md", "2.25rem", "body1", "label2"],
    ["sm", "1.75rem", "label2", "caption2"],
  ] as const)(
    "should size its menu to a %s field",
    async (size, itemHeight, labelVariant, descriptionVariant) => {
      const { user } = render(
        <ComboBox label="Rate adjustment" size={size}>
          <ComboBox.Option id="standard" description="Added to all shipments">
            Standard
          </ComboBox.Option>
        </ComboBox>,
      );
      await user.type(screen.getByRole("combobox"), "s");
      expect(getMenuItemHeight(screen.getByRole("listbox"))).toBe(itemHeight);
      expect(screen.getByText("Standard")).toHaveAttribute(
        "class",
        expect.stringContaining(labelVariant),
      );
      expect(screen.getByText("Added to all shipments")).toHaveAttribute(
        "class",
        expect.stringContaining(descriptionVariant),
      );
    },
  );

  it("should group options into sections", async () => {
    const { user } = render(
      <ComboBox label="Fruit">
        <ComboBox.Section aria-label="Citrus">
          <ComboBox.Option id="lemon">Lemon</ComboBox.Option>
        </ComboBox.Section>
        <ComboBox.Section aria-label="Berries">
          <ComboBox.Option id="lingonberry">Lingonberry</ComboBox.Option>
        </ComboBox.Section>
      </ComboBox>,
    );
    await user.type(screen.getByRole("combobox"), "l");
    expect(screen.getByRole("group", { name: "Citrus" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Berries" })).toBeInTheDocument();
  });

  it("should not select a disabled option", async () => {
    const onSelectionChange = vi.fn();
    const { user } = render(
      getComboBox({ disabledKeys: [2], onSelectionChange }),
    );
    await user.type(screen.getByRole("combobox"), "ban");
    const option = screen.getByRole("option", { name: "Banana" });
    expect(option).toHaveAttribute("aria-disabled", "true");
    await user.click(option);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("should filter defaultItems that load after it renders", async () => {
    const { user, rerender } = render(getComboBox({ defaultItems: [] }));
    rerender(getComboBox({ defaultItems: fruits }));
    await user.type(screen.getByRole("combobox"), "ban");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option", { name: "Banana" })).toBeInTheDocument();
  });

  it("should open the full list with the dropdown button", async () => {
    const { user } = render(getComboBox());
    await user.click(screen.getByRole("button"));
    expect(screen.getAllByRole("option")).toHaveLength(fruits.length);
  });

  it("should show every option from the dropdown button, even after filtering", async () => {
    const { user } = render(getComboBox());
    await user.type(screen.getByRole("combobox"), "ban");
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button"));
    expect(screen.getAllByRole("option")).toHaveLength(fruits.length);
  });

  it("should keep the dropdown button out of the tab order", () => {
    render(getComboBox());
    expect(screen.getByRole("button")).toHaveAttribute("tabindex", "-1");
  });

  it("should disable the dropdown button with the field", () => {
    render(getComboBox({ isDisabled: true }));
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should hide the dropdown button with hideDropdownButton", () => {
    render(getComboBox({ hideDropdownButton: true }));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("should keep the dropdown button while loading", () => {
    render(getComboBox({ isLoading: true }));
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("should warn when it has no label", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(getComboBox({ label: undefined }));
    expect(warn).toHaveBeenCalledWith(
      "An aria-label must be provided if omitting `label`",
    );
    warn.mockRestore();
  });

  it("should show a loading indicator", () => {
    render(getComboBox({ isLoading: true }));
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("should render a footer that isn't an option", async () => {
    const { user } = render(
      getComboBox({
        footer: "Powered by Google",
      }),
    );
    await user.type(screen.getByRole("combobox"), "a");
    expect(screen.getByText("Powered by Google")).toBeInTheDocument();
    expect(screen.getByRole("listbox")).not.toHaveTextContent(
      "Powered by Google",
    );
    expect(
      screen.queryByRole("option", { name: "Powered by Google" }),
    ).not.toBeInTheDocument();
  });

  it("should open the list when fetched options arrive after typing", async () => {
    const { user } = render(<AsyncComboBox />);
    await user.type(screen.getByRole("combobox"), "app");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByRole("option", { name: "Apple" })).toBeInTheDocument();
  });

  it("should not reopen the list when fetched options arrive after a selection", async () => {
    const onSelectionChange = vi.fn();
    const { user } = render(
      <AsyncComboBox onSelectionChange={onSelectionChange} />,
    );
    await user.type(screen.getByRole("combobox"), "app");
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    await user.click(screen.getByRole("option", { name: "Apple" }));
    expect(onSelectionChange).toHaveBeenCalledWith(1);
    // Selecting fills the input, which refetches.
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should not reopen the list after Escape", async () => {
    const { user } = render(<AsyncComboBox />);
    await user.type(screen.getByRole("combobox"), "app");
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should put inputProps on the input, through re-renders", async () => {
    const getOptedOutComboBox = (isLoading: boolean) => (
      <ComboBox
        label="Fruit"
        defaultItems={fruits}
        isLoading={isLoading}
        data-testid="street"
        inputProps={{
          "data-1p-ignore": true,
          "data-lpignore": "true",
          "data-bwignore": true,
          "data-form-type": "other",
        }}
      >
        {(item) => <ComboBox.Option id={item.id}>{item.name}</ComboBox.Option>}
      </ComboBox>
    );
    const { user, rerender } = render(getOptedOutComboBox(false));
    const input = screen.getByRole("combobox");
    await user.type(input, "a");
    rerender(getOptedOutComboBox(true));
    expect(screen.getByRole("combobox")).toBe(input);
    expect(input).toHaveAttribute("data-1p-ignore", "true");
    expect(input).toHaveAttribute("data-lpignore", "true");
    expect(input).toHaveAttribute("data-bwignore", "true");
    expect(input).toHaveAttribute("data-form-type", "other");
    expect(document.querySelector("[data-form-type]")).toBe(input);
    expect(screen.getByTestId("street")).not.toBe(input);
    expect(screen.getByTestId("street")).toContainElement(input);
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

function getComboBox(props: Partial<ComboBoxProps<Fruit>> = {}) {
  return (
    <ComboBox label="Fruit" defaultItems={fruits} {...props}>
      {(item) => <ComboBox.Option id={item.id}>{item.name}</ComboBox.Option>}
    </ComboBox>
  );
}

/** Mimics a debounced fetch: options for the input arrive 250ms later. */
function AsyncComboBox({
  onSelectionChange,
}: {
  onSelectionChange?: (key: Key | null) => void;
}) {
  const [inputValue, setInputValue] = useState("");
  const [items, setItems] = useState<Fruit[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  const onInputChange = (value: string) => {
    setInputValue(value);
    clearTimeout(timeoutRef.current);
    setIsLoading(true);
    timeoutRef.current = setTimeout(() => {
      setItems(
        fruits.filter((f) =>
          f.name.toLowerCase().includes(value.toLowerCase()),
        ),
      );
      setIsLoading(false);
    }, 250);
  };

  return (
    <ComboBox
      aria-label="Fruit"
      allowsCustomValue
      inputValue={inputValue}
      onInputChange={onInputChange}
      items={items}
      isLoading={isLoading}
      onSelectionChange={onSelectionChange}
    >
      {(item) => <ComboBox.Option id={item.id}>{item.name}</ComboBox.Option>}
    </ComboBox>
  );
}
