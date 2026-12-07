import LocalShippingIcon from "@easypost/easy-ui-icons/LocalShipping";
import { screen } from "@testing-library/react";
import React, { ComponentProps } from "react";
import { vi } from "vitest";
import {
  mockGetComputedStyle,
  mockIntersectionObserver,
  render,
  userClick,
} from "../utilities/test";
import { getResponsiveDesignToken } from "../utilities/css";
import { TabNav } from "./TabNav";

describe("<TabNav />", () => {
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

  it("should render an accessible TabNav", () => {
    render(
      <TabNav aria-label="Test">
        <TabNav.Item href="#tab-1" isCurrentPage>
          Tab 1
        </TabNav.Item>
        <TabNav.Item href="#tab-2">Tab 2</TabNav.Item>
      </TabNav>,
    );
    expect(
      screen.getByRole("navigation", { name: "Test" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tab 1" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tab 1" })).toHaveAttribute(
      "href",
      "#tab-1",
    );
    expect(screen.getByRole("link", { name: "Tab 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Tab 2" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("should render an icon before the label", () => {
    render(
      <TabNav aria-label="Test">
        <TabNav.Item href="#tab-1" icon={LocalShippingIcon} isCurrentPage>
          Tab 1
        </TabNav.Item>
      </TabNav>,
    );
    const link = screen.getByRole("link", { name: "Tab 1" });
    expect(link.querySelector("svg")).toBeInTheDocument();
  });

  it("should apply padding tokens", () => {
    render(
      <TabNav aria-label="Test" padding="2" paddingX="1">
        <TabNav.Item href="#tab-1">Tab 1</TabNav.Item>
      </TabNav>,
    );
    expect(
      screen.getByRole("list").closest('[style*="--ezui-c-tab-nav-padding"]'),
    ).toHaveCustomProperties({
      ...getResponsiveDesignToken("tab-nav", "padding-left", "space", "1"),
      ...getResponsiveDesignToken("tab-nav", "padding-right", "space", "1"),
      ...getResponsiveDesignToken("tab-nav", "padding-top", "space", "2"),
      ...getResponsiveDesignToken("tab-nav", "padding-bottom", "space", "2"),
    });
  });

  it("should bleed the bar so flush end tabs keep their focus rings", () => {
    render(
      <TabNav aria-label="Test" paddingX={{ xs: "0", sm: "0.25", md: "2" }}>
        <TabNav.Item href="#tab-1">Tab 1</TabNav.Item>
      </TabNav>,
    );
    expect(
      screen.getByRole("list").closest('[style*="--ezui-c-tab-nav-padding"]'),
    ).toHaveCustomProperties({
      "--ezui-c-tab-nav-bleed-xs": "var(--ezui-space-0-5)",
      "--ezui-c-tab-nav-bleed-sm":
        "calc(var(--ezui-space-0-5) - var(--ezui-space-0-25))",
      "--ezui-c-tab-nav-bleed-md": "0px",
    });
  });

  it("should not bleed the bar by default", () => {
    render(
      <TabNav aria-label="Test">
        <TabNav.Item href="#tab-1">Tab 1</TabNav.Item>
      </TabNav>,
    );
    expect(
      screen.getByRole("list").closest('[style*="--ezui-c-tab-nav-bleed"]'),
    ).toBeNull();
  });

  it("should render pointer-only scroll buttons that scroll the bar", () => {
    const { container } = render(
      <TabNav aria-label="Test">
        <TabNav.Item href="#tab-1">Tab 1</TabNav.Item>
      </TabNav>,
    );
    const nav = screen.getByRole("navigation");
    nav.scrollBy = vi.fn();
    const buttons = container.querySelectorAll<HTMLButtonElement>(
      'button[aria-hidden="true"]',
    );
    expect(buttons).toHaveLength(2);
    buttons.forEach((button) => {
      expect(button).toHaveAttribute("tabindex", "-1");
    });
    buttons[0].click();
    buttons[1].click();
    expect(nav.scrollBy).toHaveBeenCalledTimes(2);
  });

  it("should render custom links", async () => {
    const onClick = vi.fn();
    const { user } = render(
      <TabNav aria-label="Test">
        <TabNav.Item as={ButtonLink} isCurrentPage onClick={onClick}>
          Tab 1
        </TabNav.Item>
        <TabNav.Item as={ButtonLink} onClick={onClick}>
          Tab 2
        </TabNav.Item>
      </TabNav>,
    );
    expect(screen.getByRole("button", { name: "Tab 1" })).toBeInTheDocument();
    await userClick(user, screen.getByRole("button", { name: "Tab 1" }));
    expect(onClick).toBeCalled();
  });
});

function ButtonLink(props: ComponentProps<"button">) {
  return <button {...props} />;
}
