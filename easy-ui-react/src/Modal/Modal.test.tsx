import { act, screen } from "@testing-library/react";
import React, { useState } from "react";
import { MockInstance, vi } from "vitest";
import noop from "lodash/noop";
import { Button } from "../Button";
import { HorizontalStack } from "../HorizontalStack";
import {
  mockGetComputedStyle,
  mockIntersectionObserver,
  render,
  userClick,
  userKeyboard,
} from "../utilities/test";
import { Select } from "../Select";
import {
  Modal,
  ModalContainer,
  ModalProps,
  useModalTrigger,
  useThirdPartyOverlay,
} from "./Modal";
import { ModalHeaderTitleProps } from "./ModalHeader";
import { ModalTriggerProps } from "./ModalTrigger";

describe("<Modal />", () => {
  let restoreGetComputedStyle: () => void;
  let restoreIntersectionObserver: () => void;
  let consoleWarnSpy: MockInstance | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    restoreGetComputedStyle = mockGetComputedStyle();
    restoreIntersectionObserver = mockIntersectionObserver();
  });

  afterEach(() => {
    consoleWarnSpy?.mockRestore();
    consoleWarnSpy = undefined;
    restoreIntersectionObserver();
    restoreGetComputedStyle();
    vi.useRealTimers();
  });

  it("should render a Modal", async () => {
    const [{ user }, mocks] = renderModal({
      iconAtEnd: {
        accessibilityLabel: "Stripe Logo",
        symbol: CustomSymbol,
        size: "2xl",
      },
    });

    const openButton = screen.getByRole("button", { name: "Open modal" });
    await userClick(user, openButton);

    expect(screen.getByText("Modal content")).toBeInTheDocument();
    expect(screen.getByText("H4 Title")).toBeInTheDocument();
    expect(screen.getByText("Optional subtitle")).toBeInTheDocument();
    expect(screen.getByTitle("EasyPost Logo")).toBeInTheDocument();
    expect(screen.getByTitle("Stripe Logo")).toBeInTheDocument();

    const secondaryActionButton = screen.getByRole("button", {
      name: "Button 2",
    });
    await userClick(user, secondaryActionButton);

    expect(mocks.onSecondaryAction).toHaveBeenCalled();

    const primaryActionButton = screen.getByRole("button", {
      name: "Button 1",
    });
    await userClick(user, primaryActionButton);

    expect(mocks.onPrimaryAction).toHaveBeenCalled();
    expect(mocks.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("should be dismissable by close button", async () => {
    const [{ user }] = await renderAndOpenModal();
    const closeButton = screen.getByRole("button", { name: "Close modal" });
    await userClick(user, closeButton);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should be dismissable by esc key", async () => {
    const [{ user }] = await renderAndOpenModal();
    await userKeyboard(user, "{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should support being nondismissable", async () => {
    const [{ user }] = await renderAndOpenModal({ isDismissable: false });
    expect(
      screen.queryByRole("button", { name: "Close modal" }),
    ).not.toBeInTheDocument();
    await userKeyboard(user, "{Escape}");
    expect(screen.queryByRole("dialog")).toBeInTheDocument();
  });

  it("should support custom size", async () => {
    await renderAndOpenModal({ size: "sm" });
    expect(screen.getByRole("dialog")).toHaveAttribute(
      "class",
      expect.stringContaining("sizeSm"),
    );
  });

  it("should support the alertdialog role", async () => {
    renderModal({ defaultOpen: true, role: "alertdialog" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByRole("alertdialog", { name: "H4 Title" }),
    ).toBeInTheDocument();
  });

  it("should support default open", () => {
    renderModal({ defaultOpen: true });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("should support being controlled", () => {
    renderModal({ isOpen: true });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("should support rendering in a container", async () => {
    function CustomModal() {
      const modalTrigger = useModalTrigger();
      return (
        <Modal>
          <Modal.Header>Header</Modal.Header>
          <Modal.Body>Content</Modal.Body>
          <Modal.Footer>
            <Button
              onPress={() => {
                modalTrigger.close();
              }}
            >
              Modal Action Button
            </Button>
          </Modal.Footer>
        </Modal>
      );
    }

    const handleDismiss = vi.fn();
    const { user, rerender } = render(
      <ModalContainer onDismiss={handleDismiss}>
        {true ? <CustomModal /> : null}
      </ModalContainer>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await userClick(
      user,
      screen.getByRole("button", { name: "Modal Action Button" }),
    );
    expect(handleDismiss).toBeCalled();

    rerender(
      <ModalContainer onDismiss={handleDismiss}>
        {false ? <CustomModal /> : null}
      </ModalContainer>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should render a Modal with Footer actions", async () => {
    function ModalWithFooterActions({
      onPrimaryAction,
      onSecondaryAction,
    }: {
      onPrimaryAction: () => void;
      onSecondaryAction: () => void;
    }) {
      return (
        <Modal.Trigger>
          <Button>Open modal</Button>
          <Modal>
            <Modal.Header>Header</Modal.Header>
            <Modal.Body>Content</Modal.Body>
            <Modal.Footer
              primaryAction={{
                content: "Primary Action",
                onAction: onPrimaryAction,
              }}
              secondaryAction={{
                content: "Secondary Action",
                onAction: onSecondaryAction,
              }}
            />
          </Modal>
        </Modal.Trigger>
      );
    }

    const handlePrimaryAction = vi.fn();
    const handleSecondaryAction = vi.fn();

    const { user } = render(
      <ModalWithFooterActions
        onPrimaryAction={handlePrimaryAction}
        onSecondaryAction={handleSecondaryAction}
      />,
    );

    const openButton = screen.getByRole("button", { name: "Open modal" });
    await userClick(user, openButton);

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await userClick(
      user,
      screen.getByRole("button", { name: "Primary Action" }),
    );
    expect(handlePrimaryAction).toBeCalled();

    await userClick(
      user,
      screen.getByRole("button", { name: "Secondary Action" }),
    );
    expect(handleSecondaryAction).toBeCalled();
  });

  it("should label the dialog with the constrained header title", async () => {
    await renderAndOpenModal();
    const title = screen.getByText("H4 Title");
    expect(title.tagName).toBe("H2");
    expect(screen.getByRole("dialog")).toHaveAttribute(
      "aria-labelledby",
      title.id,
    );
  });

  it("should render a custom header", async () => {
    const { user } = renderModalWithCustomHeader();
    await userClick(user, screen.getByRole("button", { name: "Open modal" }));

    expect(screen.getByText("Custom Title")).toBeInTheDocument();
    expect(screen.getByText("Sibling content")).toBeInTheDocument();

    await userClick(user, screen.getByRole("button", { name: "Close modal" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  // A custom header layers a modifier on top of `.header`, so it keeps the
  // padding, color, and the `position`/`z-index` that make the scroll shadow
  // paint above the body.
  it("should keep the base header class in a custom header", () => {
    renderModalWithCustomHeader({ defaultOpen: true });
    const header = screen.getByRole("dialog").firstElementChild as HTMLElement;
    expect(header).toContainElement(screen.getByText("Custom Title"));
    expect(header.getAttribute("class")).toEqual(
      expect.stringContaining("header"),
    );
    expect(header.getAttribute("class")).toEqual(
      expect.stringContaining("headerCustom"),
    );
  });

  it("should label the dialog with Modal.Title in a custom header", async () => {
    renderModalWithCustomHeader({ defaultOpen: true });
    const labelId = screen
      .getByRole("dialog")
      .getAttribute("aria-labelledby") as string;
    expect(document.getElementById(labelId)).toHaveTextContent("Custom Title");
  });

  // The reason `layout="custom"` is an explicit opt-in rather than something
  // detected from children: a `Modal.Title` rendered by a consumer's own
  // component is invisible to children introspection, but must still label the
  // dialog.
  it("should label the dialog with a Modal.Title nested inside a consumer component", () => {
    function MyHeaderRow() {
      return (
        <HorizontalStack align="space-between" blockAlign="center">
          <Modal.Title>Nested Title</Modal.Title>
          <Modal.CloseButton />
        </HorizontalStack>
      );
    }

    render(
      <Modal.Trigger defaultOpen>
        <Button>Open modal</Button>
        <Modal>
          <Modal.Header layout="custom">
            <MyHeaderRow />
          </Modal.Header>
          <Modal.Body>Modal content</Modal.Body>
        </Modal>
      </Modal.Trigger>,
    );

    const labelId = screen
      .getByRole("dialog")
      .getAttribute("aria-labelledby") as string;
    expect(document.getElementById(labelId)).toHaveTextContent("Nested Title");
  });

  // A custom header owns its whole layout, so the close button is never
  // rendered for the consumer.
  it("should not render a close button in a custom header by default", () => {
    render(
      <Modal.Trigger defaultOpen>
        <Button>Open modal</Button>
        <Modal>
          <Modal.Header layout="custom">
            <Modal.Title>Custom Title</Modal.Title>
          </Modal.Header>
          <Modal.Body>Modal content</Modal.Body>
        </Modal>
      </Modal.Trigger>,
    );
    expect(
      screen.queryByRole("button", { name: "Close modal" }),
    ).not.toBeInTheDocument();
  });

  it("should not render Modal.CloseButton when the modal is nondismissable", () => {
    renderModalWithCustomHeader({ defaultOpen: true, isDismissable: false });
    expect(
      screen.queryByRole("button", { name: "Close modal" }),
    ).not.toBeInTheDocument();
  });

  it("should warn when a custom header has no Modal.Title", () => {
    consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(noop);
    render(
      <Modal.Trigger defaultOpen>
        <Button>Open modal</Button>
        <Modal>
          <Modal.Header layout="custom">
            <span>No title here</span>
          </Modal.Header>
          <Modal.Body>Modal content</Modal.Body>
        </Modal>
      </Modal.Trigger>,
    );
    expect(consoleWarnSpy).toHaveBeenCalledWith(
      expect.stringContaining("Modal.Title"),
    );
  });

  it("should hide outside content while open by default", () => {
    renderModalWithOutsideContent();
    expect(isElementHidden(screen.getByTestId("outside-content"))).toBe(true);
  });

  it("should not hide outside content when allowsThirdPartyOverlays is set", () => {
    renderModalWithOutsideContent({ allowsThirdPartyOverlays: true });
    expect(isElementHidden(screen.getByTestId("outside-content"))).toBe(false);
  });

  it("should keep a nested allowsThirdPartyOverlays modal interactive when opened inside a standard modal", async () => {
    const { user } = render(<NestedThirdPartyModal />);
    await userClick(user, screen.getByRole("button", { name: "Open inner" }));

    // The outer (standard) modal applies `ariaHideOutside`, which would
    // otherwise `inert` the nested third-party modal — making it unclickable
    // and causing pointer events to fall through and dismiss it.
    expect(isElementHidden(screen.getByTestId("inner-content"))).toBe(false);
    expect(
      screen.getByRole("button", { name: "Inner action" }),
    ).toBeInTheDocument();
  });

  it("should dismiss a Select on outside click within an allowsThirdPartyOverlays modal", async () => {
    const { user } = render(<ModalWithSelect />);

    await userClick(user, screen.getByRole("button", { name: /fruit/i }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    // Click elsewhere inside the modal (not the listbox, not the backdrop). The
    // modal box used to be tagged `data-react-aria-top-layer`, which made
    // react-aria treat clicks inside the modal as "not outside" so the Select
    // never closed.
    await userClick(user, screen.getByTestId("modal-content"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should dismiss an allowsThirdPartyOverlays modal when interacting outside it", async () => {
    const { user } = render(
      <>
        <button data-testid="outside">Outside</button>
        <Modal.Trigger defaultOpen allowsThirdPartyOverlays>
          <Button>Open modal</Button>
          <Modal>
            <Modal.Header>Header</Modal.Header>
            <Modal.Body>Content</Modal.Body>
          </Modal>
        </Modal.Trigger>
      </>,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userClick(user, screen.getByTestId("outside"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should not dismiss the outer modal when interacting with a nested modal", async () => {
    const { user } = render(<NestedDismissModals />);

    expect(screen.getByTestId("outer-content")).toBeInTheDocument();
    await userClick(user, screen.getByTestId("inner-content"));

    // Clicking inside the nested modal must not dismiss the modal beneath it.
    expect(screen.getByTestId("outer-content")).toBeInTheDocument();
    expect(screen.getByTestId("inner-content")).toBeInTheDocument();
  });

  it("should not dismiss the modal when interacting with a third-party top-layer overlay", async () => {
    const { user } = render(
      <>
        <div data-react-aria-top-layer="true">
          <button data-testid="third-party">Third-party field</button>
        </div>
        <Modal.Trigger defaultOpen allowsThirdPartyOverlays>
          <Button>Open modal</Button>
          <Modal>
            <Modal.Header>Header</Modal.Header>
            <Modal.Body>Content</Modal.Body>
          </Modal>
        </Modal.Trigger>
      </>,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // react-aria ignores interact-outside on `[data-react-aria-top-layer]`, so a
    // genuine third-party overlay (e.g. Stripe) doesn't dismiss the modal.
    await userClick(user, screen.getByTestId("third-party"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("does not inert a node injected after a nested third-party modal opens", async () => {
    render(
      <Modal.Trigger defaultOpen>
        <Button>Open outer</Button>
        <Modal>
          <Modal.Header>Outer</Modal.Header>
          <Modal.Body>
            <Modal.Trigger defaultOpen allowsThirdPartyOverlays>
              <Button>Open inner</Button>
              <Modal>
                <Modal.Header>Inner</Modal.Header>
                <Modal.Body>Inner content</Modal.Body>
              </Modal>
            </Modal.Trigger>
          </Modal.Body>
        </Modal>
      </Modal.Trigger>,
    );

    // Simulate a third-party (e.g. Stripe Link) overlay injected into the body
    // *after* the modals open. A standard outer modal automatically stops hiding
    // the page while its `allowsThirdPartyOverlays` descendant is open, so the
    // injected overlay isn't `inert`'d/`aria-hidden` (which would lock it up).
    const injected = await injectBodyNode();
    expect(isElementHidden(injected)).toBe(false);
  });

  it("still hides outside content when no third-party descendant is open", async () => {
    render(
      <>
        <div data-testid="outside-content">Outside content</div>
        <Modal.Trigger defaultOpen>
          <Button>Open modal</Button>
          <Modal>
            <Modal.Header>Header</Modal.Header>
            <Modal.Body>Content</Modal.Body>
          </Modal>
        </Modal.Trigger>
      </>,
    );

    // With no third-party descendant open, a modal behaves exactly like a
    // standard focus-trapping modal: it hides the rest of the page.
    expect(isElementHidden(screen.getByTestId("outside-content"))).toBe(true);
  });

  it("resumes hiding the page after the nested third-party modal closes", async () => {
    const { user } = render(<ToggleableNestedThirdPartyModal />);

    await userClick(user, screen.getByRole("button", { name: "Open inner" }));
    const whileOpen = await injectBodyNode();
    expect(isElementHidden(whileOpen)).toBe(false);

    await userClick(user, screen.getByRole("button", { name: "Close inner" }));
    const afterClose = await injectBodyNode();
    // The outer modal traps again once the third-party descendant is gone.
    expect(isElementHidden(afterClose)).toBe(true);
  });

  it("moves focus into the dialog when it opens", async () => {
    const { user } = render(<FocusModal />);

    await userClick(user, screen.getByRole("button", { name: "Open modal" }));
    await flushFocus();

    // The refactor moved focus management from `Overlay`'s built-in
    // `FocusScope` to our own; autofocus must still land inside the dialog.
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("restores focus to the trigger when the dialog closes", async () => {
    const { user } = render(<FocusModal />);
    const trigger = screen.getByRole("button", { name: "Open modal" });

    await userClick(user, trigger);
    await userKeyboard(user, "{Escape}");
    await flushFocus();

    // Our `FocusScope` keeps `restoreFocus`, so focus returns to the trigger.
    expect(trigger).toHaveFocus();
  });

  it("contains focus within the dialog by default", async () => {
    const { user } = render(<FocusModal />);

    await userClick(user, screen.getByRole("button", { name: "Open modal" }));
    await flushFocus();

    // Focusing an element outside the modal is pulled back in: the standard
    // modal traps focus (`contain`).
    const dialog = screen.getByRole("dialog");
    focusOutside(screen.getByTestId("outside"));
    expect(screen.getByTestId("outside")).not.toHaveFocus();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("relaxes focus containment while a third-party-overlay descendant is open", async () => {
    const { user } = render(<RelaxableFocusModal />);

    await userClick(user, screen.getByRole("button", { name: "Open inner" }));
    await flushFocus();

    // With an `allowsThirdPartyOverlays` descendant open, the outer modal stops
    // containing focus, so focus can reach content outside the modal (e.g. a
    // third-party overlay injected into the body) and isn't yanked back.
    focusOutside(screen.getByTestId("outside"));
    expect(screen.getByTestId("outside")).toHaveFocus();
  });

  it("resumes focus containment after the third-party-overlay descendant closes", async () => {
    const { user } = render(<RelaxableFocusModal />);

    await userClick(user, screen.getByRole("button", { name: "Open inner" }));
    await userClick(user, screen.getByRole("button", { name: "Close inner" }));
    await flushFocus();

    // Once the third-party descendant is gone, the outer modal traps again.
    const dialog = screen.getByRole("dialog");
    focusOutside(screen.getByTestId("outside"));
    expect(screen.getByTestId("outside")).not.toHaveFocus();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("restores focus to the trigger when a third-party-overlay modal closes", async () => {
    const { user } = render(
      <Modal.Trigger allowsThirdPartyOverlays>
        <Button>Open modal</Button>
        {(close) => (
          <Modal>
            <Modal.Header>Header</Modal.Header>
            <Modal.Body>
              <Button onPress={close}>Dismiss</Button>
            </Modal.Body>
          </Modal>
        )}
      </Modal.Trigger>,
    );
    const trigger = screen.getByRole("button", { name: "Open modal" });

    await userClick(user, trigger);
    await userClick(user, screen.getByRole("button", { name: "Dismiss" }));
    await flushFocus();

    // A third-party modal never contains focus, but its `FocusScope` still keeps
    // `restoreFocus`, so focus returns to the trigger on close.
    expect(trigger).toHaveFocus();
  });

  it("useThirdPartyOverlay stops hiding the page while active", async () => {
    const { user } = render(<HookThirdPartyModal />);
    expect(isElementHidden(screen.getByTestId("outside"))).toBe(true);

    await userClick(user, screen.getByRole("button", { name: "Start flow" }));
    const injected = await injectBodyNode();

    // The modal relaxes in place, so a third-party frame injected into the body
    // isn't `inert`'d, and the page outside the modal is reachable again.
    expect(isElementHidden(injected)).toBe(false);
    expect(isElementHidden(screen.getByTestId("outside"))).toBe(false);
  });

  it("useThirdPartyOverlay relaxes focus containment without remounting content", async () => {
    const { user } = render(<HookThirdPartyModal />);
    const content = screen.getByTestId("modal-content");

    await userClick(user, screen.getByRole("button", { name: "Start flow" }));
    await flushFocus();

    focusOutside(screen.getByTestId("outside"));
    expect(screen.getByTestId("outside")).toHaveFocus();
    // Same node: toggling the hook doesn't swap the underlay or remount content.
    expect(screen.getByTestId("modal-content")).toBe(content);
  });

  it("useThirdPartyOverlay restores trapping once inactive", async () => {
    const { user } = render(<HookThirdPartyModal />);

    await userClick(user, screen.getByRole("button", { name: "Start flow" }));
    await userClick(user, screen.getByRole("button", { name: "End flow" }));
    await flushFocus();

    const injected = await injectBodyNode();
    expect(isElementHidden(injected)).toBe(true);
    const dialog = screen.getByRole("dialog");
    focusOutside(screen.getByTestId("outside"));
    expect(screen.getByTestId("outside")).not.toHaveFocus();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("useThirdPartyOverlay keeps Escape closing the modal", async () => {
    const { user } = render(<HookThirdPartyModal />);

    await userClick(user, screen.getByRole("button", { name: "Start flow" }));
    await userKeyboard(user, "{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("useThirdPartyOverlay relaxes focus-trapping ancestor modals", async () => {
    const { user } = render(
      <Modal.Trigger defaultOpen>
        <Button>Open outer</Button>
        <Modal>
          <Modal.Header>Outer</Modal.Header>
          <Modal.Body>
            <Modal.Trigger>
              <Button>Open inner</Button>
              <Modal>
                <Modal.Header>Inner</Modal.Header>
                <Modal.Body>
                  <ThirdPartyFlowToggle />
                </Modal.Body>
              </Modal>
            </Modal.Trigger>
          </Modal.Body>
        </Modal>
      </Modal.Trigger>,
    );

    await userClick(user, screen.getByRole("button", { name: "Open inner" }));
    await userClick(user, screen.getByRole("button", { name: "Start flow" }));
    const injected = await injectBodyNode();

    // Both modals trap by default; the hook in the inner one relaxes the outer
    // one too, so neither re-`inert`s the injected frame.
    expect(isElementHidden(injected)).toBe(false);
  });

  it("keeps focus in the topmost modal when a replacing child is open", async () => {
    const { user } = render(
      <Modal.Trigger defaultOpen childNestingBehavior="replace">
        <Button>Open outer</Button>
        <Modal>
          <Modal.Header>Outer</Modal.Header>
          <Modal.Body>
            <Modal.Trigger allowsThirdPartyOverlays>
              <Button>Open inner</Button>
              <Modal>
                <Modal.Header>Inner</Modal.Header>
                <Modal.Body>
                  <button data-testid="inner-content">Inner content</button>
                </Modal.Body>
              </Modal>
            </Modal.Trigger>
          </Modal.Body>
        </Modal>
      </Modal.Trigger>,
    );

    await userClick(user, screen.getByRole("button", { name: "Open inner" }));
    await flushFocus();

    // The replacing child is the visible, topmost modal, so focus lives inside
    // it rather than the hidden parent.
    const inner = screen.getByTestId("inner-content").closest("[role=dialog]");
    expect(inner).not.toBeNull();
    expect(inner?.contains(document.activeElement)).toBe(true);
  });

  describe("exit animation", () => {
    // JSDOM has no Web Animations API, so the modal normally unmounts as soon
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

    function fakeAnimation(
      target: Element,
      finished: Promise<unknown>,
      playState: AnimationPlayState = "running",
    ) {
      return {
        effect: { target },
        playState,
        finished,
      } as unknown as Animation;
    }

    function mockPausedExitAnimations() {
      Element.prototype.getAnimations = function (
        this: Element,
        options?: GetAnimationsOptions,
      ) {
        if (!options?.subtree || !this.hasAttribute("data-exiting")) {
          return [];
        }
        // paused animations never finish on their own
        return [fakeAnimation(this, new Promise(noop), "paused")];
      };
    }

    function mockExitAnimations(getContentElement: () => Element | null) {
      let finishExit = noop;
      const exitFinished = new Promise((resolve) => {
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
        const contentElement = getContentElement();
        return [
          fakeAnimation(this, exitFinished),
          fakeAnimation(this.firstElementChild as Element, exitFinished),
          // an infinite animation deeper in the modal's content, which must
          // not hold the modal open
          ...(contentElement
            ? [fakeAnimation(contentElement, new Promise(noop))]
            : []),
        ];
      };
      return finishExit;
    }

    it("should stay mounted until its exit animation finishes", async () => {
      const [{ user }] = await renderAndOpenModal();
      const finishExit = mockExitAnimations(() =>
        screen.queryByText("Modal content"),
      );

      await userKeyboard(user, "{Escape}");

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(document.querySelector("[data-exiting]")).not.toBeNull();

      await act(async () => {
        finishExit();
      });

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should cancel the exit when reopened mid-animation", async () => {
      const [{ user }] = await renderAndOpenModal();
      mockExitAnimations(() => null);

      await userKeyboard(user, "{Escape}");
      expect(document.querySelector("[data-exiting]")).not.toBeNull();

      // the exiting underlay lets clicks through to the trigger
      await userClick(user, screen.getByRole("button", { name: "Open modal" }));

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(document.querySelector("[data-exiting]")).toBeNull();
      expect(document.querySelector("[inert]")).toBeNull();
    });

    it("should give a modal reopened mid-exit fresh content", async () => {
      const { user } = render(
        <Modal.Trigger>
          <Button>Open modal</Button>
          <Modal>
            <Modal.Header>Counter</Modal.Header>
            <Modal.Body>
              <ClickCounter />
            </Modal.Body>
          </Modal>
        </Modal.Trigger>,
      );
      await userClick(user, screen.getByRole("button", { name: "Open modal" }));
      await userClick(user, screen.getByRole("button", { name: "Clicked 0" }));
      expect(
        screen.getByRole("button", { name: "Clicked 1" }),
      ).toBeInTheDocument();
      mockExitAnimations(() => null);

      await userKeyboard(user, "{Escape}");
      expect(document.querySelector("[data-exiting]")).not.toBeNull();
      await userClick(user, screen.getByRole("button", { name: "Open modal" }));

      expect(document.querySelector("[data-exiting]")).toBeNull();
      expect(
        screen.getByRole("button", { name: "Clicked 0" }),
      ).toBeInTheDocument();
    });

    it("should give a ModalContainer's next modal fresh content mid-exit", async () => {
      const { rerender } = render(
        <ModalContainer onDismiss={noop}>
          <SeededModal name="Row A" />
        </ModalContainer>,
      );
      expect(screen.getByRole("textbox")).toHaveValue("Row A");
      mockExitAnimations(() => null);

      rerender(<ModalContainer onDismiss={noop}>{null}</ModalContainer>);
      expect(document.querySelector("[data-exiting]")).not.toBeNull();
      rerender(
        <ModalContainer onDismiss={noop}>
          <SeededModal name="Row B" />
        </ModalContainer>,
      );

      expect(document.querySelector("[data-exiting]")).toBeNull();
      expect(screen.getByRole("textbox")).toHaveValue("Row B");
    });

    it.each([
      ["an element", false],
      ["a function", true],
    ])(
      "should show a closing Modal.Trigger modal given as %s as it was when it closed",
      async (_, asFunction) => {
        const { user } = render(
          <ClearedOnCloseModal asFunction={asFunction} />,
        );
        await userClick(
          user,
          screen.getByRole("button", { name: "Edit item" }),
        );
        expect(
          screen.getByRole("heading", { name: "Update Box" }),
        ).toBeInTheDocument();
        mockExitAnimations(() => null);

        // closing clears the item being edited
        await userKeyboard(user, "{Escape}");

        expect(document.querySelector("[data-exiting]")).not.toBeNull();
        expect(
          screen.getByRole("heading", { name: "Update Box" }),
        ).toBeInTheDocument();
      },
    );

    it("should take no input while exiting", async () => {
      const [{ user }, mocks] = await renderAndOpenModal();
      mockExitAnimations(() => null);

      await userClick(user, screen.getByRole("button", { name: "Button 1" }));
      expect(mocks.onPrimaryAction).toHaveBeenCalledTimes(1);

      // `inert` keeps a second press (a double-click on a confirm button, say)
      // from firing the action again while the modal animates out
      const underlay = document.querySelector("[data-exiting]");
      expect(underlay?.firstElementChild).toHaveAttribute("inert");
    });

    it("should stop containing focus while exiting", async () => {
      const [{ user }] = await renderAndOpenModal();
      mockExitAnimations(() => null);

      await userKeyboard(user, "{Escape}");
      expect(document.querySelector("[data-exiting]")).not.toBeNull();

      // focus moved to the page during the exit (by a click, or by a consumer
      // in `onOpenChange`) isn't pulled back into the closed modal
      const trigger = screen.getByRole("button", { name: "Open modal" });
      act(() => trigger.focus());
      await flushFocus();
      expect(trigger).toHaveFocus();
    });

    it("should not wait on paused animations", async () => {
      const [{ user }] = await renderAndOpenModal();
      mockPausedExitAnimations();

      await userKeyboard(user, "{Escape}");
      await act(async () => {});

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});

// Holds state set up on mount, standing in for modal content (a form, say)
// that would leak between openings if it weren't remounted.
function ClickCounter() {
  const [count, setCount] = useState(0);
  return <Button onPress={() => setCount(count + 1)}>Clicked {count}</Button>;
}

// Clears the item being edited on close, so the modal's title changes as it
// closes unless Modal.Trigger holds the closing modal.
function ClearedOnCloseModal({ asFunction }: { asFunction: boolean }) {
  const [item, setItem] = useState<string | null>(null);
  const modal = (
    <Modal>
      <Modal.Header>{item ? `Update ${item}` : "Add item"}</Modal.Header>
      <Modal.Body>Item details</Modal.Body>
    </Modal>
  );
  return (
    <Modal.Trigger
      isOpen={item !== null}
      onOpenChange={(isOpen) => setItem(isOpen ? "Box" : null)}
    >
      <Button>Edit item</Button>
      {asFunction ? () => modal : modal}
    </Modal.Trigger>
  );
}

// Seeds its state from props, like an edit form opened for a table row.
function SeededModal({ name }: { name: string }) {
  const [value, setValue] = useState(name);
  return (
    <Modal>
      <Modal.Header>Edit</Modal.Header>
      <Modal.Body>
        <input
          aria-label="Name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </Modal.Body>
    </Modal>
  );
}

// Appends a node to <body> after the modals are open (mimicking a third-party
// script like Stripe) and lets react-aria's `ariaHideOutside` MutationObserver
// react before we assert.
async function injectBodyNode() {
  const node = document.createElement("div");
  await act(async () => {
    document.body.appendChild(node);
    await Promise.resolve();
  });
  return node;
}

function ToggleableNestedThirdPartyModal() {
  const [isInnerOpen, setIsInnerOpen] = useState(false);
  return (
    <Modal.Trigger defaultOpen>
      <Button>Open outer</Button>
      <Modal>
        <Modal.Header>Outer</Modal.Header>
        <Modal.Body>
          <Button onPress={() => setIsInnerOpen(true)}>Open inner</Button>
          <ModalContainer
            allowsThirdPartyOverlays
            onDismiss={() => setIsInnerOpen(false)}
          >
            {isInnerOpen && (
              <Modal>
                <Modal.Header>Inner</Modal.Header>
                <Modal.Body>
                  <Button onPress={() => setIsInnerOpen(false)}>
                    Close inner
                  </Button>
                </Modal.Body>
              </Modal>
            )}
          </ModalContainer>
        </Modal.Body>
      </Modal>
    </Modal.Trigger>
  );
}

function NestedThirdPartyModal() {
  return (
    <Modal.Trigger defaultOpen>
      <Button>Open outer</Button>
      <Modal>
        <Modal.Header>Outer</Modal.Header>
        <Modal.Body>
          <Modal.Trigger allowsThirdPartyOverlays>
            <Button>Open inner</Button>
            <Modal>
              <Modal.Header>Inner</Modal.Header>
              <Modal.Body>
                <div data-testid="inner-content">Inner content</div>
                <Button>Inner action</Button>
              </Modal.Body>
            </Modal>
          </Modal.Trigger>
        </Modal.Body>
      </Modal>
    </Modal.Trigger>
  );
}

function ModalWithSelect() {
  return (
    <Modal.Trigger defaultOpen allowsThirdPartyOverlays>
      <Button>Open modal</Button>
      <Modal>
        <Modal.Header>Header</Modal.Header>
        <Modal.Body>
          <div data-testid="modal-content">Modal content</div>
          <Select label="Fruit" placeholder="Pick a fruit">
            <Select.Option key="apple">Apple</Select.Option>
            <Select.Option key="banana">Banana</Select.Option>
          </Select>
        </Modal.Body>
      </Modal>
    </Modal.Trigger>
  );
}

function NestedDismissModals() {
  return (
    <Modal.Trigger defaultOpen>
      <Button>Open outer</Button>
      <Modal>
        <Modal.Header>Outer</Modal.Header>
        <Modal.Body>
          <div data-testid="outer-content">Outer content</div>
          <Modal.Trigger defaultOpen allowsThirdPartyOverlays>
            <Button>Open inner</Button>
            <Modal>
              <Modal.Header>Inner</Modal.Header>
              <Modal.Body>
                <div data-testid="inner-content">Inner content</div>
              </Modal.Body>
            </Modal>
          </Modal.Trigger>
        </Modal.Body>
      </Modal>
    </Modal.Trigger>
  );
}

// Flushes any deferred focus movement (react-aria autofocus/restore can run in a
// microtask or animation frame) so focus assertions observe the settled state.
async function flushFocus() {
  await act(async () => {
    vi.runOnlyPendingTimers();
    await Promise.resolve();
  });
}

// Moves focus to an element outside the modal. `FocusScope`'s containment reacts
// to the resulting `focusin` synchronously, so wrapping in `act` is enough to
// observe whether focus was pulled back in.
function focusOutside(element: HTMLElement) {
  act(() => {
    element.focus();
  });
}

// Toggles `useThirdPartyOverlay` from inside a modal, standing in for content
// that opens a third-party frame (e.g. Stripe Financial Connections).
function ThirdPartyFlowToggle() {
  const [isFlowOpen, setIsFlowOpen] = useState(false);
  useThirdPartyOverlay(isFlowOpen);
  return (
    <>
      <div data-testid="modal-content">Modal content</div>
      <Button onPress={() => setIsFlowOpen(true)}>Start flow</Button>
      <Button onPress={() => setIsFlowOpen(false)}>End flow</Button>
    </>
  );
}

// A standard modal whose content uses `useThirdPartyOverlay`, plus a focusable
// sibling outside it.
function HookThirdPartyModal() {
  return (
    <>
      <button data-testid="outside">Outside</button>
      <Modal.Trigger defaultOpen>
        <Button>Open modal</Button>
        <Modal>
          <Modal.Header>Header</Modal.Header>
          <Modal.Body>
            <ThirdPartyFlowToggle />
          </Modal.Body>
        </Modal>
      </Modal.Trigger>
    </>
  );
}

// A standard (focus-trapping) modal with a focusable sibling outside it, used to
// exercise autofocus, focus restoration, and focus containment.
function FocusModal({ isDismissable }: Partial<ModalTriggerProps> = {}) {
  return (
    <>
      <button data-testid="outside">Outside</button>
      <Modal.Trigger isDismissable={isDismissable}>
        <Button>Open modal</Button>
        <Modal>
          <Modal.Header>Header</Modal.Header>
          <Modal.Body>
            <button data-testid="inside-first">Inside first</button>
            <button data-testid="inside-second">Inside second</button>
          </Modal.Body>
        </Modal>
      </Modal.Trigger>
    </>
  );
}

// A standard outer modal hosting a nested `allowsThirdPartyOverlays` modal, plus
// a focusable sibling outside both. Opening the inner modal makes the outer modal
// relax its focus trap; closing it makes the outer modal trap again.
function RelaxableFocusModal() {
  return (
    <>
      <button data-testid="outside">Outside</button>
      <Modal.Trigger defaultOpen>
        <Button>Open outer</Button>
        <Modal>
          <Modal.Header>Outer</Modal.Header>
          <Modal.Body>
            <Modal.Trigger allowsThirdPartyOverlays>
              <Button>Open inner</Button>
              {(close) => (
                <Modal>
                  <Modal.Header>Inner</Modal.Header>
                  <Modal.Body>
                    <Button onPress={close}>Close inner</Button>
                  </Modal.Body>
                </Modal>
              )}
            </Modal.Trigger>
          </Modal.Body>
        </Modal>
      </Modal.Trigger>
    </>
  );
}

const CustomSymbol = (props: object) => <span {...props} />;

function renderModal({
  defaultOpen,
  isOpen,
  size,
  role,
  isDismissable,
  iconAtEnd,
}: Partial<ModalProps> &
  Partial<ModalTriggerProps> &
  Partial<ModalHeaderTitleProps> = {}) {
  const onPrimaryAction = vi.fn();
  const onSecondaryAction = vi.fn();
  const onOpenChange = vi.fn();
  const renderResult = render(
    <Modal.Trigger
      defaultOpen={defaultOpen}
      isOpen={isOpen}
      isDismissable={isDismissable}
      onOpenChange={onOpenChange}
    >
      <Button>Open modal</Button>
      {(close) => (
        <Modal size={size} role={role}>
          <Modal.Header
            iconAtStart={{
              accessibilityLabel: "EasyPost Logo",
              symbol: CustomSymbol,
            }}
            iconAtEnd={iconAtEnd}
            subtitle="Optional subtitle"
          >
            H4 Title
          </Modal.Header>
          <Modal.Body>Modal content</Modal.Body>
          <Modal.Footer>
            <HorizontalStack align="space-between">
              <Button
                onPress={() => {
                  onPrimaryAction();
                  close();
                }}
              >
                Button 1
              </Button>
              <Button onPress={onSecondaryAction}>Button 2</Button>
            </HorizontalStack>
          </Modal.Footer>
        </Modal>
      )}
    </Modal.Trigger>,
  );
  return [
    renderResult,
    { onPrimaryAction, onSecondaryAction, onOpenChange },
  ] as const;
}

// `ModalHeaderProps` is a real discriminated union, so the two modes can't be
// mixed: `<Modal.Header layout="custom" subtitle="x" />` is a compile error.
function renderModalWithCustomHeader({
  defaultOpen,
  isDismissable,
}: Partial<ModalTriggerProps> = {}) {
  return render(
    <Modal.Trigger defaultOpen={defaultOpen} isDismissable={isDismissable}>
      <Button>Open modal</Button>
      <Modal>
        <Modal.Header layout="custom">
          <HorizontalStack align="space-between" blockAlign="center">
            <HorizontalStack gap="2" blockAlign="center">
              <Modal.Title>Custom Title</Modal.Title>
              <span>Sibling content</span>
            </HorizontalStack>
            <Modal.CloseButton />
          </HorizontalStack>
        </Modal.Header>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>
    </Modal.Trigger>,
  );
}

async function renderAndOpenModal(args = {}) {
  const response = renderModal(args);
  const [{ user }] = response;
  const openButton = screen.getByRole("button", { name: "Open modal" });
  await userClick(user, openButton);
  expect(screen.queryByRole("dialog")).toBeInTheDocument();
  return response;
}

// react-aria's `ariaHideOutside` hides outside content via `inert` (or
// `aria-hidden` where `inert` is unsupported), applied to an ancestor.
function isElementHidden(element: Element) {
  return Boolean(
    element.closest("[inert]") || element.closest('[aria-hidden="true"]'),
  );
}

function renderModalWithOutsideContent({
  allowsThirdPartyOverlays,
}: Partial<ModalTriggerProps> = {}) {
  return render(
    <>
      <div data-testid="outside-content">Outside content</div>
      <Modal.Trigger
        defaultOpen
        allowsThirdPartyOverlays={allowsThirdPartyOverlays}
      >
        <Button>Open modal</Button>
        <Modal>
          <Modal.Header>Header</Modal.Header>
          <Modal.Body>Content</Modal.Body>
        </Modal>
      </Modal.Trigger>
    </>,
  );
}
