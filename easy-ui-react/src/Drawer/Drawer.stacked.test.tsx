import { act, screen } from "@testing-library/react";
import React, { useState } from "react";
import { vi } from "vitest";
import { Button } from "../Button";
import {
  mockGetComputedStyle,
  mockIntersectionObserver,
  render,
  userClick,
} from "../utilities/test";
import { Drawer } from "./Drawer";

// JSDOM has no native `inert`, so React Aria's `ariaHideOutside` would fall
// back to `aria-hidden`. Give it an `inert` property that reflects the
// attribute, as a browser's does, before React Aria checks for one.
vi.hoisted(() => {
  Object.defineProperty(HTMLElement.prototype, "inert", {
    configurable: true,
    get(this: HTMLElement) {
      return this.hasAttribute("inert");
    },
    set(this: HTMLElement, value: boolean) {
      if (value) {
        this.setAttribute("inert", "");
      } else {
        this.removeAttribute("inert");
      }
    },
  });
});

describe("<Drawer /> stacked exits", () => {
  let restoreGetComputedStyle: () => void;
  let restoreIntersectionObserver: () => void;
  const originalGetAnimations = Element.prototype.getAnimations;
  const originalFocus = HTMLElement.prototype.focus;
  const finishers = new Map<Element, () => void>();

  beforeEach(() => {
    vi.useFakeTimers();
    restoreGetComputedStyle = mockGetComputedStyle();
    restoreIntersectionObserver = mockIntersectionObserver();
    finishers.clear();
    // Each exiting drawer gets its own exit animation to finish.
    Element.prototype.getAnimations = function (
      this: Element,
      options?: GetAnimationsOptions,
    ) {
      if (!options?.subtree || !this.hasAttribute("data-exiting")) {
        return [];
      }
      const finished = new Promise<void>((resolve) => {
        finishers.set(this, resolve);
      });
      return [
        { effect: { target: this }, playState: "running", finished },
      ] as unknown as Animation[];
    };
    // Stand in for a browser, which ignores focus() inside an inert subtree.
    HTMLElement.prototype.focus = function (this: HTMLElement, ...args) {
      if (this.closest("[inert]")) {
        return;
      }
      originalFocus.apply(this, args);
    };
  });

  afterEach(() => {
    HTMLElement.prototype.focus = originalFocus;
    if (originalGetAnimations) {
      Element.prototype.getAnimations = originalGetAnimations;
    } else {
      delete (Element.prototype as Partial<Element>).getAnimations;
    }
    restoreIntersectionObserver();
    restoreGetComputedStyle();
    vi.useRealTimers();
  });

  let closeAll = () => {};

  function StackedDrawers() {
    const [isOuterOpen, setIsOuterOpen] = useState(false);
    const [isInnerOpen, setIsInnerOpen] = useState(false);
    closeAll = () => {
      setIsOuterOpen(false);
      setIsInnerOpen(false);
    };
    return (
      <Drawer.Trigger isOpen={isOuterOpen} onOpenChange={setIsOuterOpen}>
        <Button>Open outer</Button>
        <Drawer>
          <Drawer.Body>
            <Drawer.Title>Outer</Drawer.Title>
            <Drawer.Trigger isOpen={isInnerOpen} onOpenChange={setIsInnerOpen}>
              <Button>Open inner</Button>
              <Drawer>
                <Drawer.Body>
                  <Drawer.Title>Inner</Drawer.Title>
                </Drawer.Body>
              </Drawer>
            </Drawer.Trigger>
          </Drawer.Body>
        </Drawer>
      </Drawer.Trigger>
    );
  }

  function getUnderlay(title: string) {
    return screen.getByText(title).closest("[data-exiting]");
  }

  async function openBoth() {
    const { user } = render(<StackedDrawers />);
    await userClick(user, screen.getByRole("button", { name: "Open outer" }));
    await userClick(user, screen.getByRole("button", { name: "Open inner" }));
    expect(document.querySelectorAll("[role=dialog]")).toHaveLength(2);
    return user;
  }

  function expectPageRestored() {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.querySelector("[inert]")).toBeNull();
    expect(document.querySelector("[aria-hidden=true]")).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
    expect(screen.getByRole("button", { name: "Open outer" })).toHaveFocus();
  }

  function getPanel(title: string) {
    return screen.getByText(title).closest("[role=dialog]")!;
  }

  function closeBoth() {
    act(() => closeAll());
    expect(getUnderlay("Inner")).not.toBeNull();
    expect(getUnderlay("Outer")).not.toBeNull();
  }

  async function finish(title: string) {
    await act(async () => {
      finishers.get(getUnderlay(title)!)!();
    });
    // React Aria restores focus in an animation frame
    act(() => {
      vi.advanceTimersByTime(50);
    });
  }

  it("should keep both drawers inert and the page locked while they exit together", async () => {
    await openBoth();

    closeBoth();

    // the inner drawer's cleanup un-inerts the outer underlay, which mustn't
    // let the outer panel take input again
    expect(getPanel("Inner").closest("[inert]")).not.toBeNull();
    expect(getPanel("Outer").closest("[inert]")).not.toBeNull();
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it("should restore the page when the inner exit finishes first, then the outer", async () => {
    await openBoth();
    closeBoth();

    await finish("Inner");

    // the outer drawer is still exiting, still inert, and still locks scroll
    expect(screen.queryByText("Inner")).not.toBeInTheDocument();
    expect(getUnderlay("Outer")).not.toBeNull();
    expect(getPanel("Outer").closest("[inert]")).not.toBeNull();
    expect(document.documentElement.style.overflow).toBe("hidden");

    await finish("Outer");

    expectPageRestored();
  });

  it("should restore the page when the outer exit finishes first, cutting the inner one short", async () => {
    await openBoth();
    closeBoth();

    // the inner drawer renders inside the outer one, so it unmounts with it
    await finish("Outer");

    expectPageRestored();
  });
});
