import { Meta, StoryObj } from "@storybook/react-vite";
import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
import BarChartIcon from "@easypost/easy-ui-icons/BarChart";
import CodeIcon from "@easypost/easy-ui-icons/Code";
import HomeIcon from "@easypost/easy-ui-icons/Home";
import KeyIcon from "@easypost/easy-ui-icons/Key";
import LocalShippingIcon from "@easypost/easy-ui-icons/LocalShipping";
import ReceiptIcon from "@easypost/easy-ui-icons/Receipt";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import SettingsIcon from "@easypost/easy-ui-icons/Settings";
import StorefrontIcon from "@easypost/easy-ui-icons/Storefront";
import WebhookIcon from "@easypost/easy-ui-icons/Webhook";
import React, { CSSProperties, ReactNode, useState } from "react";
import { Button } from "../Button";
import { Icon } from "../Icon";
import { IconButton } from "../IconButton";
import { Text } from "../Text";
import { EasyPostLogo } from "../utilities/EasyPostLogo";
import {
  Sidebar,
  SidebarProviderProps,
  useSidebar,
  useSidebarGroup,
  useSidebarViews,
  useReportCurrent,
} from "./index";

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
  parameters: {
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

function ShippingNav({ current = "shipments" }: { current?: string }) {
  return (
    <>
      <Sidebar.Section>
        <Sidebar.Item
          href="#home"
          icon={HomeIcon}
          isCurrent={current === "home"}
        >
          Home
        </Sidebar.Item>
        <Sidebar.Item
          href="#shipments"
          icon={LocalShippingIcon}
          isCurrent={current === "shipments"}
        >
          Shipments
        </Sidebar.Item>
        <Sidebar.Item href="#billing" icon={ReceiptIcon}>
          Billing
        </Sidebar.Item>
      </Sidebar.Section>
      <Sidebar.Section title="Reports">
        <Sidebar.Group label="Analytics" icon={BarChartIcon}>
          <Sidebar.Item href="#usage">Usage</Sidebar.Item>
          <Sidebar.Group label="Carriers">
            <Sidebar.Item href="#carriers-overview">Overview</Sidebar.Item>
            <Sidebar.Group label="Performance">
              <Sidebar.Item href="#on-time" isCurrent={current === "on-time"}>
                On-time delivery
              </Sidebar.Item>
              <Sidebar.Item href="#exceptions">Exceptions</Sidebar.Item>
            </Sidebar.Group>
          </Sidebar.Group>
        </Sidebar.Group>
      </Sidebar.Section>
      <Sidebar.Section title="Developers">
        <Sidebar.Item href="#api-keys" icon={KeyIcon}>
          API keys
        </Sidebar.Item>
        <Sidebar.Item
          href="#webhooks"
          icon={WebhookIcon}
          badge={<Sidebar.Badge variant="primary">New</Sidebar.Badge>}
        >
          Webhooks
        </Sidebar.Item>
        <Sidebar.Item href="#logs" icon={CodeIcon}>
          Logs
        </Sidebar.Item>
      </Sidebar.Section>
    </>
  );
}

/**
 * The sidebar on its own, outside an `AppShell`, in a docs page's layout. Its
 * groups nest three levels deep, and the one holding the current page opens
 * to show it. Below `lg` it opens over the page from the menu button.
 */
export const Default: Story = {
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <BrandHeader />
          <Sidebar.Content>
            <ShippingNav current="on-time" />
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
      color="neutral"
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
              <Sidebar.Item href="#settings" icon={SettingsIcon}>
                Settings
              </Sidebar.Item>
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
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs" wrapLabels>
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              <Sidebar.Group label="Guides" icon={HomeIcon} defaultExpanded>
                <Sidebar.Item href="#getting-started">
                  Getting Started
                </Sidebar.Item>
                <Sidebar.Group label="White Label" defaultExpanded>
                  <Sidebar.Item href="#forge-overview">
                    Forge Overview
                  </Sidebar.Item>
                  <Sidebar.Group
                    label="Get Started with Forge"
                    href="#get-started-with-forge"
                    defaultExpanded
                  >
                    <Sidebar.Item href="#self-managed" isCurrent>
                      Centralized (Self-Managed Billing) Guide
                    </Sidebar.Item>
                    <Sidebar.Item href="#easypost-managed">
                      Decentralized (EasyPost-Managed Billing) Guide
                    </Sidebar.Item>
                    <Sidebar.Item href="#stripe-connect">
                      Decentralized (with Stripe Connect)
                    </Sidebar.Item>
                  </Sidebar.Group>
                  <Sidebar.Item href="#embeddables">
                    Embeddable Components
                  </Sidebar.Item>
                </Sidebar.Group>
                <Sidebar.Item href="#pinning">
                  Pin a Client Library Version
                </Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Section>
          </Sidebar.Content>
        </Sidebar>
      </DocsPage>
    </Sidebar.Provider>
  ),
};

function GroupLinksExample(args: SidebarProviderProps) {
  const [current, setCurrent] = useState("shipments");
  // Each link makes its page the current one, as following it would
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
              <Sidebar.Item {...page("home")} icon={HomeIcon}>
                Home
              </Sidebar.Item>
              <Sidebar.Group
                label="Shipments"
                icon={LocalShippingIcon}
                {...page("shipments")}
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
                <Sidebar.Group label="Carriers" {...page("carriers")}>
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
              <Sidebar.Group label="Guides" {...page("guides")}>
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
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Docs">
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              <Sidebar.Item href="#home" icon={HomeIcon}>
                Home
              </Sidebar.Item>
              <Sidebar.Group label="Shipments" icon={LocalShippingIcon}>
                <Sidebar.Item href="#all-shipments">All shipments</Sidebar.Item>
                <Sidebar.Group label="Carriers">
                  <Sidebar.Item href="#carriers-overview">
                    Overview
                  </Sidebar.Item>
                  <Sidebar.Group label="USPS">
                    <Sidebar.Item href="#usps-rates">Rates</Sidebar.Item>
                    <Sidebar.Item href="#usps-on-time" isCurrent>
                      On-time delivery
                    </Sidebar.Item>
                    <Sidebar.Item
                      href="#usps-exceptions"
                      badge={
                        <Sidebar.Badge variant="alert" aria-label="4 open">
                          4
                        </Sidebar.Badge>
                      }
                    >
                      Exceptions
                    </Sidebar.Item>
                  </Sidebar.Group>
                  <Sidebar.Item href="#ups">UPS</Sidebar.Item>
                </Sidebar.Group>
                <Sidebar.Item href="#pickups">Pickups</Sidebar.Item>
              </Sidebar.Group>
              <Sidebar.Item href="#billing" icon={ReceiptIcon}>
                Billing
              </Sidebar.Item>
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
  args: { defaultRail: true },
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
    <Sidebar.Item icon={StorefrontIcon} onPress={() => showView("ship")}>
      EasyPost Ship
    </Sidebar.Item>
  );
}

function BackRow({ children }: { children: ReactNode }) {
  const { goBack } = useSidebarViews();
  return (
    <Sidebar.Item icon={ArrowBackIcon} onPress={goBack}>
      {children}
    </Sidebar.Item>
  );
}

/**
 * Moving into a section's own nav and back. "EasyPost Ship" slides in Ship's
 * nav, with focus on its first item; its back row slides the account's nav
 * back, with focus on "EasyPost Ship" again. The view not showing is inert.
 */
export const Views: Story = {
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <DocsPage>
        <Sidebar aria-label="Main">
          <Sidebar.Views>
            <Sidebar.View value="account">
              <BrandHeader />
              <Sidebar.Content>
                <Sidebar.Section title="Account">
                  <Sidebar.Item href="#home" icon={HomeIcon} isCurrent>
                    Home
                  </Sidebar.Item>
                  <Sidebar.Item href="#billing" icon={ReceiptIcon}>
                    Billing
                  </Sidebar.Item>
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
                  <Sidebar.Item href="#orders" icon={StorefrontIcon}>
                    Orders
                  </Sidebar.Item>
                  <Sidebar.Item href="#shipments" icon={LocalShippingIcon}>
                    Shipments
                  </Sidebar.Item>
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
            <Sidebar.Section title="Usage">
              <Sidebar.ListItem>
                <UsageMeter />
              </Sidebar.ListItem>
              <Sidebar.Item
                icon={LocalShippingIcon}
                render={<AppLink to="#shipments" />}
              >
                Shipments (app link)
              </Sidebar.Item>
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

function UsageMeter() {
  const { state } = useSidebar();
  const used = 64;
  return (
    <div
      className={styles.meter}
      title={state === "rail" ? `${used}% of labels used` : undefined}
    >
      <div className={styles.meterBar}>
        <div className={styles.meterFill} style={{ width: `${used}%` }} />
      </div>
      {state !== "rail" && (
        <Text variant="caption" color="neutral.600">
          {used}% of this month's labels
        </Text>
      )}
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
  render: (args: SidebarProviderProps) => (
    <Sidebar.Provider {...args}>
      <div className={styles.page}>
        <Sidebar aria-label="Main">
          <BrandHeader />
          <Sidebar.Content>
            <Sidebar.Section>
              {Array.from({ length: 50 }, (_, index) => (
                <Sidebar.Item
                  key={index}
                  id={`item-${index + 1}`}
                  href={`#item-${index + 1}`}
                  icon={LocalShippingIcon}
                  isCurrent={index === 39}
                >
                  Item {index + 1}
                </Sidebar.Item>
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

/** A sidebar whose rail state the app controls, as to keep it in a cookie. */
export const Controlled: Story = {
  render: function Render(args: SidebarProviderProps) {
    const [isRail, setIsRail] = useState(false);
    return (
      <Sidebar.Provider {...args} isRail={isRail} onRailChange={setIsRail}>
        <DocsPage>
          <Sidebar aria-label="Main">
            <BrandHeader />
            <Sidebar.Content>
              <ShippingNav />
            </Sidebar.Content>
            <Sidebar.Footer>
              <Text variant="caption" color="neutral.600">
                {isRail ? "Rail" : "Expanded"}
              </Text>
            </Sidebar.Footer>
          </Sidebar>
        </DocsPage>
      </Sidebar.Provider>
    );
  },
};
