import { act, screen, within } from "@testing-library/react";
import React, { useRef } from "react";
import { createPortal } from "react-dom";
import { vi } from "vitest";
import { Sidebar } from "../Sidebar";
import { mockMatchMedia, render } from "../utilities/test";
import { AppShell, useAppShellTopBar, useIsUnderTopBar } from "./index";

function setScreen(isWide: boolean) {
  return mockMatchMedia({
    getMatches: (query) => (query.includes("min-width") ? isWide : false),
  });
}

/** An `IntersectionObserver` the test drives by hand. */
function mockObserver() {
  const original = window.IntersectionObserver;
  let callback: IntersectionObserverCallback = () => {};
  window.IntersectionObserver = vi.fn(function (
    cb: IntersectionObserverCallback,
  ) {
    callback = cb;
    return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
  }) as unknown as typeof IntersectionObserver;
  return {
    scrollUnder(isUnder: boolean) {
      act(() => {
        callback(
          [
            {
              isIntersecting: !isUnder,
              boundingClientRect: { top: isUnder ? -100 : 200 },
              rootBounds: { top: 60 },
            } as unknown as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver,
        );
      });
    },
    restore() {
      window.IntersectionObserver = original;
    },
  };
}

function Shell() {
  return (
    <Sidebar.Provider>
      <AppShell>
        <AppShell.Sidebar>
          <Sidebar aria-label="Main">
            <Sidebar.Header>
              <Sidebar.Trigger />
            </Sidebar.Header>
            <Sidebar.Content>
              <Sidebar.Section>
                <Sidebar.Item href="/home">Home</Sidebar.Item>
                <Sidebar.Item href="/shipments" isCurrent>
                  Shipments
                </Sidebar.Item>
              </Sidebar.Section>
            </Sidebar.Content>
          </Sidebar>
        </AppShell.Sidebar>
        <AppShell.TopBar>
          <AppShell.TopBarStart>
            <Sidebar.Trigger aria-label="Menu" />
          </AppShell.TopBarStart>
          <AppShell.TopBarEnd>
            <button>Help</button>
          </AppShell.TopBarEnd>
        </AppShell.TopBar>
        <AppShell.Main>
          <h1>Shipments</h1>
          <a href="/page">Page link</a>
        </AppShell.Main>
      </AppShell>
    </Sidebar.Provider>
  );
}

describe("<AppShell />", () => {
  let restoreMatchMedia: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    restoreMatchMedia?.();
    vi.useRealTimers();
  });

  describe("docked", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
    });

    it("should have a navigation, banner, and main landmark", () => {
      render(<Shell />);
      expect(
        screen.getByRole("navigation", { name: "Main" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("banner")).toBeInTheDocument();
      expect(screen.getByRole("main")).toBeInTheDocument();
    });

    it("should have a skip link to the page first", async () => {
      const { user } = render(<Shell />);
      await user.tab();
      const skip = screen.getByRole("link", { name: "Skip to content" });
      expect(skip).toHaveFocus();
      expect(skip).toHaveAttribute("href", `#${screen.getByRole("main").id}`);
    });

    it("should dock its sidebar slot by the sidebar's breakpoint", () => {
      render(<Shell />);
      const slot = document.querySelector("[data-open]");
      expect(slot).toHaveAttribute("data-dock-at", "lg");
      expect(slot).toHaveAttribute("data-open", "false");
      expect(slot).toContainElement(screen.getByRole("navigation"));
    });

    it("should leave the sidebar's placement to the slot", () => {
      render(<Shell />);
      // One placement element for the slot, none of the sidebar's own
      expect(document.querySelectorAll("[data-open]")).toHaveLength(1);
    });
  });

  describe("overlay", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(false);
    });

    it("should open the sidebar over an inert page", async () => {
      const { user } = render(<Shell />);
      const menu = screen.getByRole("button", { name: "Menu" });
      await user.click(menu);
      expect(menu).toHaveAttribute("aria-expanded", "true");
      expect(document.querySelector("main")).toHaveAttribute("inert");
      expect(document.querySelector("header")).toHaveAttribute("inert");
      expect(screen.getByRole("navigation")).toContainElement(
        document.activeElement as HTMLElement,
      );
    });

    it("should close on Escape, restoring the page and focus", async () => {
      const { user } = render(<Shell />);
      const menu = screen.getByRole("button", { name: "Menu" });
      await user.click(menu);
      await user.keyboard("{Escape}");
      expect(menu).toHaveAttribute("aria-expanded", "false");
      expect(menu).toHaveFocus();
      expect(document.querySelector("main")).not.toHaveAttribute("inert");
      expect(
        screen.getByRole("link", { name: "Page link" }),
      ).toBeInTheDocument();
    });

    it("should close from the scrim", async () => {
      const { user } = render(<Shell />);
      await user.click(screen.getByRole("button", { name: "Menu" }));
      await user.click(
        document.querySelector("[class*='scrim']") as HTMLElement,
      );
      expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    });
  });

  describe("top bar hooks", () => {
    let observer: ReturnType<typeof mockObserver>;

    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
      observer = mockObserver();
    });

    afterEach(() => {
      observer.restore();
    });

    /** A page header of an app's own, handing off as the docs' recipe does. */
    function HandOffHeader() {
      const titleRef = useRef<HTMLHeadingElement>(null);
      const isUnder = useIsUnderTopBar(titleRef);
      const { titleSlot, actionsSlot } = useAppShellTopBar();
      const hasActionsInBar = isUnder && Boolean(actionsSlot);
      return (
        <div>
          <h1 ref={titleRef}>Shipments</h1>
          <output>{isUnder ? "under" : "clear"}</output>
          <div inert={hasActionsInBar}>
            <button>Buy label</button>
          </div>
          {isUnder &&
            titleSlot &&
            createPortal(<span>Shipments</span>, titleSlot)}
          {hasActionsInBar &&
            actionsSlot &&
            createPortal(<button>Buy label</button>, actionsSlot)}
        </div>
      );
    }

    function Page() {
      return (
        <AppShell>
          <AppShell.TopBar>
            <AppShell.TopBarStart>
              <span>Logo</span>
            </AppShell.TopBarStart>
            <AppShell.TopBarEnd>
              <button>Help</button>
            </AppShell.TopBarEnd>
          </AppShell.TopBar>
          <AppShell.Main>
            <HandOffHeader />
          </AppShell.Main>
        </AppShell>
      );
    }

    it("should tell when an element has scrolled under the top bar", () => {
      render(<Page />);
      expect(screen.getByRole("status")).toHaveTextContent("clear");
      observer.scrollUnder(true);
      expect(screen.getByRole("status")).toHaveTextContent("under");
      observer.scrollUnder(false);
      expect(screen.getByRole("status")).toHaveTextContent("clear");
    });

    it("should offer slots in the top bar for the page's content", () => {
      render(<Page />);
      const banner = screen.getByRole("banner");
      expect(banner).not.toHaveTextContent("Shipments");

      observer.scrollUnder(true);
      // After the bar's start, before its end
      expect(banner).toHaveTextContent(/^LogoShipmentsBuy labelHelp$/);
      // Found once, in the top bar, as the page's copy is inert (which jsdom's
      // role queries don't follow, so it's checked by its attribute)
      const [inBar, inPage] = [
        within(banner).getByRole("button", { name: "Buy label" }),
        within(screen.getByRole("main")).getByText("Buy label"),
      ];
      expect(inBar).toBeInTheDocument();
      expect(inPage.parentElement).toHaveAttribute("inert");
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

      observer.scrollUnder(false);
      expect(banner).not.toHaveTextContent("Shipments");
      expect(inPage.parentElement).not.toHaveAttribute("inert");
    });

    it("should throw outside an AppShell", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      function Orphan() {
        useAppShellTopBar();
        return null;
      }
      expect(() => render(<Orphan />)).toThrow(/within an AppShell/);
    });
  });

  describe("focused", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
    });

    it("should have a named back button and a side panel", async () => {
      const onPress = vi.fn();
      const { user } = render(
        <AppShell>
          <AppShell.TopBar>
            <AppShell.TopBarStart>
              <AppShell.BackButton
                onPress={onPress}
                aria-label="Back to shipments"
              />
            </AppShell.TopBarStart>
          </AppShell.TopBar>
          <AppShell.Main>
            <AppShell.FocusedLayout>
              <AppShell.FocusedContent>Steps</AppShell.FocusedContent>
              <AppShell.SidePanel aria-label="Summary">
                Summary
              </AppShell.SidePanel>
            </AppShell.FocusedLayout>
          </AppShell.Main>
        </AppShell>,
      );
      await user.click(
        screen.getByRole("button", { name: "Back to shipments" }),
      );
      expect(onPress).toHaveBeenCalled();
      expect(
        screen.getByRole("complementary", { name: "Summary" }),
      ).toBeInTheDocument();
      expect(screen.queryByRole("navigation")).toBeNull();
    });

    it("should link the back button where it has an href", () => {
      render(
        <AppShell>
          <AppShell.TopBar>
            <AppShell.TopBarStart>
              <AppShell.BackButton href="/shipments" />
            </AppShell.TopBarStart>
          </AppShell.TopBar>
        </AppShell>,
      );
      expect(screen.getByRole("link", { name: "Back" })).toHaveAttribute(
        "href",
        "/shipments",
      );
    });
  });

  describe("custom sidebar slot", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
    });

    it("should hold any element, docked, without a sidebar provider", () => {
      render(
        <AppShell>
          <AppShell.Sidebar>
            <nav aria-label="Workspaces">
              <a href="/a">Workspace A</a>
            </nav>
          </AppShell.Sidebar>
          <AppShell.Main>Page</AppShell.Main>
        </AppShell>,
      );
      expect(
        screen.getByRole("navigation", { name: "Workspaces" }).parentElement,
      ).toBeTruthy();
      expect(document.querySelector("[data-dock-at='xs']")).toHaveAttribute(
        "data-open",
        "false",
      );
      expect(
        screen.getByRole("link", { name: "Workspace A" }),
      ).toBeInTheDocument();
    });
  });
});
