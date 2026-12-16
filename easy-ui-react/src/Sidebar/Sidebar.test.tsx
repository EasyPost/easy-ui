import tokens from "@easypost/easy-ui-tokens/js/tokens";
import HomeIcon from "@easypost/easy-ui-icons/Home";
import LocalShippingIcon from "@easypost/easy-ui-icons/LocalShipping";
import { act, screen, within } from "@testing-library/react";
import React, { ReactNode, useState } from "react";
import { vi } from "vitest";
import { mockMatchMedia, render } from "../utilities/test";
import { DOCK_BREAKPOINTS } from "./SidebarProvider";
import {
  Sidebar,
  SidebarProviderProps,
  useSidebar,
  useSidebarViews,
  useStoredSidebarCollapsed,
} from "./index";

/** Docked, or not, as a screen wider or narrower than `lg` would have it. */
function setScreen(isWide: boolean) {
  return mockMatchMedia({
    getMatches: (query) =>
      query.includes("min-width") ? isWide : query.includes("reduce"),
  });
}

function Nav(
  props: Omit<SidebarProviderProps, "children"> & { children?: ReactNode },
) {
  const { children, ...providerProps } = props;
  return (
    <Sidebar.Provider {...providerProps}>
      <Sidebar aria-label="Main">
        <Sidebar.Header>
          <Sidebar.Trigger />
        </Sidebar.Header>
        <Sidebar.Content>
          <Sidebar.Section title="Shipping">
            <Sidebar.Item href="/home" icon={HomeIcon}>
              Home
            </Sidebar.Item>
            <Sidebar.Item href="/shipments" icon={LocalShippingIcon} isCurrent>
              Shipments
            </Sidebar.Item>
            <Sidebar.Group label="Reports">
              <Sidebar.Item href="/usage">Usage</Sidebar.Item>
              <Sidebar.Group label="Carriers">
                <Sidebar.Group label="Performance">
                  <Sidebar.Item href="/on-time">On-time</Sidebar.Item>
                </Sidebar.Group>
              </Sidebar.Group>
            </Sidebar.Group>
          </Sidebar.Section>
          {children}
        </Sidebar.Content>
      </Sidebar>
      <main>
        <Sidebar.Trigger aria-label="Menu" />
        <Sidebar.Trigger hideWhenDocked aria-label="Docked menu" />
        <a href="/page">Page link</a>
      </main>
    </Sidebar.Provider>
  );
}

/** Says which blocks a custom part would show, by `isRailShown`. */
function RailProbe() {
  const { isRailShown } = useSidebar();
  return <li>{isRailShown ? "Rail blocks" : "Full blocks"}</li>;
}

/** The page's menu button. */
function menuButton() {
  return screen.getByRole("button", { name: "Menu" });
}

describe("<Sidebar />", () => {
  let restoreMatchMedia: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    restoreMatchMedia?.();
    vi.useRealTimers();
  });

  describe("expanded", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
    });

    it("should be a labelled navigation landmark", () => {
      render(<Nav />);
      expect(
        screen.getByRole("navigation", { name: "Main" }),
      ).toBeInTheDocument();
    });

    it("should wrap long labels only when asked", () => {
      const { unmount } = render(
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Content />
          </Sidebar>
        </Sidebar.Provider>,
      );
      expect(screen.getByRole("navigation")).toHaveAttribute(
        "data-wrap-labels",
        "false",
      );
      unmount();
      render(
        <Sidebar.Provider>
          <Sidebar wrapLabels>
            <Sidebar.Content />
          </Sidebar>
        </Sidebar.Provider>,
      );
      expect(screen.getByRole("navigation")).toHaveAttribute(
        "data-wrap-labels",
        "true",
      );
    });

    it("should mark the current item as the current page", () => {
      render(<Nav />);
      expect(screen.getByRole("link", { name: "Shipments" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
        "aria-current",
      );
    });

    it("should name a section by its title, with its icon left out", () => {
      render(
        <Nav>
          <Sidebar.Section title="Guides" icon={HomeIcon}>
            <Sidebar.Item href="/quickstart">Quickstart</Sidebar.Item>
          </Sidebar.Section>
        </Nav>,
      );
      const section = screen.getByRole("group", { name: "Guides" });
      expect(section.querySelector("svg")?.closest("[aria-hidden]")).not.toBe(
        null,
      );
    });

    describe("one group open at a time, from controlled groups", () => {
      function OneOpenNav() {
        const [openGroup, setOpenGroup] = useState<string | null>(null);
        const exclusive = (key: string) => ({
          isExpanded: openGroup === key,
          onExpandedChange: (isOpen: boolean) =>
            setOpenGroup(isOpen ? key : null),
        });
        return (
          <Nav>
            <Sidebar.Section title="Groups">
              <Sidebar.Group label="Carriers" {...exclusive("carriers")}>
                <Sidebar.Item href="/usps">USPS</Sidebar.Item>
              </Sidebar.Group>
              <Sidebar.Group label="Insights" {...exclusive("insights")}>
                <Sidebar.Item href="/usage" isCurrent>
                  Usage
                </Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Section>
          </Nav>
        );
      }

      it("should open the current page's group through onExpandedChange, then shut it as another opens", async () => {
        const { user } = render(<OneOpenNav />);
        const carriers = screen.getByRole("button", { name: "Carriers" });
        const insights = screen.getByRole("button", { name: "Insights" });
        expect(insights).toHaveAttribute("aria-expanded", "true");
        expect(carriers).toHaveAttribute("aria-expanded", "false");
        await user.click(carriers);
        expect(carriers).toHaveAttribute("aria-expanded", "true");
        expect(insights).toHaveAttribute("aria-expanded", "false");
      });
    });

    describe("a group with a page of its own", () => {
      function LinkedNav({
        isCurrent = false,
        expandOnPress,
      }: {
        isCurrent?: boolean;
        expandOnPress?: boolean;
      }) {
        return (
          <Nav>
            <Sidebar.Section title="Linked">
              <Sidebar.Group
                label="Carriers"
                href="/carriers"
                isCurrent={isCurrent}
                expandOnPress={expandOnPress}
              >
                <Sidebar.Item href="/usps">USPS</Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Section>
          </Nav>
        );
      }

      it("should be a link and a separate toggle, both named by its label", () => {
        render(<LinkedNav />);
        expect(screen.getByRole("link", { name: "Carriers" })).toHaveAttribute(
          "href",
          "/carriers",
        );
        expect(
          screen.getByRole("button", { name: "Carriers" }),
        ).toHaveAttribute("aria-expanded", "false");
      });

      it("should open and shut from its toggle alone", async () => {
        const { user } = render(<LinkedNav />);
        const toggle = screen.getByRole("button", { name: "Carriers" });
        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByRole("link", { name: "USPS" })).toBeVisible();
        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "false");
      });

      it("should open as its link is followed", async () => {
        const { user } = render(<LinkedNav />);
        await user.click(screen.getByRole("link", { name: "Carriers" }));
        expect(
          screen.getByRole("button", { name: "Carriers" }),
        ).toHaveAttribute("aria-expanded", "true");
      });

      it("should only go to its page with expandOnPress={false}", async () => {
        const handlePress = vi.fn();
        const { user } = render(
          <Nav>
            <Sidebar.Section title="Linked">
              <Sidebar.Group
                label="Carriers"
                href="/carriers"
                onPress={handlePress}
                expandOnPress={false}
              >
                <Sidebar.Item href="/usps">USPS</Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Section>
          </Nav>,
        );
        await user.click(screen.getByRole("link", { name: "Carriers" }));
        expect(handlePress).toHaveBeenCalledTimes(1);
        const toggle = screen.getByRole("button", { name: "Carriers" });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
      });

      it("should stay shut as its own page becomes current with expandOnPress={false}", () => {
        render(<LinkedNav isCurrent expandOnPress={false} />);
        expect(screen.getByRole("link", { name: "Carriers" })).toHaveAttribute(
          "aria-current",
          "page",
        );
        expect(
          screen.getByRole("button", { name: "Carriers" }),
        ).toHaveAttribute("aria-expanded", "false");
      });

      it("should mark its own page as current and open to show it", () => {
        render(<LinkedNav isCurrent />);
        expect(screen.getByRole("link", { name: "Carriers" })).toHaveAttribute(
          "aria-current",
          "page",
        );
        expect(
          screen.getByRole("button", { name: "Carriers" }),
        ).toHaveAttribute("aria-expanded", "true");
      });
    });

    it("should read a badge after its item's label", () => {
      render(
        <Nav>
          <Sidebar.Section title="More">
            <Sidebar.Item
              href="/claims"
              badge={
                <Sidebar.Badge variant="alert" aria-label="2 need attention">
                  2
                </Sidebar.Badge>
              }
            >
              Claims
            </Sidebar.Item>
            <Sidebar.Item
              href="/inbox"
              badge={<Sidebar.Badge aria-label="Unread" />}
            >
              Inbox
            </Sidebar.Item>
            <Sidebar.Item href="/new" badge={<Sidebar.Badge>3</Sidebar.Badge>}>
              Returns
            </Sidebar.Item>
          </Sidebar.Section>
        </Nav>,
      );
      expect(
        screen.getByRole("link", { name: /^Claims ?, 2 need attention$/ }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /^Inbox ?, Unread$/ }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /^Returns ?, 3$/ }),
      ).toBeInTheDocument();
    });

    it("should name a section's group by its title", () => {
      render(<Nav />);
      expect(
        screen.getByRole("group", { name: "Shipping" }),
      ).toBeInTheDocument();
    });

    it("should open and shut groups from the keyboard, to any depth", async () => {
      const { user } = render(<Nav />);
      const reports = screen.getByRole("button", { name: "Reports" });
      expect(reports).toHaveAttribute("aria-expanded", "false");

      reports.focus();
      await user.keyboard("{Enter}");
      expect(reports).toHaveAttribute("aria-expanded", "true");

      await user.click(screen.getByRole("button", { name: "Carriers" }));
      await user.click(screen.getByRole("button", { name: "Performance" }));
      expect(screen.getByRole("link", { name: "On-time" })).toBeInTheDocument();

      await user.keyboard("{Enter}");
      expect(
        screen.getByRole("button", { name: "Performance" }),
      ).toHaveAttribute("aria-expanded", "false");
    });

    it("should open the groups holding the current item", () => {
      render(
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Content>
              <Sidebar.Section>
                <Sidebar.Group label="Reports">
                  <Sidebar.Group label="Carriers">
                    <Sidebar.Item href="/on-time" isCurrent>
                      On-time
                    </Sidebar.Item>
                  </Sidebar.Group>
                </Sidebar.Group>
              </Sidebar.Section>
            </Sidebar.Content>
          </Sidebar>
        </Sidebar.Provider>,
      );
      expect(screen.getByRole("button", { name: "Reports" })).toHaveAttribute(
        "aria-expanded",
        "true",
      );
      expect(screen.getByRole("button", { name: "Carriers" })).toHaveAttribute(
        "aria-expanded",
        "true",
      );
    });

    it("should let a group holding the current item be shut", async () => {
      const { user } = render(
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Content>
              <Sidebar.Section>
                <Sidebar.Group label="Reports">
                  <Sidebar.Item href="/usage" isCurrent>
                    Usage
                  </Sidebar.Item>
                </Sidebar.Group>
              </Sidebar.Section>
            </Sidebar.Content>
          </Sidebar>
        </Sidebar.Provider>,
      );
      const reports = screen.getByRole("button", { name: "Reports" });
      await user.click(reports);
      expect(reports).toHaveAttribute("aria-expanded", "false");
    });

    it("should report its state on the trigger, and narrow to the rail", async () => {
      const onCollapsedChange = vi.fn();
      const { user } = render(<Nav onCollapsedChange={onCollapsedChange} />);
      const trigger = screen.getByRole("button", { name: "Collapse sidebar" });
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(trigger).toHaveAttribute(
        "aria-controls",
        screen.getByRole("navigation").id,
      );

      await user.click(trigger);
      expect(onCollapsedChange).toHaveBeenCalledWith(true);
      const expand = screen.getByRole("button", { name: "Expand sidebar" });
      expect(expand).toHaveAttribute("aria-expanded", "false");
      expect(screen.getByRole("navigation")).toHaveAttribute(
        "data-state",
        "rail",
      );
    });

    it("should stay at full width when it doesn't collapse", async () => {
      const onCollapsedChange = vi.fn();
      const { user } = render(
        <Nav
          collapsible="none"
          defaultCollapsed
          onCollapsedChange={onCollapsedChange}
        />,
      );
      const navigation = screen.getByRole("navigation");
      expect(navigation).toHaveAttribute("data-state", "expanded");

      // Docked, its triggers are hidden; one pressed anyway does nothing
      expect(
        screen.queryByRole("button", { name: "Collapse sidebar" }),
      ).not.toBeInTheDocument();
      await user.click(screen.getByLabelText("Menu"));
      expect(onCollapsedChange).not.toHaveBeenCalled();
      expect(navigation).toHaveAttribute("data-state", "expanded");
    });

    it("should hide away when it collapses that way", async () => {
      const onCollapsedChange = vi.fn();
      const { user } = render(
        <Nav collapsible="hidden" onCollapsedChange={onCollapsedChange} />,
      );
      const navigation = screen.getByRole("navigation");
      await user.click(screen.getByRole("button", { name: "Hide sidebar" }));
      expect(onCollapsedChange).toHaveBeenCalledWith(true);
      expect(navigation).toHaveAttribute("data-state", "hidden");
      expect(navigation).toHaveAttribute("data-rail", "false");

      // Hidden, the sidebar's own trigger can't be reached, but it's named
      // for what it would do
      expect(screen.getByLabelText("Show sidebar")).toHaveAttribute(
        "aria-expanded",
        "false",
      );

      // A trigger in the top bar, marked hideWhenDocked, brings it back
      await user.click(screen.getByLabelText("Docked menu"));
      expect(navigation).toHaveAttribute("data-state", "expanded");
    });

    it("should hide a trigger marked hideWhenDocked where it's docked", () => {
      render(<Nav />);
      // jsdom applies every media query's rules, so this checks the attribute
      // the docked rule keys on rather than the rule itself
      expect(screen.getByLabelText("Docked menu")).toHaveAttribute(
        "data-dock-at",
        "lg",
      );
    });
  });

  describe("rail", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
    });

    it("should keep icon-only items named", () => {
      render(<Nav defaultCollapsed />);
      expect(screen.getByRole("navigation")).toHaveAttribute(
        "data-state",
        "rail",
      );
      expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: "Shipments" }),
      ).toBeInTheDocument();
    });

    it("should show an item's name in a tooltip on focus", async () => {
      const { user } = render(<Nav defaultCollapsed />);
      await user.tab();
      await user.tab();
      expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
      act(() => {
        vi.runAllTimers();
      });
      expect(screen.getByRole("tooltip")).toHaveTextContent("Home");
    });

    it("should animate a collapse the app makes through its props", async () => {
      function Controlled() {
        const [isCollapsed, setIsCollapsed] = useState(false);
        return (
          <>
            <button onClick={() => setIsCollapsed(!isCollapsed)}>
              Shortcut
            </button>
            <Nav isCollapsed={isCollapsed} onCollapsedChange={setIsCollapsed} />
          </>
        );
      }
      const { user } = render(<Controlled />);
      const navigation = screen.getByRole("navigation");
      expect(navigation).toHaveAttribute("data-animated", "false");
      // Past the first frame, after which a change is the app's, not a
      // stored choice arriving
      act(() => {
        vi.advanceTimersByTime(50);
      });
      await user.click(screen.getByRole("button", { name: "Shortcut" }));
      expect(navigation).toHaveAttribute("data-animated", "true");
    });

    it("should mark a hidden sidebar collapsed, docked or not", () => {
      render(<Nav collapsible="hidden" defaultCollapsed />);
      // Hidden, it's out of the accessibility tree
      const navigation = screen.getByRole("navigation", { hidden: true });
      expect(navigation).toHaveAttribute("data-state", "hidden");
      expect(navigation).toHaveAttribute("data-collapsed", "true");
      expect(navigation).toHaveAttribute("data-rail", "false");
      // The top bar's trigger shows while it's hidden, to bring it back
      expect(screen.getByLabelText("Docked menu")).toHaveAttribute(
        "data-sidebar-hidden",
        "true",
      );
    });

    it("should widen the sidebar and open a group pressed on the rail", async () => {
      const { user } = render(<Nav defaultCollapsed />);
      await user.click(screen.getByRole("button", { name: "Reports" }));
      expect(screen.getByRole("navigation")).toHaveAttribute(
        "data-state",
        "expanded",
      );
      expect(screen.getByRole("button", { name: "Reports" })).toHaveAttribute(
        "aria-expanded",
        "true",
      );
    });
  });

  describe("overlay", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(false);
    });

    it("should open from a trigger and move focus into the sidebar", async () => {
      const { user } = render(<Nav />);
      const menu = menuButton();
      expect(menu).toHaveAttribute("aria-expanded", "false");
      await user.click(menu);
      expect(menu).toHaveAttribute("aria-expanded", "true");
      const nav = screen.getByRole("navigation");
      expect(nav).toHaveAttribute("data-state", "overlay");
      expect(nav).toContainElement(document.activeElement as HTMLElement);
    });

    it("should be at full width over the page, even collapsed to the rail", async () => {
      const { user } = render(
        <Nav defaultCollapsed>
          <Sidebar.Section>
            <RailProbe />
          </Sidebar.Section>
        </Nav>,
      );
      await user.click(menuButton());
      const navigation = screen.getByRole("navigation");
      expect(navigation).toHaveAttribute("data-state", "overlay");
      expect(navigation).toHaveAttribute("data-rail", "false");
      expect(navigation).toHaveAttribute("data-fading", "false");
      expect(screen.getByText("Full blocks")).toBeInTheDocument();
    });

    it("should focus a control in the view that's showing", async () => {
      const { user } = render(
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Views defaultView="ship">
              <Sidebar.View value="account">
                <Sidebar.Content>
                  <Sidebar.Section>
                    <Sidebar.Item href="/home">Home</Sidebar.Item>
                  </Sidebar.Section>
                </Sidebar.Content>
              </Sidebar.View>
              <Sidebar.View value="ship">
                <Sidebar.Content>
                  <Sidebar.Section>
                    <Sidebar.Item href="/orders">Orders</Sidebar.Item>
                  </Sidebar.Section>
                </Sidebar.Content>
              </Sidebar.View>
            </Sidebar.Views>
          </Sidebar>
          <Sidebar.Trigger aria-label="Menu" />
        </Sidebar.Provider>,
      );
      await user.click(menuButton());
      expect(screen.getByRole("link", { name: "Orders" })).toHaveFocus();
    });

    it("should close for an item rendered as an app's own link", async () => {
      const { user } = render(
        <Nav>
          <Sidebar.Section>
            <Sidebar.Item render={<a href="/app-link" />}>
              App link
            </Sidebar.Item>
          </Sidebar.Section>
        </Nav>,
      );
      await user.click(menuButton());
      const link = screen.getByRole("link", { name: "App link" });
      expect(link).not.toHaveAttribute("type");
      await user.click(link);
      expect(menuButton()).toHaveAttribute("aria-expanded", "false");
    });

    it("should hide the page behind it from assistive technology", async () => {
      const { user } = render(<Nav />);
      await user.click(menuButton());
      expect(screen.queryByRole("link", { name: "Page link" })).toBeNull();
      expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    });

    it("should keep Tab inside it", async () => {
      const { user } = render(<Nav />);
      await user.click(menuButton());
      const nav = screen.getByRole("navigation");
      for (let i = 0; i < 6; i++) {
        await user.tab();
        expect(nav).toContainElement(document.activeElement as HTMLElement);
      }
    });

    it("should close on Escape and return focus to the trigger", async () => {
      const { user } = render(<Nav />);
      const menu = menuButton();
      await user.click(menu);
      await user.keyboard("{Escape}");
      expect(menu).toHaveAttribute("aria-expanded", "false");
      expect(menu).toHaveFocus();
      expect(
        screen.getByRole("link", { name: "Page link" }),
      ).toBeInTheDocument();
    });

    it("should close from its scrim", async () => {
      const { user } = render(<Nav />);
      const menu = menuButton();
      await user.click(menu);
      const scrim = document.querySelector("[class*='scrim']") as HTMLElement;
      await user.click(scrim);
      expect(menu).toHaveAttribute("aria-expanded", "false");
      expect(menu).toHaveFocus();
    });

    it("should close when an item's link is followed", async () => {
      const { user } = render(<Nav />);
      const menu = menuButton();
      await user.click(menu);
      await user.click(screen.getByRole("link", { name: "Home" }));
      expect(menu).toHaveAttribute("aria-expanded", "false");
    });

    it("should label its own trigger for closing the menu", async () => {
      const { user } = render(<Nav />);
      await user.click(menuButton());
      const nav = screen.getByRole("navigation");
      expect(
        within(nav).getByRole("button", { name: "Close menu" }),
      ).toHaveAttribute("aria-expanded", "true");
    });

    it("should support a controlled overlay", async () => {
      const onOverlayOpenChange = vi.fn();
      const { user } = render(
        <Nav isOverlayOpen={false} onOverlayOpenChange={onOverlayOpenChange} />,
      );
      await user.click(menuButton());
      expect(onOverlayOpenChange).toHaveBeenCalledWith(true);
      expect(menuButton()).toHaveAttribute("aria-expanded", "false");
    });
  });

  describe("views", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
    });

    function Into() {
      const { showView } = useSidebarViews();
      return (
        <Sidebar.Item onPress={() => showView("ship")}>
          EasyPost Ship
        </Sidebar.Item>
      );
    }

    function Back() {
      const { goBack } = useSidebarViews();
      return <Sidebar.Item onPress={goBack}>Account</Sidebar.Item>;
    }

    function ViewsNav({
      onActiveViewChange,
    }: {
      onActiveViewChange?: (v: string) => void;
    }) {
      return (
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Views onActiveViewChange={onActiveViewChange}>
              <Sidebar.View value="account">
                <Sidebar.Content>
                  <Sidebar.Section>
                    <Sidebar.Item href="/home">Home</Sidebar.Item>
                    <Into />
                  </Sidebar.Section>
                </Sidebar.Content>
              </Sidebar.View>
              <Sidebar.View value="ship">
                <Sidebar.Content>
                  <Sidebar.Section>
                    <Back />
                    <Sidebar.Item href="/orders">Orders</Sidebar.Item>
                  </Sidebar.Section>
                </Sidebar.Content>
              </Sidebar.View>
            </Sidebar.Views>
          </Sidebar>
        </Sidebar.Provider>
      );
    }

    it("should hide inactive views and make them inert", () => {
      render(<ViewsNav />);
      expect(screen.queryByRole("link", { name: "Orders" })).toBeNull();
      const orders = screen.getByText("Orders").closest("[data-view-position]");
      expect(orders).toHaveAttribute("inert");
      expect(orders).toHaveAttribute("aria-hidden", "true");
    });

    it("should start its back history over when the view changes from outside", async () => {
      function GoBackState() {
        const { canGoBack } = useSidebarViews();
        return <li>{canGoBack ? "Can go back" : "At the start"}</li>;
      }
      function Controlled() {
        const [view, setView] = useState("account");
        return (
          <Sidebar.Provider>
            <button onClick={() => setView("account")}>Reset</button>
            <Sidebar>
              <Sidebar.Views activeView={view} onActiveViewChange={setView}>
                <Sidebar.View value="account">
                  <Sidebar.Content>
                    <Sidebar.Section>
                      <Into />
                      <GoBackState />
                    </Sidebar.Section>
                  </Sidebar.Content>
                </Sidebar.View>
                <Sidebar.View value="ship">
                  <Sidebar.Content>
                    <Sidebar.Section>
                      <Back />
                    </Sidebar.Section>
                  </Sidebar.Content>
                </Sidebar.View>
              </Sidebar.Views>
            </Sidebar>
          </Sidebar.Provider>
        );
      }
      const { user } = render(<Controlled />);
      await user.click(screen.getByRole("button", { name: "EasyPost Ship" }));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      expect(screen.getByText("At the start")).toBeInTheDocument();
    });

    it("should move focus into a view and back to its opener", async () => {
      const onActiveViewChange = vi.fn();
      const { user } = render(
        <ViewsNav onActiveViewChange={onActiveViewChange} />,
      );
      const into = screen.getByRole("button", { name: "EasyPost Ship" });
      await user.click(into);
      expect(onActiveViewChange).toHaveBeenCalledWith("ship");
      expect(screen.getByRole("button", { name: "Account" })).toHaveFocus();
      expect(screen.queryByRole("link", { name: "Home" })).toBeNull();

      await user.keyboard("{Enter}");
      expect(onActiveViewChange).toHaveBeenLastCalledWith("account");
      expect(
        screen.getByRole("button", { name: "EasyPost Ship" }),
      ).toHaveFocus();
    });
  });

  describe("composition", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
    });

    it("should render an item through the app's own element", () => {
      function AppLink(props: Record<string, unknown>) {
        return <a {...props} data-app-link="" />;
      }
      render(
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Section>
              <Sidebar.Item render={<AppLink href="/orders" />} isCurrent>
                Orders
              </Sidebar.Item>
            </Sidebar.Section>
          </Sidebar>
        </Sidebar.Provider>,
      );
      const link = screen.getByRole("link", { name: "Orders" });
      expect(link).toHaveAttribute("data-app-link");
      expect(link).toHaveAttribute("href", "/orders");
      expect(link).toHaveAttribute("aria-current", "page");
    });

    it("should let custom parts read and toggle the state", async () => {
      function RailSwitch() {
        const { state, setCollapsed, isCollapsed } = useSidebar();
        return (
          <button onClick={() => setCollapsed(!isCollapsed)}>
            State is {state}
          </button>
        );
      }
      const { user } = render(
        <Sidebar.Provider>
          <Sidebar>
            <RailSwitch />
          </Sidebar>
        </Sidebar.Provider>,
      );
      await user.click(
        screen.getByRole("button", { name: "State is expanded" }),
      );
      expect(
        screen.getByRole("button", { name: "State is rail" }),
      ).toBeInTheDocument();
    });

    it("should scroll an item into view by its id", async () => {
      const scrollIntoView = vi.fn();
      Element.prototype.scrollIntoView = scrollIntoView;
      function Scroller() {
        const { scrollToItem } = useSidebar();
        return (
          <button
            onClick={() =>
              scrollToItem("usage", { align: "center", behavior: "smooth" })
            }
          >
            Scroll
          </button>
        );
      }
      const { user } = render(
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Section>
              <Sidebar.Item id="usage" href="/usage">
                Usage
              </Sidebar.Item>
            </Sidebar.Section>
            <Scroller />
          </Sidebar>
        </Sidebar.Provider>,
      );
      await user.click(screen.getByRole("button", { name: "Scroll" }));
      // Reduced motion is preferred in this test's screen, so it doesn't animate
      expect(scrollIntoView).toHaveBeenCalledWith({
        block: "center",
        inline: "nearest",
        behavior: "auto",
      });
    });

    it("should throw for useSidebar outside a provider", () => {
      function Orphan() {
        useSidebar();
        return null;
      }
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() => render(<Orphan />)).toThrow(/Sidebar.Provider/);
      error.mockRestore();
    });
  });

  describe("useStoredSidebarCollapsed", () => {
    beforeEach(() => {
      restoreMatchMedia = setScreen(true);
    });

    it("should remember the collapse in the storage given", async () => {
      const store = new Map<string, string>();
      const storage = {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      };
      function Stored() {
        const [isCollapsed, setCollapsed] = useStoredSidebarCollapsed(
          "test-rail",
          storage,
        );
        return (
          <Nav isCollapsed={isCollapsed} onCollapsedChange={setCollapsed} />
        );
      }
      const { user } = render(<Stored />);
      await user.click(
        screen.getByRole("button", { name: "Collapse sidebar" }),
      );
      expect(store.get("test-rail")).toBe("collapsed");
      expect(screen.getByRole("navigation")).toHaveAttribute(
        "data-state",
        "rail",
      );
    });
  });

  it("should keep its breakpoints in step with the tokens", () => {
    for (const [name, value] of Object.entries(DOCK_BREAKPOINTS)) {
      expect(tokens[`breakpoint.${name}` as keyof typeof tokens]).toBe(value);
    }
  });
});
