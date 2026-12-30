import { act, screen } from "@testing-library/react";
import React, { useState } from "react";
import { vi } from "vitest";
import { Button } from "../Button";
import {
  mockGetComputedStyle,
  mockIntersectionObserver,
  render,
  userClick,
  userKeyboard,
} from "../utilities/test";
import {
  Drawer,
  DrawerContainer,
  DrawerProps,
  useDrawerTrigger,
} from "./Drawer";
import { DrawerTriggerProps } from "./DrawerTrigger";
import styles from "./Drawer.module.scss";
import { VerticalStack } from "../VerticalStack";
import { HorizontalStack } from "../HorizontalStack";

describe("<Drawer />", () => {
  let restoreGetComputedStyle: () => void;
  let restoreIntersectionObserver: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    restoreGetComputedStyle = mockGetComputedStyle();
    restoreIntersectionObserver = mockIntersectionObserver();
  });

  afterEach(() => {
    restoreIntersectionObserver();
    restoreGetComputedStyle();
    vi.useRealTimers();
  });

  it("should render a Drawer", async () => {
    const [{ user }] = renderDrawer();

    const openButton = screen.getByRole("button", { name: "Open drawer" });
    await userClick(user, openButton);

    expect(screen.getByText("Drawer content")).toBeInTheDocument();
    expect(screen.getByText("Drawer title")).toBeInTheDocument();
  });

  it("should be dismissable by close button", async () => {
    const [{ user }] = await renderAndOpenDrawer();
    const closeButton = screen.getByRole("button", { name: "Close drawer" });
    await userClick(user, closeButton);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should be dismissable by esc key", async () => {
    const [{ user }] = await renderAndOpenDrawer();
    await userKeyboard(user, "{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should support being nondismissable", async () => {
    const [{ user }] = await renderAndOpenDrawer({ isDismissable: false });
    expect(
      screen.queryByRole("button", { name: "Close drawer" }),
    ).not.toBeInTheDocument();
    await userKeyboard(user, "{Escape}");
    expect(screen.queryByRole("dialog")).toBeInTheDocument();
  });

  it("should support default open", () => {
    renderDrawer({ defaultOpen: true });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("should support being controlled", () => {
    renderDrawer({ isOpen: true });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  describe("exit animation", () => {
    // JSDOM has no Web Animations API, so the drawer normally unmounts as soon
    // as it closes. Fake `getAnimations` to stand in for the CSS exit
    // animations a browser would report.
    const originalGetAnimations = Element.prototype.getAnimations;

    afterEach(() => {
      if (originalGetAnimations) {
        Element.prototype.getAnimations = originalGetAnimations;
      } else {
        delete (Element.prototype as Partial<Element>).getAnimations;
      }
    });

    function mockExitAnimations() {
      let finishExit = () => {};
      const finished = new Promise<void>((resolve) => {
        finishExit = resolve;
      });
      Element.prototype.getAnimations = function (
        this: Element,
        options?: GetAnimationsOptions,
      ) {
        // only the subtree query sees the underlay's `::before` and its box
        if (!options?.subtree || !this.hasAttribute("data-exiting")) {
          return [];
        }
        return [this, this.firstElementChild].map(
          (target) =>
            ({
              effect: { target },
              playState: "running",
              finished,
            }) as unknown as Animation,
        );
      };
      return finishExit;
    }

    it("should stay mounted until its exit animation finishes", async () => {
      const [{ user }] = await renderAndOpenDrawer();
      const finishExit = mockExitAnimations();

      await userKeyboard(user, "{Escape}");

      const underlay = document.querySelector(`.${styles.underlayBg}`);
      expect(underlay).toHaveAttribute("data-exiting");
      expect(underlay?.firstElementChild).toHaveAttribute("inert");
      expect(screen.getByText("Drawer content")).toBeInTheDocument();

      await act(async () => {
        finishExit();
      });

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should still unmount when one layer's exit animation is canceled", async () => {
      const [{ user }] = await renderAndOpenDrawer();
      let finishBackdrop = () => {};
      const backdropFinished = new Promise<void>((resolve) => {
        finishBackdrop = resolve;
      });
      // the panel's animation is canceled, which rejects its `finished`
      const panelCanceled = Promise.reject(new DOMException("", "AbortError"));
      panelCanceled.catch(() => {});
      Element.prototype.getAnimations = function (
        this: Element,
        options?: GetAnimationsOptions,
      ) {
        if (!options?.subtree || !this.hasAttribute("data-exiting")) {
          return [];
        }
        return [
          [this, backdropFinished],
          [this.firstElementChild, panelCanceled],
        ].map(
          ([target, finished]) =>
            ({
              effect: { target },
              playState: "running",
              finished,
            }) as unknown as Animation,
        );
      };

      await userKeyboard(user, "{Escape}");
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      await act(async () => {
        finishBackdrop();
      });

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should keep the page scroll-locked until its exit animation finishes", async () => {
      const [{ user }] = await renderAndOpenDrawer();
      expect(document.documentElement.style.overflow).toBe("hidden");
      const finishExit = mockExitAnimations();

      await userKeyboard(user, "{Escape}");

      expect(document.querySelector("[data-exiting]")).not.toBeNull();
      expect(document.documentElement.style.overflow).toBe("hidden");

      await act(async () => {
        finishExit();
      });

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(document.documentElement.style.overflow).toBe("");
    });

    it("should cancel the exit when reopened mid-animation", async () => {
      const [{ user }] = await renderAndOpenDrawer();
      mockExitAnimations();

      await userKeyboard(user, "{Escape}");
      expect(document.querySelector("[data-exiting]")).not.toBeNull();

      // the exiting underlay lets clicks through to the trigger
      await userClick(
        user,
        screen.getByRole("button", { name: "Open drawer" }),
      );

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(document.querySelector("[data-exiting]")).toBeNull();
      expect(document.querySelector("[inert]")).toBeNull();
    });

    it("should give a drawer reopened mid-exit fresh content and focus", async () => {
      const { user } = render(
        <Drawer.Trigger>
          <Button>Open drawer</Button>
          <Drawer>
            <Drawer.Body>
              <ClickCounter />
            </Drawer.Body>
          </Drawer>
        </Drawer.Trigger>,
      );
      await userClick(
        user,
        screen.getByRole("button", { name: "Open drawer" }),
      );
      await userClick(user, screen.getByRole("button", { name: "Clicked 0" }));
      expect(
        screen.getByRole("button", { name: "Clicked 1" }),
      ).toBeInTheDocument();
      mockExitAnimations();

      await userKeyboard(user, "{Escape}");
      expect(document.querySelector("[data-exiting]")).not.toBeNull();
      await userClick(
        user,
        screen.getByRole("button", { name: "Open drawer" }),
      );

      expect(document.querySelector("[data-exiting]")).toBeNull();
      expect(
        screen.getByRole("button", { name: "Clicked 0" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(
        true,
      );
    });

    it("should let a drawer reopened mid-exit autofocus its content", async () => {
      const { user } = render(
        <Drawer.Trigger>
          <Button>Open drawer</Button>
          <Drawer>
            <Drawer.Body>
              <input aria-label="Name" autoFocus />
            </Drawer.Body>
          </Drawer>
        </Drawer.Trigger>,
      );
      await userClick(
        user,
        screen.getByRole("button", { name: "Open drawer" }),
      );
      mockExitAnimations();

      await userKeyboard(user, "{Escape}");
      expect(document.querySelector("[inert]")).not.toBeNull();
      // Stand in for a browser, which ignores focus() inside an inert subtree.
      const focus = HTMLElement.prototype.focus;
      HTMLElement.prototype.focus = function (this: HTMLElement, ...args) {
        if (this.closest("[inert]")) {
          return;
        }
        focus.apply(this, args);
      };
      try {
        await userClick(
          user,
          screen.getByRole("button", { name: "Open drawer" }),
        );
      } finally {
        HTMLElement.prototype.focus = focus;
      }

      expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
    });

    it("should give a DrawerContainer's next drawer fresh content mid-exit", () => {
      const { rerender } = render(
        <DrawerContainer>
          <SeededDrawer name="Row A" />
        </DrawerContainer>,
      );
      expect(screen.getByRole("textbox")).toHaveValue("Row A");
      mockExitAnimations();

      rerender(<DrawerContainer>{null}</DrawerContainer>);
      expect(document.querySelector("[data-exiting]")).not.toBeNull();
      rerender(
        <DrawerContainer>
          <SeededDrawer name="Row B" />
        </DrawerContainer>,
      );

      expect(document.querySelector("[data-exiting]")).toBeNull();
      expect(screen.getByRole("textbox")).toHaveValue("Row B");
    });
  });

  it("should support rendering in a container", async () => {
    function CustomDrawer() {
      const modalTrigger = useDrawerTrigger();
      return (
        <Drawer>
          <Drawer.Body>
            <div>Content</div>
            <Button
              onPress={() => {
                modalTrigger.close();
              }}
            >
              Close drawer
            </Button>
          </Drawer.Body>
        </Drawer>
      );
    }

    const handleDismiss = vi.fn();
    const { user, rerender } = render(
      <DrawerContainer onDismiss={handleDismiss}>
        {true ? <CustomDrawer /> : null}
      </DrawerContainer>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await userClick(user, screen.getByRole("button", { name: "Close drawer" }));
    expect(handleDismiss).toBeCalled();

    rerender(
      <DrawerContainer onDismiss={handleDismiss}>
        {false ? <CustomDrawer /> : null}
      </DrawerContainer>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

function renderDrawer({
  defaultOpen,
  isOpen,
  isDismissable,
}: Partial<DrawerProps> & Partial<DrawerTriggerProps> = {}) {
  const onOpenChange = vi.fn();
  const renderResult = render(
    <Drawer.Trigger
      defaultOpen={defaultOpen}
      isOpen={isOpen}
      isDismissable={isDismissable}
      onOpenChange={onOpenChange}
    >
      <Button>Open drawer</Button>
      <Drawer>
        <Drawer.Body>
          <Drawer.StandaloneContentArea>
            <VerticalStack gap="2">
              <HorizontalStack align="space-between" blockAlign="center">
                <Drawer.Title>Drawer title</Drawer.Title>
                <Drawer.CloseButton />
              </HorizontalStack>
              <div>Drawer content</div>
            </VerticalStack>
          </Drawer.StandaloneContentArea>
        </Drawer.Body>
      </Drawer>
    </Drawer.Trigger>,
  );
  return [renderResult, { onOpenChange }] as const;
}

async function renderAndOpenDrawer(args = {}) {
  const response = renderDrawer(args);
  const [{ user }] = response;
  const openButton = screen.getByRole("button", { name: "Open drawer" });
  await userClick(user, openButton);
  expect(screen.queryByRole("dialog")).toBeInTheDocument();
  return response;
}

function ClickCounter() {
  const [count, setCount] = useState(0);
  return <Button onPress={() => setCount(count + 1)}>Clicked {count}</Button>;
}

// Seeds its state from props, as a drawer for a table row might.
function SeededDrawer({ name }: { name: string }) {
  const [value, setValue] = useState(name);
  return (
    <Drawer>
      <Drawer.Body>
        <input
          aria-label="Name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </Drawer.Body>
    </Drawer>
  );
}
