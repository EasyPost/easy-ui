import { Meta, StoryObj } from "@storybook/react-vite";
import BarChartIcon from "@easypost/easy-ui-icons/BarChart";
import BoltIcon from "@easypost/easy-ui-icons/Bolt";
import CloseIcon from "@easypost/easy-ui-icons/Close";
import GroupsIcon from "@easypost/easy-ui-icons/Groups";
import HelpIcon from "@easypost/easy-ui-icons/Help";
import HomeIcon from "@easypost/easy-ui-icons/Home";
import KeyIcon from "@easypost/easy-ui-icons/Key";
import LocalShippingIcon from "@easypost/easy-ui-icons/LocalShipping";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import SendIcon from "@easypost/easy-ui-icons/Send";
import SettingsIcon from "@easypost/easy-ui-icons/Settings";
import TuneIcon from "@easypost/easy-ui-icons/Tune";
import UploadFileIcon from "@easypost/easy-ui-icons/UploadFile";
import WebhookIcon from "@easypost/easy-ui-icons/Webhook";
import React, { ReactNode, useState } from "react";
import { Badge } from "../../Badge";
import { Button } from "../../Button";
import { DataGrid } from "../../DataGrid";
import { Drawer } from "../../Drawer";
import { Icon } from "../../Icon";
import { IconButton } from "../../IconButton";
import { InlineAlert } from "../../InlineAlert";
import { KebabButton } from "../../KebabButton";
import { Menu } from "../../Menu";
import { Modal } from "../../Modal";
import { Select } from "../../Select";
import { Sidebar, SidebarItemProps } from "../../Sidebar";
import { Stepper } from "../../Stepper";
import { TabNav } from "../../TabNav";
import { Text } from "../../Text";
import { TextField } from "../../TextField";
import { Toggle } from "../../Toggle";
import { UnstyledButton } from "../../UnstyledButton";
import { EasyPostLogo } from "../../utilities/EasyPostLogo";
import { EasyPostMark } from "../../utilities/EasyPostMark";
import {
  StoryPagesDecorator,
  useStoryNavigate,
  useStoryPage,
} from "../../utilities/storybook";
import { AppShell } from "../index";
import { DashboardMenus, TopBarBrand } from "./DashboardChrome";
import { LumaLogo } from "./LumaLogo";
import { Page } from "./Page";

import shellStyles from "../AppShellStories.module.scss";
import styles from "./Patterns.module.scss";

type Story = StoryObj<typeof Page>;

const meta: Meta<typeof Page> = {
  title: "Components/AppShell/Patterns",
  component: Page,
  // Following a link makes its page current, as in an app
  decorators: [StoryPagesDecorator],
  parameters: {
    layout: "fullscreen",
    // Each story is a whole page, in its own frame on the docs page
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
};
export default meta;

// ---------------------------------------------------------------------------
// The frame every page shares: one sidebar, and one top bar
// ---------------------------------------------------------------------------

/** The section of the app the story's page is in, as `#shipments` */
function usePageSection() {
  return (useStoryPage() ?? "").split("/")[0];
}

/** A sidebar item that's current anywhere in its section */
function NavItem(props: SidebarItemProps) {
  const section = usePageSection();
  return <Sidebar.Item {...props} isCurrent={props.href === section} />;
}

function AppSidebar() {
  return (
    <Sidebar aria-label="Main">
      <Sidebar.Header>
        <a href="#home" className={shellStyles.logo} aria-label="EasyPost home">
          <EasyPostLogo />
        </a>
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
        <Sidebar.Section>
          <NavItem href="#home" icon={HomeIcon}>
            Home
          </NavItem>
          <NavItem href="#shipments" icon={LocalShippingIcon}>
            Shipments
          </NavItem>
          <NavItem href="#luma" icon={BoltIcon}>
            Luma
          </NavItem>
          <NavItem href="#analytics" icon={BarChartIcon}>
            Analytics
          </NavItem>
          <NavItem href="#sub-accounts" icon={GroupsIcon}>
            Sub-accounts
          </NavItem>
        </Sidebar.Section>
        <Sidebar.Section title="Developers">
          <NavItem href="#api-keys" icon={KeyIcon}>
            API keys
          </NavItem>
          <NavItem href="#webhooks" icon={WebhookIcon}>
            Webhooks
          </NavItem>
        </Sidebar.Section>
      </Sidebar.Content>
      <Sidebar.Footer>
        <Sidebar.Section>
          <NavItem href="#settings" icon={SettingsIcon}>
            Settings
          </NavItem>
        </Sidebar.Section>
      </Sidebar.Footer>
    </Sidebar>
  );
}

/*
 * Production or test is one setting for the account, like Clerk's
 * environments: every page shows the data for the one that's chosen, so it's
 * chosen once, in the top bar, rather than on each page. In an app it'd be
 * kept where the server can read it, such as a cookie.
 */
const environments = { production: "Production", test: "Test" } as const;
type Environment = keyof typeof environments;

/**
 * The environment menu, at the top bar's start: a dot in the environment's
 * color, its name, and the menu's chevrons, small and heavy, in the text's
 * color. Like the bar's other buttons, its box shows only on hover. On
 * phones it's only the dot and chevrons, leaving room for a page's title.
 */
function EnvironmentSwitcher({
  environment,
  onChange,
}: {
  environment: Environment;
  onChange: (environment: Environment) => void;
}) {
  return (
    <Menu>
      <Menu.Trigger>
        <UnstyledButton
          className={styles.environment}
          data-environment={environment}
          aria-label={`Environment: ${environments[environment]}`}
        >
          <span className={styles.environmentDot} aria-hidden="true" />
          <span className={styles.environmentName}>
            <Text variant="body2" weight="medium" color="neutral.900">
              {environments[environment]}
            </Text>
          </span>
          <svg
            className={styles.environmentChevrons}
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <path d="M5.25 6.25 8 3.5l2.75 2.75M5.25 9.75 8 12.5l2.75-2.75" />
          </svg>
        </UnstyledButton>
      </Menu.Trigger>
      <Menu.Overlay
        placement="bottom left"
        selectionMode="single"
        selectedKeys={[environment]}
        onSelectionChange={(keys) => {
          const [key] = keys === "all" ? [] : [...keys];
          if (key) {
            onChange(key as Environment);
          }
        }}
      >
        {Object.entries(environments).map(([key, label]) => (
          <Menu.Item key={key}>{label}</Menu.Item>
        ))}
      </Menu.Overlay>
    </Menu>
  );
}

/**
 * The app's frame: the sidebar, and a top bar with the environment at its
 * start and the app's menus at its end. In test, the top bar is a soft orange, and
 * so is the top of the page, fading down.
 */
function AppFrame({
  hasEnvironment = true,
  children,
}: {
  /** Pages whose data doesn't depend on the environment, such as Luma's, leave it out */
  hasEnvironment?: boolean;
  children: ReactNode;
}) {
  const [environment, setEnvironment] = useState<Environment>("production");
  const isTest = hasEnvironment && environment === "test";
  return (
    <Sidebar.Provider>
      <AppShell
        className={`${shellStyles.dashboard} ${
          isTest ? shellStyles.testMode : ""
        }`}
      >
        <AppShell.Backdrop>
          <span className={shellStyles.artTop} />
          <span className={shellStyles.artBottom} />
          <span className={styles.testGlow} data-shown={isTest} />
        </AppShell.Backdrop>
        <AppShell.Sidebar>
          <AppSidebar />
        </AppShell.Sidebar>
        <AppShell.TopBar>
          <AppShell.TopBarStart>
            <TopBarBrand href="#home" label="EasyPost home" />
            {hasEnvironment && (
              <EnvironmentSwitcher
                environment={environment}
                onChange={setEnvironment}
              />
            )}
          </AppShell.TopBarStart>
          <AppShell.TopBarEnd>
            <DashboardMenus />
          </AppShell.TopBarEnd>
        </AppShell.TopBar>
        <AppShell.Main>{children}</AppShell.Main>
      </AppShell>
    </Sidebar.Provider>
  );
}

/** A white card on the grey page */
function Panel(props: { title?: string; id?: string; children: ReactNode }) {
  const { title, id, children } = props;
  return (
    <section className={styles.panel} id={id} aria-labelledby={id && `${id}-t`}>
      {title && (
        <Text as="h2" variant="subtitle1" id={id && `${id}-t`}>
          {title}
        </Text>
      )}
      {children}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Index: a standard page, full width, its toolbar stuck under the top bar
// ---------------------------------------------------------------------------

const shipmentColumns = [
  { key: "date", name: "Date" },
  { key: "to", name: "To" },
  { key: "carrier", name: "Carrier" },
  { key: "status", name: "Status" },
  { key: "tracking", name: "Tracking code" },
  { key: "cost", name: "Cost" },
];

const cities = ["Boise, ID", "Austin, TX", "Portland, ME", "Tulsa, OK"];
const carriers = ["USPS", "UPS", "FedEx", "DHL"];
const statuses = ["In transit", "Delivered", "Pre-transit", "Out for delivery"];
const shipments = Array.from({ length: 40 }, (_, index) => ({
  key: String(index + 1),
  date: `Dec ${String(14 - (index % 13)).padStart(2, "0")}, 2026`,
  to: cities[index % cities.length],
  carrier: carriers[(index * 3) % carriers.length],
  status: statuses[index % statuses.length],
  tracking: `9400 1112 0206 ${String(4417 + index * 37).padStart(4, "0")}`,
  cost: `$${(6.42 + index * 0.37).toFixed(2)}`,
}));

/**
 * A shipment, in a drawer over the list. The drawer is in the URL, as
 * `#shipments/12`, so it can be linked to and the Back button closes it.
 */
function ShipmentDrawer() {
  const [, id] = (useStoryPage() ?? "").split("/");
  const navigate = useStoryNavigate();
  const shipment = shipments.find(({ key }) => key === id);
  return (
    <Drawer.Trigger
      isOpen={Boolean(shipment)}
      onOpenChange={(isOpen) => !isOpen && navigate("#shipments")}
    >
      <span hidden />
      <Drawer>
        <Drawer.Body>
          <Drawer.StandaloneContentArea>
            <div className={styles.drawer}>
              <div className={styles.drawerTitle}>
                <Drawer.Title>{shipment?.tracking}</Drawer.Title>
                <Drawer.CloseButton />
              </div>
              <Badge variant="primary">{shipment?.status}</Badge>
              <dl className={styles.details}>
                <dt>To</dt>
                <dd>{shipment?.to}</dd>
                <dt>Carrier</dt>
                <dd>{shipment?.carrier}</dd>
                <dt>Created</dt>
                <dd>{shipment?.date}</dd>
                <dt>Cost</dt>
                <dd>{shipment?.cost}</dd>
              </dl>
            </div>
          </Drawer.StandaloneContentArea>
        </Drawer.Body>
      </Drawer>
    </Drawer.Trigger>
  );
}

function ShipmentsToolbar({ selected }: { selected: number }) {
  // Selecting rows swaps the filters for what can be done to them
  if (selected > 0) {
    return (
      <div className={styles.toolbar}>
        <Text weight="semibold">{selected} selected</Text>
        <div className={styles.grow} />
        <Button variant="outlined" size="sm">
          Void
        </Button>
        <Button size="sm">Buy labels</Button>
      </div>
    );
  }
  return (
    <div className={styles.toolbar}>
      <div className={styles.search}>
        <TextField
          aria-label="Search shipments"
          placeholder="ID, reference, or tracking code"
          iconAtStart={SearchIcon}
          size="sm"
        />
      </div>
      <Button variant="outlined" size="sm" iconAtStart={TuneIcon}>
        Filters
      </Button>
      <div className={styles.grow} />
      <Button variant="outlined" size="sm">
        Request CSV
      </Button>
    </div>
  );
}

function ShipmentsPage() {
  const navigate = useStoryNavigate();
  const [selected, setSelected] = useState<"all" | Set<string>>(
    () => new Set(),
  );
  const [page, setPage] = useState(1);
  const count = selected === "all" ? shipments.length : selected.size;
  return (
    <Page>
      <Page.Header
        title="Shipments"
        actions={(size) => <Button size={size}>Buy label</Button>}
      />
      <Page.StickyBar isBare>
        <ShipmentsToolbar selected={count} />
      </Page.StickyBar>
      <Page.Content>
        <DataGrid
          aria-label="Shipments"
          columns={shipmentColumns}
          rows={shipments}
          renderColumnCell={(column) => String(column.name)}
          renderRowCell={(item) => String(item)}
          selectionMode="multiple"
          selectedKeys={selected}
          onSelectionChange={(keys) =>
            setSelected(keys === "all" ? "all" : new Set([...keys].map(String)))
          }
          onRowAction={(key) => navigate(`#shipments/${key}`)}
          rowActions={(key) => [
            {
              type: "menu",
              renderMenuOverlay: () => (
                <Menu.Overlay
                  onAction={(action) =>
                    action === "view" && navigate(`#shipments/${key}`)
                  }
                >
                  <Menu.Item key="view">View</Menu.Item>
                  <Menu.Item key="return">Create return</Menu.Item>
                  <Menu.Item key="void">Void</Menu.Item>
                </Menu.Overlay>
              ),
            },
          ]}
          // The rows scroll with the page, their column headers stuck
          // under the top bar and the toolbar
          scrollMode="page"
          stickyTop="var(--page-sticky-top)"
          renderFooter={() => (
            <DataGrid.Footer
              start={<Text variant="body2">{shipments.length} shipments</Text>}
              center={
                <DataGrid.Pagination page={page} count={4} onChange={setPage} />
              }
            />
          )}
        />
      </Page.Content>
      <ShipmentDrawer />
    </Page>
  );
}

/**
 * An index: a standard page, full width. Its header's title and actions move
 * up into the top bar as it scrolls, its toolbar sticks under the bar, and
 * the table's column headers stick under the toolbar. Select rows and the
 * toolbar's filters give way to what can be done to them. Open a row and the
 * shipment opens in a drawer kept in the URL.
 */
export const Index: Story = {
  parameters: { initialPage: "#shipments" },
  render: () => (
    <AppFrame>
      <ShipmentsPage />
    </AppFrame>
  ),
};

// ---------------------------------------------------------------------------
// Settings: a standard page, its tabs stuck under the top bar
// ---------------------------------------------------------------------------

const settingsTabs = [
  { key: "billing", label: "Billing" },
  { key: "carriers", label: "Carriers" },
  { key: "users", label: "Users" },
  { key: "administration", label: "Administration" },
];

const users = [
  {
    key: "1",
    name: "Stephen Watkins",
    email: "stephen@example.com",
    role: "Owner",
  },
  { key: "2", name: "Ada Park", email: "ada@example.com", role: "Admin" },
  { key: "3", name: "Luis Ortega", email: "luis@example.com", role: "Member" },
];

/**
 * A form, kept to a form's width at the page's start, with its changes saved
 * from a footer stuck to the window's bottom, within the page. Its buttons
 * end where the form does.
 */
function AdministrationTab() {
  const [name, setName] = useState("Acme Fulfillment");
  const [email, setEmail] = useState("billing@acme.example");
  const isDirty =
    name !== "Acme Fulfillment" || email !== "billing@acme.example";
  return (
    <>
      <Page.Content>
        <div className={`${styles.stack} ${styles.form}`}>
          <Panel title="Company">
            <TextField label="Company name" value={name} onChange={setName} />
            <TextField
              label="Billing email"
              value={email}
              onChange={setEmail}
            />
          </Panel>
          <Panel title="Security">
            <Toggle defaultSelected>Require two-factor authentication</Toggle>
            <Toggle>Allow API keys to be created by members</Toggle>
          </Panel>
        </div>
      </Page.Content>
      <Page.Footer>
        <div className={styles.formActions}>
          {isDirty && (
            <Text color="neutral.600" variant="body2">
              Unsaved changes
            </Text>
          )}
          <Button
            variant="outlined"
            isDisabled={!isDirty}
            onPress={() => {
              setName("Acme Fulfillment");
              setEmail("billing@acme.example");
            }}
          >
            Discard
          </Button>
          <Button isDisabled={!isDirty}>Save</Button>
        </div>
      </Page.Footer>
    </>
  );
}

function SettingsPage() {
  const [, tab = "users"] = (useStoryPage() ?? "").split("/");
  return (
    // One width for every tab, so the tabs hold still as they're switched.
    // A form within keeps to its own width.
    <Page>
      <Page.Header title="Account settings" />
      <Page.StickyBar isFlush>
        <div className={styles.barTabs}>
          <TabNav aria-label="Settings" paddingX="0" paddingTop="0">
            {settingsTabs.map(({ key, label }) => (
              <TabNav.Item
                key={key}
                href={`#settings/${key}`}
                isCurrentPage={key === tab}
              >
                {label}
              </TabNav.Item>
            ))}
          </TabNav>
        </div>
      </Page.StickyBar>
      {tab === "administration" ? (
        <AdministrationTab />
      ) : (
        <Page.Content>
          {tab === "users" ? (
            <Panel title="Users">
              <DataGrid
                aria-label="Users"
                columns={[
                  { key: "name", name: "Name" },
                  { key: "email", name: "Email" },
                  { key: "role", name: "Role" },
                ]}
                rows={users}
                renderColumnCell={(column) => String(column.name)}
                renderRowCell={(item) => String(item)}
              />
            </Panel>
          ) : (
            <div className={styles.cards}>
              <Panel title={tab === "billing" ? "Payment method" : "USPS"}>
                <Text color="neutral.600">
                  {tab === "billing" ? "Visa ending 4242" : "Default carrier"}
                </Text>
              </Panel>
              <Panel title={tab === "billing" ? "Wallet" : "UPS"}>
                <Text color="neutral.600">
                  {tab === "billing" ? "$1,204.18 available" : "Connected"}
                </Text>
              </Panel>
            </div>
          )}
        </Page.Content>
      )}
    </Page>
  );
}

/**
 * Settings: a standard page whose tabs stick under the top bar, each tab in
 * the URL. The sidebar has one Settings item rather than repeating the
 * tabs. The page is one width for every tab, so the tabs hold still;
 * Administration's form keeps to a form's width within it, saved from a
 * footer stuck to the window's bottom within the page.
 */
export const Settings: Story = {
  parameters: { initialPage: "#settings/administration" },
  render: () => (
    <AppFrame>
      <SettingsPage />
    </AppFrame>
  ),
};

// ---------------------------------------------------------------------------
// Record detail: a standard page, with breadcrumbs and a record's header
// ---------------------------------------------------------------------------

const recordSections = [
  { id: "overview", title: "Overview" },
  { id: "usage", title: "Usage" },
  { id: "carriers", title: "Carrier accounts" },
  { id: "api-keys", title: "API keys" },
  { id: "activity", title: "Activity" },
];

function RecordPage() {
  return (
    <Page>
      <Page.Header
        breadcrumbs={[{ label: "Sub-accounts", href: "#sub-accounts" }]}
        title="Acme Fulfillment"
        meta={<Badge variant="success">Active</Badge>}
        description="Child account · Created Mar 2, 2025"
        actions={(size) => (
          <>
            <Button variant="soft" color="support" size={size}>
              Log in as
            </Button>
            <Menu>
              <Menu.Trigger>
                <KebabButton accessibilityLabel="More actions" size={size} />
              </Menu.Trigger>
              <Menu.Overlay placement="bottom right" onAction={() => {}}>
                <Menu.Item key="edit">Edit</Menu.Item>
                <Menu.Item key="deactivate">Deactivate</Menu.Item>
              </Menu.Overlay>
            </Menu>
          </>
        )}
      />
      <Page.Content>
        <div className={styles.withAside}>
          <div className={styles.stack}>
            <Panel title="Overview" id="overview">
              <dl className={styles.details}>
                <dt>Account ID</dt>
                <dd>user_6c4f0a3e</dd>
                <dt>Email</dt>
                <dd>ops@acme.example</dd>
                <dt>Plan</dt>
                <dd>Pay as you go</dd>
                <dt>Parent</dt>
                <dd>EasyPost Partners</dd>
              </dl>
            </Panel>
            <Panel title="Usage" id="usage">
              <div className={styles.kpis}>
                <Kpi label="Shipments, 30 days" value="12,480" />
                <Kpi label="Spend, 30 days" value="$84,210" />
                <Kpi label="On-time delivery" value="96.4%" />
              </div>
            </Panel>
            {recordSections.slice(2).map(({ id, title }) => (
              <Panel key={id} title={title} id={id}>
                <Text color="neutral.600">{title} for this account.</Text>
                <div className={styles.placeholder} />
              </Panel>
            ))}
          </div>
          {/* A long record's sections, linked from beside it */}
          <nav aria-label="On this page" className={styles.aside}>
            <Text variant="overline" color="neutral.600">
              On this page
            </Text>
            {recordSections.map(({ id, title }) => (
              <a key={id} href={`#${id}`} onClick={jumpTo(id)}>
                {title}
              </a>
            ))}
          </nav>
        </div>
      </Page.Content>
    </Page>
  );
}

/** Scrolls to a section in place, rather than through the story's router */
function jumpTo(id: string) {
  return (event: React.MouseEvent) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.kpi}>
      <Text variant="body2" color="neutral.600">
        {label}
      </Text>
      <Text variant="heading4">{value}</Text>
    </div>
  );
}

/**
 * A record's detail: a standard page with breadcrumbs back up, and the
 * record's name, status, and actions in its header. A long record's sections
 * are linked from beside it, stuck under the top bar.
 */
export const RecordDetail: Story = {
  parameters: { initialPage: "#sub-accounts/acme" },
  render: () => (
    <AppFrame>
      <RecordPage />
    </AppFrame>
  ),
};

// ---------------------------------------------------------------------------
// Overview: a standard page of cards, with a side column
// ---------------------------------------------------------------------------

const volume = [42, 55, 48, 61, 70, 66, 74, 81, 77, 90, 86, 95].map(
  (value, index) => ({ week: `week-${index + 1}`, value }),
);

function OverviewPage() {
  return (
    <Page>
      <Page.Header
        title="Good morning, Stephen"
        description="Here's how shipping went this week."
        actions={(size) => <Button size={size}>Buy label</Button>}
      />
      <Page.Content>
        <div className={styles.stack}>
          <div className={styles.kpis}>
            <Kpi label="Shipments" value="3,120" />
            <Kpi label="Spend" value="$21,480" />
            <Kpi label="Delivered on time" value="96.8%" />
            <Kpi label="Exceptions" value="14" />
          </div>
          <div className={styles.withSide}>
            <Panel title="Volume, last 12 weeks">
              <div className={styles.chart} aria-hidden="true">
                {volume.map(({ week, value }) => (
                  <span key={week} style={{ height: `${value}%` }} />
                ))}
              </div>
            </Panel>
            <div className={styles.stack}>
              <Panel title="Get set up">
                <Text color="neutral.600">
                  Connect a carrier account to buy labels at your own rates.
                </Text>
                <Button variant="outlined" size="sm">
                  Connect a carrier
                </Button>
              </Panel>
              <Panel title="Quick links">
                <a href="#api-keys">API keys</a>
                <a href="#webhooks">Webhooks</a>
                <a href="#docs">Documentation</a>
              </Panel>
            </div>
          </div>
        </div>
      </Page.Content>
    </Page>
  );
}

/**
 * An overview: a standard page of cards. A row of figures, then a main
 * column beside a side one, stacked on small screens.
 */
export const Overview: Story = {
  parameters: { initialPage: "#home" },
  render: () => (
    <AppFrame>
      <OverviewPage />
    </AppFrame>
  ),
};

// ---------------------------------------------------------------------------
// Workspace: a page that fills the window, with a panel docked at its end
// ---------------------------------------------------------------------------

function LumaPanel({ onClose }: { onClose: () => void }) {
  return (
    <>
      <div className={styles.chatHeader}>
        <Text variant="subtitle1">Luma Advisor</Text>
        <IconButton
          icon={CloseIcon}
          accessibilityLabel="Close Luma Advisor"
          variant="ghost"
          size="sm"
          color="neutral"
          onPress={onClose}
        />
      </div>
      <div className={styles.chatMessages}>
        <p className={styles.fromMe}>
          Which carrier is cheapest for my light parcels?
        </p>
        <p className={styles.fromLuma}>
          For parcels under 1 lb, USPS Ground Advantage averaged $4.12 over the
          last 30 days, 18% less than Priority Mail.
        </p>
      </div>
      <div className={styles.chatInput}>
        <div className={styles.grow}>
          <TextField aria-label="Message Luma" placeholder="Ask anything" />
        </div>
        <IconButton icon={SendIcon} accessibilityLabel="Send" />
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// The Luma page's dashboards, another app's pages
// ---------------------------------------------------------------------------

const dashboardTabs = [
  { key: "delivery", label: "Delivery performance" },
  { key: "spend", label: "Parcel spend" },
  { key: "open", label: "Open shipments" },
  { key: "benchmarks", label: "Benchmarks" },
  { key: "optimization", label: "Optimization" },
];

/**
 * A stand-in for an embedded Looker dashboard: a page of its own, with its
 * own filters, that scrolls inside its frame
 */
function embeddedDashboard() {
  const tile = (label: string, value: string) =>
    `<div class="tile"><span>${label}</span><strong>${value}</strong></div>`;
  return `<!doctype html><html><head><style>
    body { margin: 0; padding: 20px var(--gutter, 24px); font: 14px/1.4 system-ui, sans-serif; color: #1f2937; background: #fff; }
    .filters { display: flex; gap: 12px; align-items: end; margin-bottom: 20px; }
    .filters label { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #6b7280; }
    .filters span { padding: 6px 12px; border: 1px solid #d1d5db; border-radius: 4px; color: #1f2937; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; }
    .tile { display: flex; flex-direction: column; gap: 8px; padding: 20px; border: 1px solid #e5e7eb; border-radius: 6px; }
    .tile span { color: #6b7280; } .tile strong { font-size: 28px; font-weight: 500; }
    .wide { grid-column: 1 / -1; height: 280px; } @media (min-width: 720px) { .wide { grid-column: span 2; } }
    .full { grid-column: 1 / -1; height: 320px; }
    .chart { border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; color: #6b7280;
      background: linear-gradient(to top, #dbeafe 0 40%, transparent 40%) content-box; }
  </style></head><body>
    <div class="filters">
      <label>Carrier<span>is any value</span></label>
      <label>Service<span>is any value</span></label>
      <label>Created<span>Last 30 days</span></label>
    </div>
    <div class="grid">
      ${tile("Cartons delivered", "2,914")}
      ${tile("Carrier on time", "96.8%")}
      ${tile("Average transit days", "2.7")}
      ${tile("Late packages", "93")}
      <div class="chart wide">Deliveries by region</div>
      <div class="chart wide">Transit days by carrier</div>
      <div class="chart full">On-time rate, last 30 days</div>
      ${tile("Exceptions", "14")}
      ${tile("Returns", "61")}
      ${tile("Average cost", "$7.16")}
      ${tile("Claims", "3")}
    </div>
    <script>
      // Its edges line up with the card's tabs
      const sync = () => document.body.style.setProperty("--gutter",
        getComputedStyle(frameElement).getPropertyValue("--embed-gutter"));
      sync();
      parent.addEventListener("resize", sync);
    </script>
  </body></html>`;
}

function LumaPage() {
  const [, tab = "delivery"] = (useStoryPage() ?? "").split("/");
  const current =
    dashboardTabs.find(({ key }) => key === tab) ?? dashboardTabs[0];
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  return (
    <Page
      variant="workspace"
      panel={
        <Page.Panel aria-label="Luma Advisor" isOpen={isAdvisorOpen}>
          <LumaPanel onClose={() => setIsAdvisorOpen(false)} />
        </Page.Panel>
      }
    >
      <Page.Header
        title="Luma insights"
        logo={<LumaLogo />}
        actions={(size) => (
          <>
            <Button size={size} variant="soft" color="support">
              Luma Select
            </Button>
            <Button
              size={size}
              onPress={() => setIsAdvisorOpen((isOpen) => !isOpen)}
            >
              Luma Advisor
            </Button>
          </>
        )}
      />
      {/* A card fills the rest of the workspace, with the tabs between the
          dashboards and the dashboard itself, another app's page in a frame
          that scrolls on its own */}
      <Page.Content fill>
        <div className={styles.embedCard}>
          <div className={styles.barTabs}>
            <TabNav aria-label="Dashboards" paddingX="0">
              {dashboardTabs.map(({ key, label }) => (
                <TabNav.Item
                  key={key}
                  href={`#luma/${key}`}
                  isCurrentPage={key === current.key}
                >
                  {label}
                </TabNav.Item>
              ))}
            </TabNav>
          </div>
          <iframe
            key={current.key}
            className={styles.embed}
            title={`${current.label} dashboard`}
            srcDoc={embeddedDashboard()}
          />
        </div>
      </Page.Content>
    </Page>
  );
}

/**
 * A workspace: the page fills the window below the top bar and doesn't
 * scroll as a document. Luma's dashboards are another app's pages, Looker's,
 * in a frame that scrolls on its own, since a page in a frame can't scroll
 * with the window. A card fills the rest of the page, with the tabs between
 * the dashboards and the frame in it. The header and tabs are the app's; the
 * filters are the dashboard's own.
 * Luma Advisor opens a chat docked at the end, reaching the window's edge;
 * on small screens it covers the dashboard. Its data isn't split between
 * production and test, so the top bar leaves out the environment menu.
 */
export const Workspace: Story = {
  parameters: { initialPage: "#luma/delivery" },
  render: () => (
    <AppFrame hasEnvironment={false}>
      <LumaPage />
    </AppFrame>
  ),
};

// ---------------------------------------------------------------------------
// Focus mode: the shell without its sidebar, for a flow
// ---------------------------------------------------------------------------

const importSteps = ["Upload", "Map columns", "Review", "Buy"];

const importFile = { name: "holiday-orders.csv", rows: 248 };

const shipmentFields = [
  { key: "name", label: "Recipient name" },
  { key: "street", label: "Street" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "zip", label: "ZIP code" },
  { key: "weight", label: "Weight (oz)" },
  { key: "reference", label: "Reference" },
  { key: "skip", label: "Don't import" },
];

const csvColumns = [
  { key: "Recipient", sample: "Dana Ortiz", field: "name" },
  { key: "Addr1", sample: "118 Elm St", field: "street" },
  { key: "Town", sample: "Boise", field: "city" },
  { key: "St", sample: "ID", field: "state" },
  { key: "Zip", sample: "83702", field: "zip" },
  { key: "Wt", sample: "12", field: "weight" },
  { key: "Order #", sample: "HD-20418", field: "reference" },
  { key: "Gift note", sample: "Happy holidays!", field: "skip" },
];

const issueColumns = [
  { key: "row", name: "Row" },
  { key: "problem", name: "Problem" },
  { key: "value", name: "In your file" },
];

const issueProblems = [
  ["ZIP code doesn't match the city", "83702, Austin"],
  ["Street is missing", "—"],
  ["Weight is 0", "0"],
];

const importIssues = Array.from({ length: 12 }, (_, index) => {
  const [problem, value] = issueProblems[index % issueProblems.length];
  return {
    key: String(index + 1),
    row: String(14 + index * 19),
    problem,
    value,
  };
});

const readyCount = importFile.rows - importIssues.length;

function ImportUpload(props: {
  hasFile: boolean;
  onChoose: (hasFile: boolean) => void;
}) {
  const { hasFile, onChoose } = props;
  return (
    <Panel title="Upload a CSV">
      <Text color="neutral.600">
        One shipment per row. Any column names will do; you&apos;ll match them
        to shipment fields next.
      </Text>
      <div className={styles.dropzone}>
        <Icon symbol={UploadFileIcon} size="lg" color="neutral.500" />
        {hasFile ? (
          <>
            <Text variant="subtitle2">{importFile.name}</Text>
            <Text color="neutral.600" variant="body2">
              {importFile.rows} rows
            </Text>
            <Button variant="link" size="sm" onPress={() => onChoose(false)}>
              Choose another file
            </Button>
          </>
        ) : (
          <>
            <Text variant="subtitle2">Drop a CSV here</Text>
            <Button variant="outlined" size="sm" onPress={() => onChoose(true)}>
              Choose a file
            </Button>
          </>
        )}
      </div>
      <Button variant="link" size="sm">
        Download the template
      </Button>
    </Panel>
  );
}

function ImportMapping() {
  const [mapping, setMapping] = useState(() =>
    Object.fromEntries(csvColumns.map((column) => [column.key, column.field])),
  );
  return (
    <Panel title="Map columns">
      <Text color="neutral.600">
        Match each column in {importFile.name} to a shipment field.
      </Text>
      <div className={styles.mapping} role="table" aria-label="Column mapping">
        <div role="row" className={styles.mappingHead}>
          <span role="columnheader">Column in your file</span>
          <span role="columnheader">First row</span>
          <span role="columnheader">Shipment field</span>
        </div>
        {csvColumns.map((column) => (
          <div role="row" key={column.key}>
            <Text role="cell" variant="subtitle2">
              {column.key}
            </Text>
            <Text role="cell" color="neutral.600" variant="body2">
              {column.sample}
            </Text>
            <div role="cell">
              <Select
                aria-label={`Shipment field for ${column.key}`}
                selectedKey={mapping[column.key]}
                onSelectionChange={(key) =>
                  setMapping((current) => ({
                    ...current,
                    [column.key]: String(key),
                  }))
                }
              >
                {shipmentFields.map((field) => (
                  <Select.Option key={field.key}>{field.label}</Select.Option>
                ))}
              </Select>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function ImportReview() {
  return (
    <div className={styles.stack}>
      <InlineAlert status="warning">
        <InlineAlert.Title>
          {importIssues.length} rows need fixing
        </InlineAlert.Title>
        <InlineAlert.Description>
          {readyCount} rows are ready. Fix these in your file and upload it
          again, or buy the rest and leave these out.
        </InlineAlert.Description>
      </InlineAlert>
      <DataGrid
        aria-label="Rows that need fixing"
        columns={issueColumns}
        rows={importIssues}
        renderColumnCell={(column) => String(column.name)}
        renderRowCell={(item) => String(item)}
        scrollMode="page"
        stickyTop="var(--page-sticky-top)"
      />
    </div>
  );
}

function ImportBuy() {
  return (
    <Panel title="Buy labels">
      <dl className={styles.details}>
        <dt>Labels</dt>
        <dd>{readyCount}</dd>
        <dt>Left out</dt>
        <dd>{importIssues.length} rows that need fixing</dd>
        <dt>Rates</dt>
        <dd>Cheapest service for each, from your carriers</dd>
        <dt>Total</dt>
        <dd>$1,712.40</dd>
      </dl>
    </Panel>
  );
}

function ImportShipments() {
  const [step, setStep] = useState(0);
  const [hasFile, setHasFile] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const navigate = useStoryNavigate();
  const isLast = step === importSteps.length - 1;
  // Mapping and reviewing need the width; choosing a file and paying don't
  const width = step === 1 || step === 2 ? "full" : "narrow";
  return (
    <AppShell className={shellStyles.dashboard}>
      <AppShell.Backdrop>
        <span className={shellStyles.artTop} />
        <span className={shellStyles.artBottom} />
      </AppShell.Backdrop>
      <AppShell.TopBar>
        <AppShell.TopBarStart>
          <IconButton
            icon={CloseIcon}
            accessibilityLabel="Exit"
            variant="ghost"
            size="sm"
            color="neutral"
            onPress={() => setIsLeaving(true)}
          />
          <Text variant="subtitle1">Import shipments</Text>
        </AppShell.TopBarStart>
        <AppShell.TopBarCenter>
          <div className={styles.barStepper}>
            <Stepper activeStepIndex={step}>
              {importSteps.map((label, index) => (
                <Stepper.Step
                  key={label}
                  stepIndex={index}
                  isComplete={index < step}
                  isAccessible={index <= step}
                >
                  {label}
                </Stepper.Step>
              ))}
            </Stepper>
          </div>
        </AppShell.TopBarCenter>
        <AppShell.TopBarEnd>
          <IconButton
            icon={HelpIcon}
            accessibilityLabel="Help"
            variant="ghost"
            size="sm"
            color="neutral"
          />
        </AppShell.TopBarEnd>
      </AppShell.TopBar>
      <AppShell.Main>
        <Page width={width}>
          <Page.Content>
            {step === 0 && (
              <ImportUpload hasFile={hasFile} onChoose={setHasFile} />
            )}
            {step === 1 && <ImportMapping />}
            {step === 2 && <ImportReview />}
            {step === 3 && <ImportBuy />}
          </Page.Content>
          <Page.Footer>
            <Button
              variant="outlined"
              isDisabled={step === 0}
              onPress={() => setStep((s) => s - 1)}
            >
              Back
            </Button>
            <Button
              isDisabled={!hasFile}
              onPress={() =>
                isLast ? navigate("#shipments") : setStep((s) => s + 1)
              }
            >
              {isLast ? `Buy ${readyCount} labels` : "Next"}
            </Button>
          </Page.Footer>
        </Page>
      </AppShell.Main>
      <Modal.Trigger isOpen={isLeaving} onOpenChange={setIsLeaving}>
        <span hidden />
        <Modal>
          <Modal.Header>Leave the import?</Modal.Header>
          <Modal.Body>
            <Text>Your file and column choices won&apos;t be saved.</Text>
          </Modal.Body>
          <Modal.Footer
            primaryAction={{
              content: "Leave",
              onAction: () => {
                setIsLeaving(false);
                navigate("#shipments");
              },
            }}
            secondaryAction={{
              content: "Keep going",
              onAction: () => setIsLeaving(false),
            }}
          />
        </Modal>
      </Modal.Trigger>
    </AppShell>
  );
}

/**
 * Focus mode: the shell without its sidebar, for a flow long enough to need
 * the room and to lose work if left halfway, such as importing shipments from
 * a CSV. Its way out, title, and steps are in the top bar, and leaving asks
 * first. The page inside is a standard one, narrow to choose a file and pay,
 * full width to map columns and review, with Back and Next in a footer stuck
 * to the window's bottom.
 */
export const FocusMode: Story = {
  parameters: { initialPage: "#import" },
  render: () => <ImportShipments />,
};
