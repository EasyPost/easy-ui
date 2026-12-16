// @vitest-environment node
import HomeIcon from "@easypost/easy-ui-icons/Home";
import React from "react";
import { renderToString } from "react-dom/server";
import { vi } from "vitest";
import { Sidebar } from "../Sidebar";
import { AppShell } from "./index";

function Shell({ isCollapsed }: { isCollapsed: boolean }) {
  return (
    <Sidebar.Provider isCollapsed={isCollapsed}>
      <AppShell>
        <AppShell.Sidebar>
          <Sidebar aria-label="Main">
            <Sidebar.Content>
              <Sidebar.Item href="/home" icon={HomeIcon} isCurrent>
                Home
              </Sidebar.Item>
            </Sidebar.Content>
          </Sidebar>
        </AppShell.Sidebar>
        <AppShell.TopBar>
          <AppShell.TopBarStart>
            <Sidebar.Trigger />
          </AppShell.TopBarStart>
        </AppShell.TopBar>
        <AppShell.Main>Page</AppShell.Main>
      </AppShell>
    </Sidebar.Provider>
  );
}

describe("<AppShell /> on the server", () => {
  it("should render without a window, and without warnings", () => {
    expect(typeof window).toBe("undefined");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const html = renderToString(<Shell isCollapsed={false} />);
    expect(html).toContain('aria-label="Main"');
    expect(html).toContain("<main");
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    error.mockRestore();
    warn.mockRestore();
  });

  it("should render a collapsed sidebar collapsed, for CSS to size its column", () => {
    const html = renderToString(<Shell isCollapsed />);
    expect(html).toMatch(/<nav[^>]*data-rail="true"/);
    expect(html).toMatch(/<nav[^>]*data-collapsed="true"/);
  });
});
