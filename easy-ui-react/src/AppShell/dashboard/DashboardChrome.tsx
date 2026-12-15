import HelpIcon from "@easypost/easy-ui-icons/Help";
import SettingsIcon from "@easypost/easy-ui-icons/Settings";
import React, { ReactNode } from "react";
import { IconButton } from "../../IconButton";
import { Menu } from "../../Menu";
import { Sidebar, useSidebar } from "../../Sidebar";
import { UnstyledButton } from "../../UnstyledButton";
import { EasyPostMark } from "../../utilities/EasyPostMark";

import styles from "../AppShellStories.module.scss";

/*
 * The dashboard's own pieces for the top bar, shared by the AppShell stories
 * and its example dashboard. For stories only.
 */

/**
 * Help, settings, and the account menu, at the top bar's end. When a page
 * hands its actions up to the bar, a short rule sits between them and these.
 */
export function DashboardMenus() {
  return (
    <div className={styles.dashboardMenus}>
      <Menu>
        <Menu.Trigger>
          <IconButton
            icon={HelpIcon}
            accessibilityLabel="Help"
            variant="ghost"
            size="sm"
            color="support"
          />
        </Menu.Trigger>
        <Menu.Overlay placement="bottom right" onAction={() => {}}>
          <Menu.Item key="docs" href="#docs">
            Documentation
          </Menu.Item>
          <Menu.Item key="support" href="#support">
            Contact Support
          </Menu.Item>
        </Menu.Overlay>
      </Menu>
      <Menu>
        <Menu.Trigger>
          <IconButton
            icon={SettingsIcon}
            accessibilityLabel="Settings"
            variant="ghost"
            size="sm"
            color="support"
          />
        </Menu.Trigger>
        <Menu.Overlay placement="bottom right" onAction={() => {}}>
          <Menu.Section title="Settings">
            <Menu.Item key="account" href="#settings/administration">
              Account
            </Menu.Item>
            <Menu.Item key="sub-accounts" href="#sub-accounts/acme">
              Sub-accounts
            </Menu.Item>
          </Menu.Section>
        </Menu.Overlay>
      </Menu>
      <Menu>
        <Menu.Trigger>
          <UnstyledButton className={styles.avatar} aria-label="Account menu">
            <span aria-hidden="true">S</span>
          </UnstyledButton>
        </Menu.Trigger>
        <Menu.Overlay placement="bottom right" onAction={() => {}}>
          <Menu.Section title="stephen@example.com">
            <Menu.Item key="user">User settings</Menu.Item>
            <Menu.Item key="log-out">Log out</Menu.Item>
          </Menu.Section>
        </Menu.Overlay>
      </Menu>
    </div>
  );
}

/**
 * The sidebar button, and from md up the product's mark, at the top bar's start, where the
 * sidebar opens over the page rather than docking
 */
export function TopBarBrand({
  href,
  label,
  mark = <EasyPostMark />,
}: {
  href: string;
  label: string;
  /** The product's mark, to match its sidebar's logo */
  mark?: ReactNode;
}) {
  // Docked, the sidebar has its own trigger, unless it's hidden away
  const { state } = useSidebar();
  if (state === "expanded" || state === "rail") {
    return null;
  }
  return (
    <div className={styles.topBarBrand}>
      <Sidebar.Trigger />
      <a href={href} className={styles.topBarMark} aria-label={label}>
        {mark}
      </a>
    </div>
  );
}
