import EditIcon from "@easypost/easy-ui-icons/Edit";
import { act, screen } from "@testing-library/react";
import { UserEvent } from "@testing-library/user-event";
import React, { ComponentProps, forwardRef } from "react";
import { vi } from "vitest";
import { Button } from "../Button";
import { DropdownButton } from "../DropdownButton";
import { IconButton } from "../IconButton";
import { UnstyledButton } from "../UnstyledButton";
import {
  mockGetComputedStyle,
  render,
  userClick,
  userKeyboard,
  userTab,
} from "../utilities/test";
import { Menu } from "./Menu";

describe("<Menu />", () => {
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
    const { user } = render(getMenu());
    await clickMenuTrigger(user, screen.getByRole("button"));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("should show on trigger keydown", async () => {
    const { user } = render(getMenu());
    await tabToAndEnterKeyMenuTrigger(user);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("should show with defaultOpen", async () => {
    render(getMenu({ menuProps: { defaultOpen: true } }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("should support being controlled", async () => {
    const handleOpenChange = vi.fn();
    const { user, rerender } = render(
      getMenu({
        menuProps: { isOpen: false, onOpenChange: handleOpenChange },
      }),
    );
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await clickMenuTrigger(user, screen.getByRole("button"));
    expect(handleOpenChange).toHaveBeenCalledTimes(1);

    rerender(
      getMenu({
        menuProps: { isOpen: true, onOpenChange: handleOpenChange },
      }),
    );
    expect(screen.queryByRole("menu")).toBeInTheDocument();
  });

  it("should be able to be disabled", async () => {
    const { user } = render(getMenu({ menuProps: { isDisabled: true } }));
    await clickMenuTrigger(user, screen.getByRole("button"));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("supports onAction", async () => {
    const handleAction = vi.fn();
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { onAction: handleAction },
        items: [<Menu.Item key="click">Click me</Menu.Item>],
      }),
    );
    await clickMenuItem(user, screen.getAllByRole("menuitem")[0]);
    expect(handleAction).toBeCalledWith("click");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("supports onClose", async () => {
    const handleClose = vi.fn();
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { onClose: handleClose },
      }),
    );
    await clickMenuItem(user, screen.getAllByRole("menuitem")[0]);
    expect(handleClose).toBeCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("supports an icon at the start of an item", async () => {
    const { user } = render(
      getMenu({
        items: [
          <Menu.Item key="edit" iconAtStart={EditIcon}>
            Edit
          </Menu.Item>,
          <Menu.Item key="link" href="/somewhere" iconAtStart={EditIcon}>
            Link
          </Menu.Item>,
        ],
      }),
    );
    await clickMenuTrigger(user, screen.getByRole("button"));
    const [item, link] = screen.getAllByRole("menuitem");
    expect(item).toHaveAccessibleName("Edit");
    expect(item.querySelector("svg")).toBeInTheDocument();
    expect(link).toHaveAccessibleName("Link");
    expect(link.querySelector("svg")).toBeInTheDocument();
    expect(link).not.toHaveAttribute("iconAtStart");
  });

  it("supports a danger variant", async () => {
    const { user } = render(
      getMenu({
        items: [
          <Menu.Item key="edit">Edit</Menu.Item>,
          <Menu.Item key="delete" variant="danger">
            Delete
          </Menu.Item>,
          <Menu.Item key="remove" href="/remove" variant="danger">
            Remove
          </Menu.Item>,
        ],
      }),
    );
    await clickMenuTrigger(user, screen.getByRole("button"));
    const [edit, del, remove] = screen.getAllByRole("menuitem");
    expect(edit).toHaveAttribute("data-variant", "default");
    expect(del).toHaveAttribute("data-variant", "danger");
    expect(remove).toHaveAttribute("data-variant", "danger");
    expect(remove).not.toHaveAttribute("variant");
  });

  it("supports disabledKeys", async () => {
    const handleAction = vi.fn();
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { onAction: handleAction, disabledKeys: ["click"] },
        items: [<Menu.Item key="click">Click me</Menu.Item>],
      }),
    );
    await clickMenuItem(user, screen.getAllByRole("menuitem")[0]);
    expect(handleAction).not.toBeCalled();
    expect(screen.queryByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem")).toHaveAttribute("aria-disabled");
  });

  it("supports Menu.Item isDisabled", async () => {
    const handleAction = vi.fn();
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { onAction: handleAction },
        items: [
          <Menu.Item key="click" isDisabled>
            Click me
          </Menu.Item>,
        ],
      }),
    );
    await clickMenuItem(user, screen.getAllByRole("menuitem")[0]);
    expect(handleAction).not.toBeCalled();
    expect(screen.getByRole("menuitem")).toHaveAttribute("aria-disabled");
  });

  it("supports Menu.Item textValue", async () => {
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Item key="a" textValue="Apple">
            <span>Apple</span>
          </Menu.Item>,
          <Menu.Item key="b" textValue="Banana">
            <span>Banana</span>
          </Menu.Item>,
        ],
      }),
    );
    await userKeyboard(user, "b");
    expect(screen.getAllByRole("menuitem")[1]).toHaveFocus();
  });

  it("keeps Menu.Item isDisabled and textValue off link items", async () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Item key="i-1" href="https://easypost.com" textValue="One">
            1
          </Menu.Item>,
        ],
      }),
    );
    expect(screen.getByRole("menuitem")).not.toHaveAttribute("textValue");
    expect(screen.getByRole("menuitem")).not.toHaveAttribute("isDisabled");
  });

  it("supports maxItemsUntilScroll", async () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { maxItemsUntilScroll: 2 },
      }),
    );
    expect(screen.getByRole("menu")).toHaveAttribute(
      "data-max-items-until-scroll",
      "2",
    );
  });

  it("supports width", async () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { width: "fit-content" },
      }),
    );
    expect(screen.getByRole("menu")).toHaveAttribute(
      "data-width",
      "fit-content",
    );
  });

  it("supports Menu.Section", async () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Section key="s-1" aria-label="Section 1">
            <Menu.Item key="i-1">1</Menu.Item>
          </Menu.Section>,
          <Menu.Section key="s-2" aria-label="Section 2">
            <Menu.Item key="i-1">1</Menu.Item>
          </Menu.Section>,
        ],
      }),
    );
    expect(screen.getAllByRole("group")).toHaveLength(2);
    expect(screen.getAllByRole("group")[0]).toHaveAttribute(
      "aria-label",
      "Section 1",
    );
  });

  it("separates sections when the last section has one item", async () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Section key="s-1" aria-label="Section 1">
            <Menu.Item key="i-1">1</Menu.Item>
            <Menu.Item key="i-2">2</Menu.Item>
          </Menu.Section>,
          <Menu.Section key="s-2" aria-label="Section 2">
            <Menu.Item key="i-3">3</Menu.Item>
          </Menu.Section>,
        ],
      }),
    );
    expect(screen.getAllByRole("separator")).toHaveLength(1);
  });

  it("separates each pair of adjacent sections", async () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Section key="s-1" aria-label="Section 1">
            <Menu.Item key="i-1">1</Menu.Item>
          </Menu.Section>,
          <Menu.Section key="s-2" aria-label="Section 2">
            <Menu.Item key="i-2">2</Menu.Item>
            <Menu.Item key="i-3">3</Menu.Item>
          </Menu.Section>,
          <Menu.Section key="s-3" aria-label="Section 3">
            <Menu.Item key="i-4">4</Menu.Item>
          </Menu.Section>,
        ],
      }),
    );
    expect(screen.getAllByRole("separator")).toHaveLength(2);
  });

  it("supports Menu.Section title", async () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Section key="s-1" title="Title option">
            <Menu.Item key="i-1">1</Menu.Item>
          </Menu.Section>,
        ],
      }),
    );
    expect(screen.getByText("Title option")).toBeInTheDocument();
  });

  it("supports Menu.Item href", async () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Item key="i-1" href="https://easypost.com" target="_blank">
            1
          </Menu.Item>,
        ],
      }),
    );
    expect(screen.getByRole("menuitem").tagName).toBe("A");
    expect(screen.getByRole("menuitem")).toHaveAttribute("href");
    expect(screen.getByRole("menuitem")).toHaveAttribute("target");
  });

  it("supports Menu.Item hrefComponent", async () => {
    type LinkProps = ComponentProps<"a"> & { replace?: boolean };
    const Link = forwardRef<null, LinkProps>(({ replace, ...props }, ref) => (
      <a ref={ref} data-replace={replace} {...props} />
    ));
    Link.displayName = "Link";
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Item<LinkProps>
            key="i-1"
            href="https://easypost.com"
            hrefComponent={Link}
            replace
          >
            1
          </Menu.Item>,
        ],
      }),
    );
    expect(screen.getByRole("menuitem").tagName).toBe("A");
    expect(screen.getByRole("menuitem")).toHaveAttribute("href");
    expect(screen.getByRole("menuitem")).toHaveAttribute(
      "data-replace",
      "true",
    );
  });

  it("supports Menu.Item closeOnSelect", async () => {
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        items: [
          <Menu.Item key="i-1" closeOnSelect={false}>
            1
          </Menu.Item>,
        ],
      }),
    );
    await clickMenuItem(user, screen.getByRole("menuitem"));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("leaves items as plain actions without a selection mode", () => {
    render(getMenu({ menuProps: { defaultOpen: true } }));
    const items = screen.getAllByRole("menuitem");
    items.forEach((item) => {
      expect(item).not.toHaveAttribute("aria-checked");
      expect(item.querySelector("svg")).toBeNull();
    });
  });

  it("marks the chosen item with a check in single selection", async () => {
    const handleSelectionChange = vi.fn();
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: {
          selectionMode: "single",
          defaultSelectedKeys: ["2"],
          onSelectionChange: handleSelectionChange,
        },
      }),
    );
    const radios = screen.getAllByRole("menuitemradio");
    expect(radios[0]).toHaveAttribute("aria-checked", "false");
    expect(radios[0].querySelector("svg")).toBeNull();
    expect(radios[1]).toHaveAttribute("aria-checked", "true");
    expect(radios[1].querySelector("svg")).toBeInTheDocument();
    await clickMenuItem(user, radios[0]);
    expect(handleSelectionChange).toHaveBeenCalledWith(new Set(["1"]));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("keeps the check's space on every item in single selection", () => {
    render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { selectionMode: "single", defaultSelectedKeys: [] },
      }),
    );
    screen.getAllByRole("menuitemradio").forEach((item) => {
      expect(item.querySelector("[class*='itemCheck']")).toBeInTheDocument();
      expect(item.querySelector("svg")).toBeNull();
    });
  });

  it("clears the choice when the chosen item is chosen again", async () => {
    const handleSelectionChange = vi.fn();
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: {
          selectionMode: "single",
          defaultSelectedKeys: ["2"],
          onSelectionChange: handleSelectionChange,
        },
      }),
    );
    await clickMenuItem(user, screen.getAllByRole("menuitemradio")[1]);
    expect(handleSelectionChange).toHaveBeenCalledWith(new Set());
  });

  it("follows a controlled choice in single selection", async () => {
    const { rerender } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { selectionMode: "single", selectedKeys: ["1"] },
      }),
    );
    expect(screen.getAllByRole("menuitemradio")[0]).toHaveAttribute(
      "aria-checked",
      "true",
    );
    rerender(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: { selectionMode: "single", selectedKeys: ["3"] },
      }),
    );
    const radios = screen.getAllByRole("menuitemradio");
    expect(radios[0]).toHaveAttribute("aria-checked", "false");
    expect(radios[0].querySelector("svg")).toBeNull();
    expect(radios[2]).toHaveAttribute("aria-checked", "true");
    expect(radios[2].querySelector("svg")).toBeInTheDocument();
  });

  it("supports multiple selection", async () => {
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: {
          selectionMode: "multiple",
        },
      }),
    );
    const checkboxes = screen.getAllByRole("menuitemcheckbox");
    checkboxes.forEach((checkbox) => expect(checkbox).not.toBeChecked());
    await clickMenuItem(user, checkboxes[0]);
    await clickMenuItem(user, checkboxes[1]);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();
  });

  it("displays select all checkbox as indeterminate when few options are selected", async () => {
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: {
          selectionMode: "multiple",
        },
        items: [
          <Menu.Item key="all">Select All</Menu.Item>,
          <Menu.Item key="1">1</Menu.Item>,
          <Menu.Item key="2">2</Menu.Item>,
          <Menu.Item key="3">3</Menu.Item>,
        ],
      }),
    );
    const checkboxes = screen.getAllByRole("menuitemcheckbox");
    checkboxes.forEach((checkbox) => expect(checkbox).not.toBeChecked());
    await clickMenuItem(user, checkboxes[1]);
    await clickMenuItem(user, checkboxes[2]);
    expect(
      (
        screen.getByRole("checkbox", {
          name: /select all/i,
        }) as HTMLInputElement
      ).indeterminate,
    ).toBeTruthy();
  });

  it.each([
    [
      "isDisabled",
      {},
      <Menu.Item key="3" isDisabled>
        3
      </Menu.Item>,
    ],
    ["disabledKeys", { disabledKeys: ["3"] }, <Menu.Item key="3">3</Menu.Item>],
  ])(
    "displays select all checkbox as selected when every enabled option is selected (%s)",
    async (_, menuOverlayProps, disabledItem) => {
      const { user } = render(
        getMenu({
          menuProps: { defaultOpen: true },
          menuOverlayProps: { selectionMode: "multiple", ...menuOverlayProps },
          items: [
            <Menu.Item key="all">Select All</Menu.Item>,
            <Menu.Item key="1">1</Menu.Item>,
            <Menu.Item key="2">2</Menu.Item>,
            disabledItem,
          ],
        }),
      );
      const checkboxes = screen.getAllByRole("menuitemcheckbox");
      await clickMenuItem(user, checkboxes[1]);
      await clickMenuItem(user, checkboxes[2]);
      const $selectAll = screen.getByRole("checkbox", {
        name: /select all/i,
      }) as HTMLInputElement;
      expect($selectAll.indeterminate).toBeFalsy();
      expect($selectAll).toBeChecked();
    },
  );

  it("should select all options when select all checkbox is selected", async () => {
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: {
          selectionMode: "multiple",
        },
        items: [
          <Menu.Item key="all">Select All</Menu.Item>,
          <Menu.Item key="1">1</Menu.Item>,
          <Menu.Item key="2">2</Menu.Item>,
          <Menu.Item key="3">3</Menu.Item>,
        ],
      }),
    );
    const checkboxes = screen.getAllByRole("menuitemcheckbox");
    checkboxes.forEach((checkbox) => expect(checkbox).not.toBeChecked());
    await clickMenuItem(user, checkboxes[0]);
    checkboxes.forEach((checkbox) => expect(checkbox).toBeChecked());
  });

  // TODO: userKeyboard is not registering onSelectionChange in React Aria
  //       figure out how to get working with react aria
  it.skip("should select all options when cmd + a keyboard shortcut is used", async () => {
    const { user } = render(
      getMenu({
        menuProps: { defaultOpen: true },
        menuOverlayProps: {
          selectionMode: "multiple",
        },
        items: [
          <Menu.Item key="all">Select All</Menu.Item>,
          <Menu.Item key="1">1</Menu.Item>,
          <Menu.Item key="2">2</Menu.Item>,
          <Menu.Item key="3">3</Menu.Item>,
        ],
      }),
    );
    await userKeyboard(user, "{Meta>}{a}{/Meta}");
    const checkboxes = screen.getAllByRole("menuitemcheckbox");
    checkboxes.forEach((checkbox) => expect(checkbox).toBeChecked());
  });

  it("should be at least 160px wide when it sizes itself", async () => {
    const { user } = render(getMenu());
    await clickMenuTrigger(user, screen.getByRole("button"));
    expect(getMenuSurface()).toHaveStyle({
      "--ezui-c-menu-min-width": "max(0px, 10rem)",
    });
  });

  it("should leave a set width without a floor", async () => {
    const { user } = render(getMenu({ menuOverlayProps: { width: 100 } }));
    await clickMenuTrigger(user, screen.getByRole("button"));
    expect(
      getMenuSurface().style.getPropertyValue("--ezui-c-menu-min-width"),
    ).toBe("");
  });

  describe("sizing", () => {
    // 36px rows for the default density, 28px for compact
    const DEFAULT_ITEM_HEIGHT = "2.25rem";
    const COMPACT_ITEM_HEIGHT = "1.75rem";

    function getItemHeight() {
      return getMenuSurface().style.getPropertyValue(
        "--ezui-c-menu-item-height",
      );
    }

    it("should have default rows by default", async () => {
      const { user } = render(getMenu());
      await clickMenuTrigger(user, getTrigger());
      expect(getItemHeight()).toBe(DEFAULT_ITEM_HEIGHT);
    });

    it.each([
      ["sm", COMPACT_ITEM_HEIGHT],
      ["md", DEFAULT_ITEM_HEIGHT],
      ["lg", DEFAULT_ITEM_HEIGHT],
    ] as const)(
      "should read the trigger's size '%s'",
      async (size, itemHeight) => {
        const { user } = render(getMenu({ triggerProps: { size } }));
        await clickMenuTrigger(user, getTrigger());
        expect(getItemHeight()).toBe(itemHeight);
      },
    );

    it("should treat an extra small icon button trigger as small", async () => {
      const { user } = render(
        <Menu>
          <Menu.Trigger>
            <IconButton
              size="xs"
              icon={EditIcon}
              accessibilityLabel="Click me"
            />
          </Menu.Trigger>
          <Menu.Overlay>
            <Menu.Item key="1">1</Menu.Item>
          </Menu.Overlay>
        </Menu>,
      );
      await clickMenuTrigger(user, getTrigger());
      expect(getItemHeight()).toBe(COMPACT_ITEM_HEIGHT);
    });

    it("should prefer an explicit size over the trigger's", async () => {
      const { user } = render(
        getMenu({ menuProps: { size: "sm" }, triggerProps: { size: "lg" } }),
      );
      await clickMenuTrigger(user, getTrigger());
      expect(getItemHeight()).toBe(COMPACT_ITEM_HEIGHT);
    });

    it("should prefer an explicit size over a small trigger", async () => {
      const { user } = render(
        getMenu({ menuProps: { size: "md" }, triggerProps: { size: "sm" } }),
      );
      await clickMenuTrigger(user, getTrigger());
      expect(getItemHeight()).toBe(DEFAULT_ITEM_HEIGHT);
    });

    it("should keep default rows for multiple selection from a small trigger", async () => {
      const { user } = render(
        getMenu({
          triggerProps: { size: "sm" },
          menuOverlayProps: { selectionMode: "multiple" },
        }),
      );
      await clickMenuTrigger(user, getTrigger());
      expect(getItemHeight()).toBe(DEFAULT_ITEM_HEIGHT);
    });

    it("should fall back to default rows for a trigger without a size", async () => {
      const { user } = render(
        <Menu>
          <Menu.Trigger>
            <UnstyledButton>Click me</UnstyledButton>
          </Menu.Trigger>
          <Menu.Overlay>
            <Menu.Item key="1">1</Menu.Item>
          </Menu.Overlay>
        </Menu>,
      );
      await clickMenuTrigger(user, getTrigger());
      expect(getItemHeight()).toBe(DEFAULT_ITEM_HEIGHT);
    });

    it("should ignore the size of a trigger that isn't an Easy UI button", async () => {
      // A custom trigger's `size` may not be a control size, like an avatar's
      const CustomTrigger = forwardRef<
        HTMLButtonElement,
        ComponentProps<typeof UnstyledButton> & { size: string }
      >(({ size: _size, ...props }, ref) => (
        <UnstyledButton {...props} ref={ref} />
      ));
      CustomTrigger.displayName = "CustomTrigger";
      const { user } = render(
        <Menu>
          <Menu.Trigger>
            <CustomTrigger size="sm">Click me</CustomTrigger>
          </Menu.Trigger>
          <Menu.Overlay>
            <Menu.Item key="1">1</Menu.Item>
          </Menu.Overlay>
        </Menu>,
      );
      await clickMenuTrigger(user, getTrigger());
      expect(getItemHeight()).toBe(DEFAULT_ITEM_HEIGHT);
    });

    it("should read the size of a Button trigger", async () => {
      const { user } = render(
        <Menu>
          <Menu.Trigger>
            <Button size="sm">Click me</Button>
          </Menu.Trigger>
          <Menu.Overlay>
            <Menu.Item key="1">1</Menu.Item>
          </Menu.Overlay>
        </Menu>,
      );
      await clickMenuTrigger(user, getTrigger());
      expect(getItemHeight()).toBe(COMPACT_ITEM_HEIGHT);
    });
  });

  describe("closing animation", () => {
    let exitAnimation: ReturnType<typeof stubExitAnimation>;

    beforeEach(() => {
      exitAnimation = stubExitAnimation();
    });

    afterEach(() => {
      exitAnimation.restore();
    });

    it("should stay mounted while closing, then unmount", async () => {
      const { user } = render(getMenu());
      await clickMenuTrigger(user, getTrigger());
      await userKeyboard(user, "{Escape}");

      // Closed, but still on screen while it fades out, and without the
      // underlay, so the page takes clicks right away.
      expect(getTrigger()).toHaveAttribute("aria-expanded", "false");
      expect(getMenuSurface()).toHaveAttribute("data-exiting", "true");
      expect(document.querySelector('[class*="underlay"]')).toBeNull();

      await act(async () => exitAnimation.finish());
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });

    it("should take focus when reopened while closing", async () => {
      const { user } = render(getMenu());
      await clickMenuTrigger(user, getTrigger());
      await userKeyboard(user, "{Escape}");
      expect(getMenuSurface()).toHaveAttribute("data-exiting", "true");

      await clickMenuTrigger(user, getTrigger());
      const menus = screen.getAllByRole("menu");
      expect(menus).toHaveLength(1);
      expect(getMenuSurface()).not.toHaveAttribute("data-exiting");
      expect(menus[0]).toContainElement(document.activeElement as HTMLElement);
    });
  });
});

function getTrigger() {
  return screen.getByRole("button", { name: "Click me" });
}

// The positioned surface around the menu, which carries its transition
// attributes and sizing.
function getMenuSurface() {
  return screen.getByRole("menu").parentElement as HTMLElement;
}

// JSDOM has no animations, so React Aria's exit hook unmounts a surface right
// away. This stands in a running animation on a closing surface, with a
// `finished` promise the test settles.
function stubExitAnimation() {
  let finish = () => {};
  const finished = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const prototype = HTMLElement.prototype as Partial<HTMLElement>;
  const original = prototype.getAnimations;
  prototype.getAnimations = function (this: HTMLElement) {
    return this.hasAttribute("data-exiting")
      ? ([{ playState: "running", finished }] as unknown as Animation[])
      : [];
  };
  return {
    finish: () => finish(),
    restore: () => {
      if (original) {
        prototype.getAnimations = original;
      } else {
        delete prototype.getAnimations;
      }
    },
  };
}

function getMenu({
  menuProps = {},
  menuOverlayProps = {},
  triggerProps = {},
  items = [
    <Menu.Item key="1">1</Menu.Item>,
    <Menu.Item key="2">2</Menu.Item>,
    <Menu.Item key="3">3</Menu.Item>,
  ],
}: {
  menuProps?: Partial<ComponentProps<typeof Menu>>;
  menuOverlayProps?: Partial<ComponentProps<typeof Menu.Overlay>>;
  triggerProps?: Partial<ComponentProps<typeof DropdownButton>>;
  items?: React.JSX.Element[];
} = {}) {
  return (
    <Menu {...menuProps}>
      <Menu.Trigger>
        <DropdownButton {...triggerProps}>Click me</DropdownButton>
      </Menu.Trigger>
      <Menu.Overlay {...menuOverlayProps}>{...items}</Menu.Overlay>
    </Menu>
  );
}

async function clickMenuTrigger(user: UserEvent, el: HTMLElement) {
  await userClick(user, el);
}

async function tabToAndEnterKeyMenuTrigger(user: UserEvent) {
  await userTab(user);
  await userKeyboard(user, "{enter}");
}

async function clickMenuItem(user: UserEvent, el: HTMLElement) {
  await userClick(user, el);
}
