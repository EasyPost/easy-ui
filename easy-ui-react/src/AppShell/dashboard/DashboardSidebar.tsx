import AccountBalanceIcon from "@easypost/easy-ui-icons/AccountBalance";
import CloseIcon from "@easypost/easy-ui-icons/Close";
import CodeIcon from "@easypost/easy-ui-icons/Code";
import HomeIcon from "@easypost/easy-ui-icons/Home";
import LeaderboardIcon from "@easypost/easy-ui-icons/Leaderboard";
import LocalPostOfficeIcon from "@easypost/easy-ui-icons/LocalPostOffice";
import LocalShippingIcon from "@easypost/easy-ui-icons/LocalShipping";
import RedeemIcon from "@easypost/easy-ui-icons/Redeem";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import ShieldIcon from "@easypost/easy-ui-icons/Shield";
import TrackChangesIcon from "@easypost/easy-ui-icons/TrackChanges";
import React, { useEffect, useId, useState } from "react";
import { Button } from "../../Button";
import { Icon } from "../../Icon";
import { IconButton } from "../../IconButton";
import { Modal, ModalContainer } from "../../Modal";
import { Sidebar, SidebarItemProps, useSidebar } from "../../Sidebar";
import { Text } from "../../Text";
import { TextField } from "../../TextField";
import { UnstyledButton } from "../../UnstyledButton";
import { EasyPostLogo } from "../../utilities/EasyPostLogo";
import { EasyPostMark } from "../../utilities/EasyPostMark";
import { useStoryPage } from "../../utilities/storybook";
import { ForgeMark, LumaMark, ShipMark } from "./ProductMarks";

import shellStyles from "../AppShellStories.module.scss";
import styles from "./Dashboard.module.scss";

/*
 * The dashboard's sidebar, as in the unified nav spike: the account's own
 * pages first, then EasyPost's other products, with Developers pinned in
 * the footer under a promo card. Search sits above the nav. For stories
 * only.
 */

/**
 * The pages the nav links to, by `href`, for search and for the pages
 * without a pattern of their own
 */
export const dashboardPages: Record<string, string> = {
  "#home": "Home",
  "#luma": "Luma insights",
  "#luma-rules": "Luma rate rules",
  "#shipments": "Shipments",
  "#import": "Import shipments",
  "#batches": "Batches",
  "#pickups": "Pickups",
  "#scan-forms": "Scan forms",
  "#trackers": "Trackers",
  "#exceptions": "Exceptions",
  "#insurance": "Guard Insurance",
  "#reports": "Reports",
  "#billing": "Billing",
  "#carriers": "Carriers",
  "#promotions": "Promotions",
  "#ship-orders": "Orders",
  "#ship-inventory": "Inventory",
  "#forge-customers": "Customers",
  "#forge-branding": "Branding",
  "#api-keys": "API keys",
  "#webhooks": "Webhooks",
  "#logs": "Logs",
  "#settings": "Settings",
  "#sub-accounts": "Sub-accounts",
};

/**
 * A sidebar item that's current on its page and on the pages under it, as
 * `#shipments/12` under `#shipments`
 */
function NavItem(props: SidebarItemProps) {
  const page = useStoryPage() ?? "";
  const { href } = props;
  const isCurrent =
    href !== undefined && (page === href || page.startsWith(`${href}/`));
  return <Sidebar.Item {...props} isCurrent={isCurrent} />;
}

/**
 * A search field's look, as a button that opens the dashboard's search in a
 * modal. ⌘K or Ctrl+K opens it too. On the rail it's a row of the nav's
 * own, with its icon and tooltip.
 */
function SidebarSearch() {
  const { isRailShown } = useSidebar();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const results = Object.entries(dashboardPages).filter(([, label]) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      {isRailShown ? (
        <Sidebar.Section>
          <Sidebar.Item icon={SearchIcon} onPress={() => setIsOpen(true)}>
            Search
          </Sidebar.Item>
        </Sidebar.Section>
      ) : (
        <UnstyledButton
          className={styles.searchButton}
          onPress={() => setIsOpen(true)}
        >
          <Icon symbol={SearchIcon} size="xs" />
          <span className={styles.searchLabel}>Search</span>
          <kbd className={styles.searchKey} aria-hidden="true">
            ⌘K
          </kbd>
        </UnstyledButton>
      )}
      <ModalContainer
        onDismiss={() => {
          setIsOpen(false);
          setQuery("");
        }}
      >
        {isOpen && (
          <Modal size="md">
            <Modal.Header layout="custom">
              <div className={styles.searchHeader}>
                <TextField
                  aria-label="Search"
                  placeholder="Search EasyPost"
                  iconAtStart={SearchIcon}
                  value={query}
                  onChange={setQuery}
                  autoFocus
                />
                <Modal.CloseButton />
              </div>
            </Modal.Header>
            <Modal.Body>
              {results.length > 0 ? (
                <ul className={styles.searchResults}>
                  {results.map(([href, label]) => (
                    <li key={href}>
                      <Button
                        href={href}
                        variant="ghost"
                        color="neutral"
                        size="sm"
                        onPress={() => setIsOpen(false)}
                      >
                        {label}
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <Text color="neutral.600">No pages match “{query}”.</Text>
              )}
            </Modal.Body>
          </Modal>
        )}
      </ModalContainer>
    </>
  );
}

/**
 * A small card advertising a feature, pinned in the footer above its nav so
 * it's seen however long the nav is. Dismissing it hides it; an app would
 * remember that, as in local storage. It's hidden on the rail.
 */
function PromoCard() {
  const { isRailShown } = useSidebar();
  const [isDismissed, setIsDismissed] = useState(false);
  const titleId = useId();
  if (isRailShown || isDismissed) {
    return null;
  }
  return (
    <section className={styles.promo} aria-labelledby={titleId}>
      <div className={styles.promoHeader}>
        <span className={styles.promoIcon}>
          <Icon symbol={ShieldIcon} size="xs" />
        </span>
        <Text id={titleId} variant="subtitle2" color="neutral.900">
          Guard Insurance
        </Text>
        <IconButton
          icon={CloseIcon}
          accessibilityLabel="Dismiss"
          variant="ghost"
          color="neutral"
          size="xs"
          onPress={() => setIsDismissed(true)}
        />
      </div>
      <Text variant="caption" color="neutral.700">
        New: cover every package against loss and damage, from the label up.
      </Text>
      <Button
        href="#insurance"
        variant="outlined"
        color="support"
        size="sm"
        isBlock
      >
        Turn on Guard
      </Button>
    </section>
  );
}

export function DashboardSidebar() {
  return (
    <Sidebar aria-label="Main">
      <Sidebar.Header>
        <a href="#home" className={shellStyles.logo} aria-label="EasyPost home">
          <EasyPostLogo />
        </a>
        {/* On the rail the toggle is the product's mark till it's pointed at */}
        <Sidebar.Trigger>
          {({ state, isHovered }) =>
            state === "rail" && !isHovered ? (
              <span className={shellStyles.mark} aria-hidden="true">
                <EasyPostMark />
              </span>
            ) : undefined
          }
        </Sidebar.Trigger>
      </Sidebar.Header>
      <Sidebar.Content>
        <SidebarSearch />
        <Sidebar.Section>
          <NavItem href="#home" icon={HomeIcon}>
            Home
          </NavItem>
          <Sidebar.Group
            label="Luma"
            image={<LumaMark />}
            badge={<Sidebar.Badge variant="primary">New</Sidebar.Badge>}
          >
            <NavItem href="#luma">Insights</NavItem>
            <NavItem href="#luma-rules">Rate rules</NavItem>
          </Sidebar.Group>
          {/* The parent's dot says something inside wants a look; the child says how much */}
          <Sidebar.Group
            label="Shipments"
            icon={LocalPostOfficeIcon}
            badge={
              <Sidebar.Badge variant="primary" aria-label="Batches to review" />
            }
          >
            <NavItem href="#shipments">All shipments</NavItem>
            <NavItem href="#import">Import</NavItem>
            <NavItem
              href="#batches"
              badge={
                <Sidebar.Badge variant="primary" aria-label="3 to review">
                  3
                </Sidebar.Badge>
              }
            >
              Batches
            </NavItem>
            <NavItem href="#pickups">Pickups</NavItem>
            <NavItem href="#scan-forms">Scan forms</NavItem>
          </Sidebar.Group>
          <Sidebar.Group
            label="Tracking"
            icon={TrackChangesIcon}
            badge={
              <Sidebar.Badge variant="alert" aria-label="Exceptions to see" />
            }
          >
            <NavItem href="#trackers">Trackers</NavItem>
            <NavItem
              href="#exceptions"
              badge={
                <Sidebar.Badge variant="alert" aria-label="2 need attention">
                  2
                </Sidebar.Badge>
              }
            >
              Exceptions
            </NavItem>
          </Sidebar.Group>
          <NavItem href="#insurance" icon={ShieldIcon}>
            Guard Insurance
          </NavItem>
          <NavItem href="#reports" icon={LeaderboardIcon}>
            Reports
          </NavItem>
          <NavItem href="#billing" icon={AccountBalanceIcon}>
            Billing
          </NavItem>
          <NavItem href="#carriers" icon={LocalShippingIcon}>
            Carriers
          </NavItem>
          <NavItem href="#promotions" icon={RedeemIcon}>
            Promotions
          </NavItem>
        </Sidebar.Section>
        <Sidebar.Section title="Products">
          <Sidebar.Group label="Ship" image={<ShipMark />}>
            <NavItem href="#ship-orders">Orders</NavItem>
            <NavItem href="#ship-inventory">Inventory</NavItem>
          </Sidebar.Group>
          <Sidebar.Group label="Forge" image={<ForgeMark />}>
            <NavItem href="#forge-customers">Customers</NavItem>
            <NavItem href="#forge-branding">Branding</NavItem>
          </Sidebar.Group>
        </Sidebar.Section>
      </Sidebar.Content>
      <Sidebar.Footer>
        <PromoCard />
        <Sidebar.Section className={shellStyles.grow}>
          <Sidebar.Group label="Developers" icon={CodeIcon}>
            <NavItem href="#api-keys">API keys</NavItem>
            <NavItem href="#webhooks">Webhooks</NavItem>
            <NavItem href="#logs">Logs</NavItem>
          </Sidebar.Group>
        </Sidebar.Section>
      </Sidebar.Footer>
    </Sidebar>
  );
}
