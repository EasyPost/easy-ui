import HelpIcon from "@easypost/easy-ui-icons/Help";
import SettingsIcon from "@easypost/easy-ui-icons/Settings";
import React, { ReactElement, ReactNode, Ref, cloneElement } from "react";
import { mergeProps, mergeRefs } from "react-aria";
import { Icon } from "../../Icon";
import { IconButton } from "../../IconButton";
import { Menu } from "../../Menu";
import { Sidebar, useSidebar } from "../../Sidebar";
import { DOCK_BREAKPOINTS } from "../../Sidebar/SidebarProvider";
import { Tooltip } from "../../Tooltip";
import { UnstyledButton } from "../../UnstyledButton";
import { EasyPostMark } from "../../utilities/EasyPostMark";
import { useMediaQuery } from "../../utilities/useMediaQuery";

import styles from "../AppShellStories.module.scss";

/*
 * The dashboard's own pieces for the top bar, shared by the AppShell stories
 * and its example dashboard. For stories only.
 */

type Forwarded = Record<string, unknown> & {
  children: ReactElement;
  ref?: Ref<HTMLElement>;
};

/**
 * A menu's trigger with a tooltip naming it, as for an icon-only button.
 * `Tooltip` and `Menu.Trigger` each set the trigger's ref and props, so each
 * hands them to a part of its own here, and the last puts both on the button.
 */
function MenuTriggerWithTooltip({
  tooltip,
  children,
}: {
  tooltip: string;
  children: ReactElement;
}) {
  return (
    <Tooltip content={tooltip} placement="bottom">
      <FromTooltip>{children}</FromTooltip>
    </Tooltip>
  );
}

function FromTooltip({ children, ref, ...tooltipProps }: Forwarded) {
  return (
    <Menu.Trigger>
      <FromMenu tooltipProps={tooltipProps} tooltipRef={ref}>
        {children}
      </FromMenu>
    </Menu.Trigger>
  );
}

function FromMenu({
  children,
  ref,
  tooltipProps,
  tooltipRef,
  ...menuProps
}: Forwarded & {
  tooltipProps: Record<string, unknown>;
  tooltipRef?: Ref<HTMLElement>;
}) {
  return cloneElement(children as ReactElement<Record<string, unknown>>, {
    ...mergeProps(
      tooltipProps,
      menuProps,
      children.props as Record<string, unknown>,
    ),
    ref: mergeRefs(tooltipRef, ref),
  });
}

/**
 * Help, settings, and the account menu, at the top bar's end. When a page
 * hands its actions up to the bar, a short rule sits between them and these.
 */
export function DashboardMenus() {
  // Phones keep Help to its icon, to leave the bar room
  const hasRoom = useMediaQuery(`(min-width: ${DOCK_BREAKPOINTS.md})`);
  return (
    <div className={styles.dashboardMenus}>
      <Menu>
        {hasRoom ? (
          // Labelled, as the docs site's links are, so help is easy to find
          <Menu.Trigger>
            <UnstyledButton className={styles.barLink}>
              <Icon symbol={HelpIcon} size="xs" />
              Help
            </UnstyledButton>
          </Menu.Trigger>
        ) : (
          <MenuTriggerWithTooltip tooltip="Help">
            <IconButton
              icon={HelpIcon}
              accessibilityLabel="Help"
              variant="ghost"
              size="sm"
              color="support"
            />
          </MenuTriggerWithTooltip>
        )}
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
        <MenuTriggerWithTooltip tooltip="Settings">
          <IconButton
            icon={SettingsIcon}
            accessibilityLabel="Settings"
            variant="ghost"
            size="sm"
            color="support"
          />
        </MenuTriggerWithTooltip>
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
        <MenuTriggerWithTooltip tooltip="Account">
          <UnstyledButton className={styles.avatar} aria-label="Account menu">
            <span aria-hidden="true">S</span>
          </UnstyledButton>
        </MenuTriggerWithTooltip>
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
