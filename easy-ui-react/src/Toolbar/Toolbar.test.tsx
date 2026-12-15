import { screen } from "@testing-library/react";
import React from "react";
import { vi } from "vitest";
import { Menu } from "../Menu";
import { RadioGroup } from "../RadioGroup";
import { Select } from "../Select";
import { TextField } from "../TextField";
import { render, userClick, userKeyboard } from "../utilities/test";
import { Toolbar } from "./Toolbar";

describe("<Toolbar />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders a labeled toolbar", () => {
    render(
      <Toolbar aria-label="Filters">
        <Toolbar.Button>Upload</Toolbar.Button>
      </Toolbar>,
    );
    const toolbar = screen.getByRole("toolbar", { name: "Filters" });
    expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");
  });

  it("presses a toolbar button", async () => {
    const onPress = vi.fn();
    const { user } = render(
      <Toolbar aria-label="Actions">
        <Toolbar.Button onPress={onPress}>Upload</Toolbar.Button>
      </Toolbar>,
    );
    await userClick(user, screen.getByRole("button", { name: "Upload" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("labels an icon-only button", () => {
    render(
      <Toolbar aria-label="Actions">
        <Toolbar.Button icon={() => <svg />} aria-label="Settings" />
      </Toolbar>,
    );
    expect(
      screen.getByRole("button", { name: "Settings" }),
    ).toBeInTheDocument();
  });

  it("renders a link when given an href", () => {
    render(
      <Toolbar aria-label="Actions">
        <Toolbar.Button href="/docs">Docs</Toolbar.Button>
      </Toolbar>,
    );
    expect(screen.getByText("Docs").closest("a")).toHaveAttribute(
      "href",
      "/docs",
    );
  });

  it("moves between controls with the arrow keys", async () => {
    const { user } = render(
      <Toolbar aria-label="Actions">
        <Toolbar.Button>One</Toolbar.Button>
        <Toolbar.Button isDisabled>Disabled</Toolbar.Button>
        <Toolbar.Button>Two</Toolbar.Button>
      </Toolbar>,
    );
    const one = screen.getByRole("button", { name: "One" });
    const two = screen.getByRole("button", { name: "Two" });
    one.focus();
    await userKeyboard(user, "{ArrowRight}");
    expect(two).toHaveFocus();
    // Doesn't wrap past the last control
    await userKeyboard(user, "{ArrowRight}");
    expect(two).toHaveFocus();
    await userKeyboard(user, "{ArrowLeft}");
    expect(one).toHaveFocus();
  });

  it("leaves a text field only when the caret is at its edge", async () => {
    const { user } = render(
      <Toolbar aria-label="Search">
        <Toolbar.Item isExpanded>
          <TextField aria-label="Search" />
        </Toolbar.Item>
        <Toolbar.Button>Search</Toolbar.Button>
      </Toolbar>,
    );
    const input = screen.getByRole("textbox", { name: "Search" });
    const button = screen.getByRole("button", { name: "Search" });
    await userClick(user, input);
    await userKeyboard(user, "abc{ArrowLeft}");
    expect(input).toHaveFocus();
    await userKeyboard(user, "{ArrowRight}");
    expect(input).toHaveFocus();
    await userKeyboard(user, "{ArrowRight}");
    expect(button).toHaveFocus();
    await userKeyboard(user, "{ArrowLeft}");
    expect(input).toHaveFocus();
  });

  it("moves past a closed select instead of changing its value", async () => {
    const { user } = render(
      <Toolbar aria-label="Filters">
        <Select aria-label="Environment" defaultSelectedKey="production">
          <Select.Option key="production">Production</Select.Option>
          <Select.Option key="test">Test</Select.Option>
        </Select>
        <Toolbar.Button>Search</Toolbar.Button>
      </Toolbar>,
    );
    const trigger = screen.getByRole("button", { name: /Environment/ });
    trigger.focus();
    await userKeyboard(user, "{ArrowRight}");
    expect(screen.getByRole("button", { name: "Search" })).toHaveFocus();
    expect(trigger).toHaveTextContent("Production");
  });

  it("prefers the focused control over a focusable wrapper around it", async () => {
    const { user } = render(
      <Toolbar aria-label="Actions">
        <button type="button">
          Wrapper
          <span role="spinbutton" aria-valuenow={1} tabIndex={0}>
            Segment
          </span>
        </button>
        <Toolbar.Button>After</Toolbar.Button>
      </Toolbar>,
    );
    screen.getByRole("spinbutton").focus();
    await userKeyboard(user, "{ArrowRight}");
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it("labels groups and moves across them with the arrow keys", async () => {
    const { user } = render(
      <Toolbar aria-label="Shipments">
        <Toolbar.Group aria-label="Filters">
          <Toolbar.Button>One</Toolbar.Button>
        </Toolbar.Group>
        <Toolbar.Group aria-label="Actions">
          <Toolbar.Button>Two</Toolbar.Button>
        </Toolbar.Group>
      </Toolbar>,
    );
    expect(screen.getByRole("group", { name: "Filters" })).toBeInTheDocument();
    screen.getByRole("button", { name: "One" }).focus();
    await userKeyboard(user, "{ArrowRight}");
    expect(screen.getByRole("button", { name: "Two" })).toHaveFocus();
  });

  it("opens an overflow menu and runs its actions", async () => {
    const onAction = vi.fn();
    const { user } = render(
      <Toolbar aria-label="Actions">
        <Toolbar.Button>Upload</Toolbar.Button>
        <Toolbar.Menu onAction={onAction}>
          <Menu.Item key="print">Print labels</Menu.Item>
          <Menu.Item key="void">Void label</Menu.Item>
        </Toolbar.Menu>
      </Toolbar>,
    );
    await userClick(user, screen.getByRole("button", { name: "More actions" }));
    await userClick(user, screen.getByRole("menuitem", { name: "Void label" }));
    expect(onAction).toHaveBeenCalledWith("void");
  });

  it("carries an orientation forward to the breakpoints it doesn't name", () => {
    render(
      <Toolbar aria-label="Shipments">
        <Toolbar.Group
          aria-label="Card"
          orientation={{ xs: "vertical", lg: "horizontal" }}
        >
          <Toolbar.Button>One</Toolbar.Button>
          <Toolbar.Row aria-label="Row">
            <Toolbar.Button>Two</Toolbar.Button>
          </Toolbar.Row>
        </Toolbar.Group>
      </Toolbar>,
    );
    const card = screen.getByRole("group", { name: "Card" }).className;
    expect(card).toMatch(/verticalXs/);
    expect(card).toMatch(/verticalSm/);
    expect(card).toMatch(/verticalMd/);
    expect(card).not.toMatch(/verticalLg|verticalXl|verticalXxl/);
    // A row is part of its card, not a card of its own.
    const row = screen.getByRole("group", { name: "Row" }).className;
    expect(row).toMatch(/row/);
    expect(row).not.toMatch(/group|vertical/);
  });

  it("moves into and out of a row with the arrow keys", async () => {
    const { user } = render(
      <Toolbar aria-label="Shipments">
        <Toolbar.Group aria-label="Card">
          <Toolbar.Button>One</Toolbar.Button>
          <Toolbar.Row aria-label="Row">
            <Toolbar.Button>Two</Toolbar.Button>
            <Toolbar.Button>Three</Toolbar.Button>
          </Toolbar.Row>
        </Toolbar.Group>
      </Toolbar>,
    );
    screen.getByRole("button", { name: "One" }).focus();
    await userKeyboard(user, "{ArrowRight}");
    expect(screen.getByRole("button", { name: "Two" })).toHaveFocus();
    await userKeyboard(user, "{ArrowRight}");
    expect(screen.getByRole("button", { name: "Three" })).toHaveFocus();
    await userKeyboard(user, "{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("button", { name: "One" })).toHaveFocus();
  });

  it("carries a width forward from the first breakpoint it names", () => {
    render(
      <Toolbar aria-label="Filters">
        <Toolbar.Item width={{ sm: "50%", lg: "200px" }}>
          <Toolbar.Button>One</Toolbar.Button>
        </Toolbar.Item>
      </Toolbar>,
    );
    const item = screen.getByRole("button", { name: "One" }).parentElement!;
    expect(item.className).not.toMatch(/widthXs/);
    expect(item.className).toMatch(/widthSm/);
    expect(item.className).toMatch(/widthXxl/);
    expect(item.style.getPropertyValue("--ezui-c-toolbar-width-md")).toBe(
      "50%",
    );
    expect(item.style.getPropertyValue("--ezui-c-toolbar-width-xl")).toBe(
      "200px",
    );
  });

  it("marks a group that fills a line it has to itself", () => {
    render(
      <Toolbar aria-label="Orders">
        <Toolbar.Group aria-label="Filters" isExpandedWhenAlone>
          <Toolbar.Button>One</Toolbar.Button>
        </Toolbar.Group>
      </Toolbar>,
    );
    expect(screen.getByRole("group", { name: "Filters" }).className).toMatch(
      /groupExpandedWhenAlone/,
    );
  });

  it("moves across the cards in a group of groups", async () => {
    const { user } = render(
      <Toolbar aria-label="Orders">
        <Toolbar.Group aria-label="Filters">
          <Toolbar.Button>One</Toolbar.Button>
        </Toolbar.Group>
        <Toolbar.Group aria-label="View">
          <Toolbar.Group aria-label="View actions">
            <Toolbar.Button>Two</Toolbar.Button>
          </Toolbar.Group>
          <Toolbar.Slot>Showing 25 of 210</Toolbar.Slot>
        </Toolbar.Group>
      </Toolbar>,
    );
    screen.getByRole("button", { name: "One" }).focus();
    await userKeyboard(user, "{ArrowRight}");
    expect(screen.getByRole("button", { name: "Two" })).toHaveFocus();
  });

  it("stacks a row only where its orientation says so", () => {
    render(
      <Toolbar aria-label="Shipments">
        <Toolbar.Row aria-label="Plain">
          <Toolbar.Button>One</Toolbar.Button>
        </Toolbar.Row>
        <Toolbar.Row
          aria-label="Folding"
          orientation={{ xs: "vertical", md: "horizontal" }}
        >
          <Toolbar.Button>Two</Toolbar.Button>
        </Toolbar.Row>
      </Toolbar>,
    );
    // A row without `orientation` has no automatic layout.
    expect(screen.getByRole("group", { name: "Plain" }).className).not.toMatch(
      /orientationAuto|vertical/,
    );
    const folding = screen.getByRole("group", { name: "Folding" }).className;
    expect(folding).toMatch(/verticalXs/);
    expect(folding).toMatch(/verticalSm/);
    expect(folding).not.toMatch(/verticalMd/);
  });

  it("keeps a toolbar with only rows as one card", () => {
    render(
      <Toolbar aria-label="Search">
        <Toolbar.Row aria-label="Row">
          <Toolbar.Button>One</Toolbar.Button>
        </Toolbar.Row>
      </Toolbar>,
    );
    expect(screen.getByRole("group", { name: "Row" }).className).not.toMatch(
      /group/,
    );
  });

  it("passes over a slot's content with the arrow keys", async () => {
    const { user } = render(
      <Toolbar aria-label="Orders">
        <Toolbar.Group aria-label="Filters">
          <Toolbar.Button>One</Toolbar.Button>
        </Toolbar.Group>
        <Toolbar.Slot align="end">Showing 25 of 210</Toolbar.Slot>
        <Toolbar.Group aria-label="View">
          <Toolbar.Button>Two</Toolbar.Button>
        </Toolbar.Group>
      </Toolbar>,
    );
    expect(screen.getByText("Showing 25 of 210").className).toMatch(/slotEnd/);
    screen.getByRole("button", { name: "One" }).focus();
    await userKeyboard(user, "{ArrowRight}");
    expect(screen.getByRole("button", { name: "Two" })).toHaveFocus();
  });

  it("leaves the arrow keys to a radio group in a slot", async () => {
    const { user } = render(
      <Toolbar aria-label="View">
        <Toolbar.Button>Before</Toolbar.Button>
        <Toolbar.Slot>
          <RadioGroup aria-label="Density" defaultValue="comfortable">
            <RadioGroup.Item value="comfortable">Comfortable</RadioGroup.Item>
            <RadioGroup.Item value="compact">Compact</RadioGroup.Item>
          </RadioGroup>
        </Toolbar.Slot>
        <Toolbar.Button>After</Toolbar.Button>
      </Toolbar>,
    );
    screen.getByRole("radio", { name: "Comfortable" }).focus();
    await userKeyboard(user, "{ArrowRight}");
    const compact = screen.getByRole("radio", { name: "Compact" });
    expect(compact).toHaveFocus();
    expect(compact).toBeChecked();
  });

  it("forwards refs to the toolbar and its parts", () => {
    const refs = {
      toolbar: React.createRef<HTMLDivElement>(),
      group: React.createRef<HTMLDivElement>(),
      row: React.createRef<HTMLDivElement>(),
      item: React.createRef<HTMLDivElement>(),
      slot: React.createRef<HTMLDivElement>(),
      button: React.createRef<HTMLButtonElement>(),
    };
    render(
      <Toolbar ref={refs.toolbar} aria-label="Orders">
        <Toolbar.Group ref={refs.group} aria-label="Filters">
          <Toolbar.Row ref={refs.row} aria-label="Row">
            <Toolbar.Item ref={refs.item}>
              <TextField aria-label="Search" />
            </Toolbar.Item>
            <Toolbar.Button ref={refs.button}>Search</Toolbar.Button>
          </Toolbar.Row>
          <Toolbar.Slot ref={refs.slot}>Showing 25 of 210</Toolbar.Slot>
        </Toolbar.Group>
      </Toolbar>,
    );
    expect(refs.toolbar.current).toBe(screen.getByRole("toolbar"));
    expect(refs.group.current).toBe(
      screen.getByRole("group", { name: "Filters" }),
    );
    expect(refs.row.current).toBe(screen.getByRole("group", { name: "Row" }));
    expect(refs.item.current).toContainElement(screen.getByRole("textbox"));
    expect(refs.slot.current).toHaveTextContent("Showing 25 of 210");
    expect(refs.button.current).toBe(
      screen.getByRole("button", { name: "Search" }),
    );
  });

  it("throws when a subcomponent is rendered outside a toolbar", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Toolbar.Button>Orphan</Toolbar.Button>)).toThrow();
    vi.mocked(console.error).mockRestore();
  });
});
