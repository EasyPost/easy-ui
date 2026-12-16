import { Meta, StoryObj } from "@storybook/react-vite";
import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
import BarChartIcon from "@easypost/easy-ui-icons/BarChart";
import BoltIcon from "@easypost/easy-ui-icons/Bolt";
import CloseIcon from "@easypost/easy-ui-icons/Close";
import CodeIcon from "@easypost/easy-ui-icons/Code";
import HomeIcon from "@easypost/easy-ui-icons/Home";
import KeyIcon from "@easypost/easy-ui-icons/Key";
import LocalShippingIcon from "@easypost/easy-ui-icons/LocalShipping";
import ReceiptIcon from "@easypost/easy-ui-icons/Receipt";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import SettingsIcon from "@easypost/easy-ui-icons/Settings";
import StorefrontIcon from "@easypost/easy-ui-icons/Storefront";
import UnfoldMoreIcon from "@easypost/easy-ui-icons/UnfoldMore";
import WebhookIcon from "@easypost/easy-ui-icons/Webhook";
import React, {
  CSSProperties,
  ReactNode,
  useEffect,
  useId,
  useState,
} from "react";
import { Button } from "../Button";
import { Icon } from "../Icon";
import { IconButton } from "../IconButton";
import { Menu } from "../Menu";
import { Modal, ModalContainer } from "../Modal";
import { Text } from "../Text";
import { TextField } from "../TextField";
import { Tooltip } from "../Tooltip";
import { UnstyledButton } from "../UnstyledButton";
import { EasyPostLogo } from "../utilities/EasyPostLogo";
import { StoryPagesDecorator } from "../utilities/storybook";
import {
  Sidebar,
  SidebarProviderProps,
  useSidebar,
  useSidebarGroup,
  useSidebarViews,
  useReportCurrent,
} from "./index";

import { PageGroup, PageItem } from "./SidebarStoryPages";

import styles from "./SidebarStories.module.scss";

type Story = StoryObj<typeof Sidebar.Provider>;

const meta: Meta<typeof Sidebar.Provider> = {
  title: "Components/Sidebar",
  component: Sidebar.Provider,
  args: { dockAt: "lg" },
  argTypes: {
    dockAt: {
      control: "select",
      options: ["xs", "sm", "md", "lg", "xl", "never"],
    },
    children: { control: false },
  },
  // Following a link makes its page current, as in an app
  decorators: [StoryPagesDecorator],
  parameters: {
    initialPage: "#shipments",
    layout: "fullscreen",
    // Each story fills its own frame, so the sticky sidebars and overlays on
    // the docs page don't pile onto each other
    docs: { story: { inline: false, iframeHeight: 560 } },
  },
};
export default meta;

/** A docs page's layout around a sidebar: the sidebar beside its article. */
function DocsPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={[styles.page, className].filter(Boolean).join(" ")}>
      {children}
      <article className={styles.article}>
        <MenuButtonForSmallScreens />
        <Text as="h1" variant="heading3">
          Shipments
        </Text>
        {Array.from({ length: 12 }, (_, index) => (
          <p key={index} className={styles.paragraph}>
            Create a shipment with its addresses and parcel, rate it, and buy
            the label that suits it.
          </p>
        ))}
      </article>
    </div>
  );
}

function MenuButtonForSmallScreens() {
  return (
    <div className={styles.menuButton}>
      <Sidebar.Trigger hideWhenDocked />
    </div>
  );
}

function BrandHeader() {
  return (
    <Sidebar.Header>
      <span className={styles.logo}>
        <EasyPostLogo />
      </span>
      <Sidebar.Trigger />
    </Sidebar.Header>
  );
}

function ShippingNav() {
  return (
    <>
      <Sidebar.Section>
        <PageItem href="#home" icon={HomeIcon}>
          Home
        </PageItem>
        <PageItem href="#shipments" icon={LocalShippingIcon}>
          Shipments
        </PageItem>
        <PageItem href="#billing" icon={ReceiptIcon}>
          Billing
        </PageItem>
      </Sidebar.Section>
      <Sidebar.Section title="Reports">
        <Sidebar.Group label="Analytics" icon={BarChartIcon}>
          <PageItem href="#usage">Usage</PageItem>
          <Sidebar.Group label="Carriers">
            <PageItem href="#carriers-overview">Overview</PageItem>
            <Sidebar.Group label="Performance">
              <PageItem href="#on-time">On-time delivery</PageItem>
              <PageItem href="#exceptions">Exceptions</PageItem>
            </Sidebar.Group>
          </Sidebar.Group>
        </Sidebar.Group>
      </Sidebar.Section>
      <Sidebar.Section title="Developers">
        <PageItem href="#api-keys" icon={KeyIcon}>
          API keys
        </PageItem>
        <PageItem
          href="#webhooks"
          icon={WebhookIcon}
          badge={<Sidebar.Badge variant="primary">New</Sidebar.Badge>}
        >
          Webhooks
        </PageItem>
        <PageItem href="#logs" icon={CodeIcon}>
          Logs
        </PageItem>
      </Sidebar.Section>
    </>
  );
}

/**
 * The sidebar on its own, outside an `AppShell`, in a docs page's layout. Its
 * groups nest three levels deep, and the one holding the current page opens
 * to show it. Below `lg` it opens over the page from the sidebar button.
 */
export const Default: Story = {
  parameters: { initialPage: "#on-time" },
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <BrandHeader />
          <Sidebar.Content>
            <ShippingNav />
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

/** Search, beside the trigger, while there's room for it */
function HeaderSearch() {
  const { state } = useSidebar();
  if (state === "rail") {
    return null;
  }
  return (
    <IconButton
      icon={SearchIcon}
      accessibilityLabel="Search"
      variant="ghost"
      color="support"
      size="sm"
    />
  );
}

/**
 * Buttons beside the trigger in the header, as a search button. The trigger
 * is sized as a small ghost `IconButton` is, so the two sit evenly. On the
 * rail only the trigger fits, so the search button waits till the sidebar is
 * widened. The lines under the header and above the footer are tokens.
 */
export const HeaderActions: Story = {
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage className={styles.lined}>
        <Sidebar aria-label="Docs">
          <Sidebar.Header>
            <span className={styles.logo}>
              <EasyPostLogo />
            </span>
            <HeaderSearch />
            <Sidebar.Trigger />
          </Sidebar.Header>
          <Sidebar.Content>
            <ShippingNav />
          </Sidebar.Content>
          <Sidebar.Footer>
            <Sidebar.Section>
              <PageItem href="#settings" icon={SettingsIcon}>
                Settings
              </PageItem>
            </Sidebar.Section>
          </Sidebar.Footer>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

/**
 * Long labels, deeply nested, wrapping onto more lines with `wrapLabels`
 * rather than ending in an ellipsis
 */
export const WrapLabels: Story = {
  parameters: { initialPage: "#self-managed" },
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs" wrapLabels>
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              <Sidebar.Group label="Guides" icon={HomeIcon} defaultExpanded>
                <PageItem href="#getting-started">Getting Started</PageItem>
                <Sidebar.Group label="White Label" defaultExpanded>
                  <PageItem href="#forge-overview">Forge Overview</PageItem>
                  <PageGroup
                    label="Get Started with Forge"
                    href="#get-started-with-forge"
                    defaultExpanded
                  >
                    <PageItem href="#self-managed">
                      Centralized (Self-Managed Billing) Guide
                    </PageItem>
                    <PageItem href="#easypost-managed">
                      Decentralized (EasyPost-Managed Billing) Guide
                    </PageItem>
                    <PageItem href="#stripe-connect">
                      Decentralized (with Stripe Connect)
                    </PageItem>
                  </PageGroup>
                  <PageItem href="#embeddables">Embeddable Components</PageItem>
                </Sidebar.Group>
                <PageItem href="#pinning">
                  Pin a Client Library Version
                </PageItem>
              </Sidebar.Group>
            </Sidebar.Section>
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

function GroupLinksExample(
  args: SidebarProviderProps & { expandOnPress?: boolean },
) {
  const { expandOnPress, ...providerArgs } = args;
  const [current, setCurrent] = useState("shipments");
  // Each link makes its page the current one, as following it would
  const page = (key: string) => ({
    href: `#${key}`,
    isCurrent: current === key,
    onPress: () => setCurrent(key),
  });
  // What a group with a page of its own takes: its page, and whether
  // following its link opens it
  const groupPage = (key: string) => ({ ...page(key), expandOnPress });
  return (
    <Sidebar.Provider {...providerArgs}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              <Sidebar.Item {...page("home")} icon={HomeIcon}>
                Home
              </Sidebar.Item>
              <Sidebar.Group
                label="Shipments"
                icon={LocalShippingIcon}
                {...groupPage("shipments")}
              >
                <Sidebar.Item
                  {...page("batches")}
                  badge={
                    <Sidebar.Badge variant="primary" aria-label="3 to review">
                      3
                    </Sidebar.Badge>
                  }
                >
                  Batches
                </Sidebar.Item>
                <Sidebar.Group label="Carriers" {...groupPage("carriers")}>
                  <Sidebar.Item {...page("usps")}>USPS</Sidebar.Item>
                  <Sidebar.Item {...page("ups")}>UPS</Sidebar.Item>
                  <Sidebar.Item {...page("fedex")}>FedEx</Sidebar.Item>
                </Sidebar.Group>
                <Sidebar.Item {...page("pickups")}>Pickups</Sidebar.Item>
              </Sidebar.Group>
              <Sidebar.Group label="Analytics" icon={BarChartIcon}>
                <Sidebar.Item {...page("usage")}>Usage</Sidebar.Item>
                <Sidebar.Item {...page("on-time")}>
                  On-time delivery
                </Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Section>
            <Sidebar.Section title="Learn">
              <Sidebar.Group label="Guides" {...groupPage("guides")}>
                <Sidebar.Item {...page("quickstart")}>Quickstart</Sidebar.Item>
                <Sidebar.Item {...page("rates")}>Rating shipments</Sidebar.Item>
                <Sidebar.Item {...page("labels")}>Buying labels</Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Section>
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  );
}

/**
 * Groups with pages of their own, as Shipments, Carriers, and Guides are. A
 * group's label is a link to its page, which opens the group as it's
 * followed, and its arrow is a button of its own that only opens and shuts
 * it. Analytics has no page, so its whole row opens and shuts it. Press any
 * link to make it the current page.
 */
export const GroupLinks: Story = {
  render: (args: SidebarProviderProps) => <GroupLinksExample {...args} />,
};

/**
 * Group links that only go to their page. With `expandOnPress={false}`,
 * following a group's link leaves it as it was; its arrow alone opens and
 * shuts it.
 */
export const GroupLinksWithoutExpanding: Story = {
  render: (args: SidebarProviderProps) => (
    <GroupLinksExample {...args} expandOnPress={false} />
  ),
};

/** A set of sibling groups, one open at a time: opening one shuts the rest */
function useOneGroupOpen() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  return (key: string) => ({
    isExpanded: openGroup === key,
    onExpandedChange: (isOpen: boolean) => setOpenGroup(isOpen ? key : null),
  });
}

function OneGroupOpenExample(args: SidebarProviderProps) {
  const [current, setCurrent] = useState("usps");
  // Each set of siblings keeps its own open group
  const exclusive = useOneGroupOpen();
  const exclusiveInAnalytics = useOneGroupOpen();
  const page = (key: string) => ({
    href: `#${key}`,
    isCurrent: current === key,
    onPress: () => setCurrent(key),
  });
  return (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              <Sidebar.Item icon={HomeIcon} {...page("home")}>
                Home
              </Sidebar.Item>
              <Sidebar.Group
                label="Shipments"
                icon={LocalShippingIcon}
                {...exclusive("shipments")}
              >
                <Sidebar.Item {...page("all-shipments")}>
                  All shipments
                </Sidebar.Item>
                <Sidebar.Item {...page("batches")}>Batches</Sidebar.Item>
                <Sidebar.Item {...page("pickups")}>Pickups</Sidebar.Item>
              </Sidebar.Group>
              <Sidebar.Group
                label="Analytics"
                icon={BarChartIcon}
                {...exclusive("analytics")}
              >
                <Sidebar.Item {...page("usage")}>Usage</Sidebar.Item>
                <Sidebar.Group
                  label="Carriers"
                  {...exclusiveInAnalytics("carriers")}
                >
                  <Sidebar.Item {...page("usps")}>USPS</Sidebar.Item>
                  <Sidebar.Item {...page("ups")}>UPS</Sidebar.Item>
                  <Sidebar.Item {...page("fedex")}>FedEx</Sidebar.Item>
                </Sidebar.Group>
                <Sidebar.Group
                  label="Regions"
                  {...exclusiveInAnalytics("regions")}
                >
                  <Sidebar.Item {...page("domestic")}>Domestic</Sidebar.Item>
                  <Sidebar.Item {...page("international")}>
                    International
                  </Sidebar.Item>
                </Sidebar.Group>
              </Sidebar.Group>
              <Sidebar.Group
                label="Billing"
                icon={ReceiptIcon}
                {...exclusive("billing")}
              >
                <Sidebar.Item {...page("invoices")}>Invoices</Sidebar.Item>
                <Sidebar.Item {...page("payment-methods")}>
                  Payment methods
                </Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Section>
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  );
}

/**
 * One group open at a time, as an accordion, built from controlled groups:
 * the app keeps which group is open, so opening one shuts the others. The
 * group holding the current page opens itself as it loads, through the same
 * `onExpandedChange`, so it takes its place as the open one. Inside Analytics,
 * Carriers and Regions are a set of their own, with their own open group, so
 * opening Regions shuts Carriers and leaves Analytics open.
 */
export const OneGroupOpen: Story = {
  render: (args: SidebarProviderProps) => <OneGroupOpenExample {...args} />,
};

/**
 * Groups nested three levels below a top-level group, with three children at
 * each level. The current page is at the deepest level, so each group above
 * it opens to show it. The rows start past the guide line under the top
 * group's icon, and each level's labels step in from the one above.
 */
export const Nested: Story = {
  parameters: { initialPage: "#usps-on-time" },
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              <PageItem href="#home" icon={HomeIcon}>
                Home
              </PageItem>
              <Sidebar.Group label="Shipments" icon={LocalShippingIcon}>
                <PageItem href="#all-shipments">All shipments</PageItem>
                <Sidebar.Group label="Carriers">
                  <PageItem href="#carriers-overview">Overview</PageItem>
                  <Sidebar.Group label="USPS">
                    <PageItem href="#usps-rates">Rates</PageItem>
                    <PageItem href="#usps-on-time">On-time delivery</PageItem>
                    <PageItem
                      href="#usps-exceptions"
                      badge={
                        <Sidebar.Badge variant="alert" aria-label="4 open">
                          4
                        </Sidebar.Badge>
                      }
                    >
                      Exceptions
                    </PageItem>
                  </Sidebar.Group>
                  <PageItem href="#ups">UPS</PageItem>
                </Sidebar.Group>
                <PageItem href="#pickups">Pickups</PageItem>
              </Sidebar.Group>
              <PageItem href="#billing" icon={ReceiptIcon}>
                Billing
              </PageItem>
            </Sidebar.Section>
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

/**
 * Narrowed to a rail of icons. Each item's name shows in a tooltip, on hover
 * and on focus. A group's row widens the sidebar and opens the group.
 */
export const Rail: Story = {
  args: { defaultCollapsed: true },
  render: Default.render,
};

/**
 * Undocked at every width, so it opens over the page behind a scrim. Focus
 * moves into it and stays there until Escape, the scrim, or the trigger
 * closes it, and then goes back to the trigger.
 */
export const Overlay: Story = {
  args: { dockAt: "never" },
  render: Default.render,
};

function ProductRow() {
  const { showView } = useSidebarViews();
  return (
    <PageItem icon={StorefrontIcon} onPress={() => showView("ship")}>
      EasyPost Ship
    </PageItem>
  );
}

function BackRow({ children }: { children: ReactNode }) {
  const { goBack } = useSidebarViews();
  return (
    <PageItem icon={ArrowBackIcon} onPress={goBack}>
      {children}
    </PageItem>
  );
}

/**
 * Moving into a section's own nav and back. "EasyPost Ship" slides in Ship's
 * nav, with focus on its first item; its back row slides the account's nav
 * back, with focus on "EasyPost Ship" again. The view not showing is inert.
 */
export const Views: Story = {
  parameters: { initialPage: "#home" },
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Main">
          <Sidebar.Views>
            <Sidebar.View value="account">
              <BrandHeader />
              <Sidebar.Content>
                <Sidebar.Section title="Account">
                  <PageItem href="#home" icon={HomeIcon}>
                    Home
                  </PageItem>
                  <PageItem href="#billing" icon={ReceiptIcon}>
                    Billing
                  </PageItem>
                </Sidebar.Section>
                <Sidebar.Section title="Products">
                  <ProductRow />
                </Sidebar.Section>
              </Sidebar.Content>
            </Sidebar.View>
            <Sidebar.View value="ship">
              <BrandHeader />
              <Sidebar.Content>
                <Sidebar.Section>
                  <BackRow>Account</BackRow>
                </Sidebar.Section>
                <Sidebar.Section title="EasyPost Ship">
                  <PageItem href="#orders" icon={StorefrontIcon}>
                    Orders
                  </PageItem>
                  <PageItem href="#shipments" icon={LocalShippingIcon}>
                    Shipments
                  </PageItem>
                </Sidebar.Section>
              </Sidebar.Content>
            </Sidebar.View>
          </Sidebar.Views>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

/**
 * An item of the app's own in place of a built-in one. It reads the
 * sidebar's state with `useSidebar()` to hide its text on the rail, indents
 * with `useSidebarGroup()`, and lights its group with `useReportCurrent()`.
 * Built-in items render through the app's own link with `render`.
 */
export const CustomItem: Story = {
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Main">
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              <Sidebar.ListItem>
                <UsageMeter />
              </Sidebar.ListItem>
            </Sidebar.Section>
            <Sidebar.Section>
              <PageItem
                icon={LocalShippingIcon}
                render={<AppLink to="#shipments" />}
              >
                Shipments (app link)
              </PageItem>
              <Sidebar.Group label="Reports" icon={BarChartIcon}>
                <Sidebar.ListItem>
                  <CustomReportLink isCurrent />
                </Sidebar.ListItem>
              </Sidebar.Group>
            </Sidebar.Section>
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

/** An app's own link component, standing in for a router's. */
function AppLink({ to, ...props }: { to: string } & Record<string, unknown>) {
  return <a {...props} href={to} data-app-link="" />;
}

/**
 * A card of the app's own in the nav: this month's label usage, as a meter.
 * On the rail it narrows to its bar alone, the width of a row's icon, with
 * the figures in its tooltip.
 */
function UsageMeter() {
  const { isRailShown } = useSidebar();
  const used = 3200;
  const limit = 5000;
  const percent = Math.round((used / limit) * 100);
  const bar = (
    <div
      className={styles.meterBar}
      role="meter"
      aria-label="Labels this month"
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={used}
      aria-valuetext={`${used.toLocaleString()} of ${limit.toLocaleString()}`}
    >
      <div className={styles.meterFill} style={{ width: `${percent}%` }} />
    </div>
  );
  if (isRailShown) {
    return (
      <Tooltip
        content={`${percent}% of this month's labels`}
        placement="right"
        isImmediate
      >
        <div className={styles.meterRail} tabIndex={0}>
          {bar}
        </div>
      </Tooltip>
    );
  }
  return (
    <div className={styles.meter}>
      <div className={styles.meterHeader}>
        <Text variant="caption" color="neutral.700">
          Labels this month
        </Text>
        <Text variant="caption" color="neutral.900" weight="semibold">
          {percent}%
        </Text>
      </div>
      {bar}
      <Text variant="caption" color="neutral.600">
        {used.toLocaleString()} of {limit.toLocaleString()} used
      </Text>
    </div>
  );
}

function CustomReportLink({ isCurrent }: { isCurrent: boolean }) {
  const { depth } = useSidebarGroup();
  useReportCurrent(isCurrent);
  return (
    <a
      href="#custom-report"
      aria-current={isCurrent ? "page" : undefined}
      className={styles.customLink}
      style={{ "--depth": depth } as CSSProperties}
    >
      <Icon symbol={BarChartIcon} size="sm" />
      My saved report
    </a>
  );
}

function ScrollControls() {
  const { scrollToItem } = useSidebar();
  return (
    <div className={styles.controls}>
      <Button
        size="sm"
        variant="outlined"
        onPress={() =>
          scrollToItem("item-40", { align: "center", behavior: "smooth" })
        }
      >
        Scroll to item 40
      </Button>
      <Button
        size="sm"
        variant="outlined"
        onPress={() => scrollToItem("item-1", { behavior: "smooth" })}
      >
        Scroll to item 1
      </Button>
    </div>
  );
}

/** `scrollToItem()` brings an item into the sidebar's view by its `id`. */
export const ScrollToItem: Story = {
  parameters: { initialPage: "#item-40" },
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <div className={styles.page}>
        <Sidebar aria-label="Main">
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              {Array.from({ length: 50 }, (_, index) => (
                <PageItem
                  key={index}
                  id={`item-${index + 1}`}
                  href={`#item-${index + 1}`}
                  icon={LocalShippingIcon}
                >
                  Item {index + 1}
                </PageItem>
              ))}
            </Sidebar.Section>
          </Sidebar.Content>
        </Sidebar>
        <article className={styles.article}>
          <MenuButtonForSmallScreens />
          <ScrollControls />
        </article>
      </div>
    </Sidebar.Provider>
  ),
};

// ---------------------------------------------------------------------------
// Blocks of the app's own: a search button, a promo card, a product switcher
// ---------------------------------------------------------------------------

/** Pages the search modal finds, standing in for the site's search results */
const searchResults = [
  { label: "Shipments", href: "#shipments" },
  { label: "On-time delivery", href: "#on-time" },
  { label: "API keys", href: "#api-keys" },
  { label: "Webhooks", href: "#webhooks" },
];

/**
 * A search field's look, as a button that opens the site's search in a
 * modal, above the nav. ⌘K or Ctrl+K opens it too. On the rail it's a row of
 * the nav's own, with its icon and tooltip.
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
  const results = searchResults.filter(({ label }) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      {isRailShown ? (
        <Sidebar.Section className={styles.searchSection}>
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
                  {results.map(({ label, href }) => (
                    <li key={href}>
                      <Button
                        href={href}
                        variant="text"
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
 * A search button above the nav, in the content, which opens the site's
 * search in a modal. Press ⌘K or Ctrl+K anywhere to open it as well.
 */
export const SearchButton: Story = {
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <BrandHeader />
          <Sidebar.Content>
            <SidebarSearch />
            <ShippingNav />
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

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
    <div className={styles.promo}>
      <div className={styles.promoHeader}>
        <span className={styles.promoIcon}>
          <Icon symbol={BoltIcon} size="xs" />
        </span>
        <Text id={titleId} variant="subtitle2" color="neutral.900">
          New: Luma
        </Text>
        <IconButton
          icon={CloseIcon}
          accessibilityLabel="Dismiss"
          variant="ghost"
          color="support"
          size="xs"
          onPress={() => setIsDismissed(true)}
        />
      </div>
      <Text variant="caption" color="neutral.700">
        Let Luma choose the best rate for each shipment, by rules you set.
      </Text>
      <Button href="#luma" variant="outlined" color="support" size="sm" isBlock>
        Try Luma
      </Button>
    </div>
  );
}

/**
 * A dismissable card advertising a feature, in the footer above its nav.
 * The footer's pinned, so it's in view however far the nav scrolls.
 */
export const PromoCardInFooter: Story = {
  name: "Promo Card",
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <BrandHeader />
          <Sidebar.Content>
            <ShippingNav />
          </Sidebar.Content>
          <Sidebar.Footer>
            <PromoCard />
            <Sidebar.Section>
              <PageItem href="#settings" icon={SettingsIcon}>
                Settings
              </PageItem>
            </Sidebar.Section>
          </Sidebar.Footer>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

const products = [
  { key: "shipping", label: "Shipping" },
  { key: "forge", label: "Forge" },
  { key: "luma", label: "Luma" },
  { key: "docs", label: "Developer Docs" },
];

/**
 * The logo, with a subtle arrow beside it, as a button that opens a menu of
 * EasyPost's products, the current one checked. On the rail only the
 * trigger fits, so it waits till the sidebar's widened.
 */
function ProductSwitcher() {
  const { isRailShown } = useSidebar();
  const [product, setProduct] = useState("shipping");
  const current = products.find(({ key }) => key === product);
  return (
    <Sidebar.Header>
      {!isRailShown && (
        <div className={styles.switcherWrap}>
          <Menu>
            <Menu.Trigger>
              <UnstyledButton
                className={styles.switcher}
                aria-label={`EasyPost ${current?.label}, switch product`}
              >
                <EasyPostLogo />
                <span className={styles.switcherIcon}>
                  <Icon symbol={UnfoldMoreIcon} size="xs" />
                </span>
              </UnstyledButton>
            </Menu.Trigger>
            <Menu.Overlay
              placement="bottom start"
              width={220}
              selectionMode="single"
              selectedKeys={[product]}
              onSelectionChange={(keys) => {
                // Choosing the current product again leaves it chosen
                const [key] = keys === "all" ? [] : [...keys];
                if (key) {
                  setProduct(String(key));
                }
              }}
            >
              <Menu.Section title="Switch product">
                {products.map(({ key, label }) => (
                  <Menu.Item key={key}>{label}</Menu.Item>
                ))}
              </Menu.Section>
            </Menu.Overlay>
          </Menu>
        </div>
      )}
      <Sidebar.Trigger />
    </Sidebar.Header>
  );
}

/**
 * A switcher across products, in the header where the logo is: the logo and
 * a subtle arrow open a menu of the products.
 */
export const ProductSwitcherInHeader: Story = {
  name: "Product Switcher",
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <ProductSwitcher />
          <Sidebar.Content>
            <ShippingNav />
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

/** A sidebar whose rail state the app controls, as to keep it in a cookie. */
export const Controlled: Story = {
  render: function Render(args: SidebarProviderProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    return (
      <Sidebar.Provider
        {...args}
        isCollapsed={isCollapsed}
        onCollapsedChange={setIsCollapsed}
      >
        <DocsPage>
          <Sidebar aria-label="Main">
            <BrandHeader />
            <Sidebar.Content>
              <ShippingNav />
            </Sidebar.Content>
            <Sidebar.Footer>
              <Text variant="caption" color="neutral.600">
                {isCollapsed ? "Rail" : "Expanded"}
              </Text>
            </Sidebar.Footer>
          </Sidebar>
        </DocsPage>
      </Sidebar.Provider>
    );
  },
};
