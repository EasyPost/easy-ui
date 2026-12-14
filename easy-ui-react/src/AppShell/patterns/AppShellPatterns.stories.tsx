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
import WebhookIcon from "@easypost/easy-ui-icons/Webhook";
import React, { ReactNode, useState } from "react";
import { Badge } from "../../Badge";
import { Button } from "../../Button";
import { DataGrid } from "../../DataGrid";
import { Drawer } from "../../Drawer";
import { IconButton } from "../../IconButton";
import { KebabButton } from "../../KebabButton";
import { Menu } from "../../Menu";
import { Modal } from "../../Modal";
import { Sidebar, SidebarItemProps } from "../../Sidebar";
import { Stepper } from "../../Stepper";
import { TabNav } from "../../TabNav";
import { Text } from "../../Text";
import { TextField } from "../../TextField";
import { Toggle } from "../../Toggle";
import { EasyPostLogo } from "../../utilities/EasyPostLogo";
import { EasyPostMark } from "../../utilities/EasyPostMark";
import {
  StoryPagesDecorator,
  useStoryNavigate,
  useStoryPage,
} from "../../utilities/storybook";
import { AppShell } from "../index";
import { DashboardMenus, TopBarBrand } from "./DashboardChrome";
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

/**
 * The app's frame: the sidebar, and a top bar with test mode and the app's
 * menus at its end. Test mode tints the top bar, and what's stuck under it,
 * through the shell's tokens.
 */
function AppFrame({ children }: { children: ReactNode }) {
  const [isTestMode, setIsTestMode] = useState(false);
  return (
    <Sidebar.Provider>
      <AppShell
        className={`${shellStyles.dashboard} ${
          isTestMode ? shellStyles.testMode : ""
        }`}
      >
        <AppShell.Sidebar>
          <AppSidebar />
        </AppShell.Sidebar>
        <AppShell.TopBar>
          <AppShell.TopBarStart>
            <TopBarBrand href="#home" label="EasyPost home" />
          </AppShell.TopBarStart>
          <AppShell.TopBarEnd>
            <Toggle isSelected={isTestMode} onChange={setIsTestMode}>
              Test mode
            </Toggle>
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
        actions={(size) => (
          <>
            <Button color="inverse" size={size}>
              Export
            </Button>
            <Button size={size}>Buy label</Button>
          </>
        )}
      />
      <Page.StickyBar>
        <ShipmentsToolbar selected={count} />
      </Page.StickyBar>
      <Page.Content>
        <div className={styles.table}>
          <DataGrid
            aria-label="Shipments"
            columns={shipmentColumns}
            rows={shipments}
            renderColumnCell={(column) => String(column.name)}
            renderRowCell={(item) => String(item)}
            selectionMode="multiple"
            selectedKeys={selected}
            onSelectionChange={(keys) =>
              setSelected(
                keys === "all" ? "all" : new Set([...keys].map(String)),
              )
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
                start={
                  <Text variant="body2">{shipments.length} shipments</Text>
                }
                center={
                  <DataGrid.Pagination
                    page={page}
                    count={4}
                    onChange={setPage}
                  />
                }
              />
            )}
          />
        </div>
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
 * A form's page: narrow, with its changes saved from a footer stuck to the
 * window's bottom, within the page
 */
function AdministrationTab() {
  const [name, setName] = useState("Acme Fulfillment");
  const [email, setEmail] = useState("billing@acme.example");
  const isDirty =
    name !== "Acme Fulfillment" || email !== "billing@acme.example";
  return (
    <>
      <Page.Content>
        <div className={styles.stack}>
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
      </Page.Footer>
    </>
  );
}

function SettingsPage() {
  const [, tab = "users"] = (useStoryPage() ?? "").split("/");
  return (
    // Each tab is as wide as it needs: the form narrow, the rest full
    <Page width={tab === "administration" ? "narrow" : "full"}>
      <Page.Header title="Account settings" />
      <Page.StickyBar>
        <div className={styles.barTabs}>
          <TabNav aria-label="Settings">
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
 * tabs. Each tab is as wide as it needs: Administration is a narrow form,
 * saved from a footer stuck to the window's bottom within the page.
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
            <Button color="inverse" size={size}>
              Log in as
            </Button>
            <Menu>
              <Menu.Trigger>
                <KebabButton accessibilityLabel="More actions" size="sm" />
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

const insights = [
  "Ground Advantage is 18% cheaper than Priority for your parcels under 1 lb.",
  "Deliveries to the Northeast slowed 0.6 days this week.",
  "UPS surcharges rose on 212 shipments to residential addresses.",
  "Your return rate fell to 2.1%, its lowest this quarter.",
  "FedEx Home Delivery would have saved $1,480 on oversized parcels.",
  "Most of your exceptions are address issues in two ZIP codes.",
];

function LumaPanel({ onClose }: { onClose: () => void }) {
  return (
    <>
      <div className={styles.chatHeader}>
        <Text variant="subtitle1">Ask Luma</Text>
        <IconButton
          icon={CloseIcon}
          accessibilityLabel="Close Luma"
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

function LumaPage() {
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  return (
    <Page
      variant="workspace"
      panel={
        <Page.Panel aria-label="Ask Luma" isOpen={isPanelOpen}>
          <LumaPanel onClose={() => setIsPanelOpen(false)} />
        </Page.Panel>
      }
    >
      <Page.Header
        title="Luma insights"
        actions={(size) =>
          !isPanelOpen && (
            <Button size={size} onPress={() => setIsPanelOpen(true)}>
              Ask Luma
            </Button>
          )
        }
      />
      <Page.Content>
        <div className={styles.stack}>
          <div className={styles.kpis}>
            <Kpi label="Potential savings" value="$6,240" />
            <Kpi label="Insights this week" value="18" />
          </div>
          {[1, 2].flatMap((round) =>
            insights.map((insight) => (
              <Panel key={`${round}-${insight}`}>
                <Text>{insight}</Text>
              </Panel>
            )),
          )}
        </div>
      </Page.Content>
    </Page>
  );
}

/**
 * A workspace: the page fills the window below the top bar and doesn't
 * scroll as a document. Its insights scroll on their own, beside a chat
 * docked at its end, reaching the window's edge. On small screens the chat
 * covers the insights.
 */
export const Workspace: Story = {
  parameters: { initialPage: "#luma" },
  render: () => (
    <AppFrame>
      <LumaPage />
    </AppFrame>
  ),
};

// ---------------------------------------------------------------------------
// Focus mode: the shell without its sidebar, for a flow
// ---------------------------------------------------------------------------

const steps = ["Addresses", "Parcel", "Carrier and service", "Review"];

function CreateLabel() {
  const [step, setStep] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const navigate = useStoryNavigate();
  return (
    <AppShell className={shellStyles.dashboard}>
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
          <Text variant="subtitle1">Create a label</Text>
        </AppShell.TopBarStart>
        <AppShell.TopBarCenter>
          <div className={styles.barStepper}>
            <Stepper activeStepIndex={step}>
              {steps.map((label, index) => (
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
        <Page width="narrow">
          <Page.Content>
            <Panel title={steps[step]}>
              <Text color="neutral.600" variant="body2">
                Step {step + 1} of {steps.length}
              </Text>
              <TextField label="Name" />
              <TextField label="Street" />
              <div className={styles.cards}>
                <TextField label="City" />
                <TextField label="ZIP code" />
              </div>
            </Panel>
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
              onPress={() =>
                step === steps.length - 1
                  ? navigate("#shipments")
                  : setStep((s) => s + 1)
              }
            >
              {step === steps.length - 1 ? "Buy label" : "Next"}
            </Button>
          </Page.Footer>
        </Page>
      </AppShell.Main>
      <Modal.Trigger isOpen={isLeaving} onOpenChange={setIsLeaving}>
        <span hidden />
        <Modal>
          <Modal.Header>Leave without buying?</Modal.Header>
          <Modal.Body>
            <Text>This label&apos;s details won&apos;t be saved.</Text>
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
              content: "Keep editing",
              onAction: () => setIsLeaving(false),
            }}
          />
        </Modal>
      </Modal.Trigger>
    </AppShell>
  );
}

/**
 * Focus mode: the shell without its sidebar, for a flow such as creating a
 * label. Its way out, title, and steps are in the top bar, and leaving asks
 * first. The page inside is a standard one, narrow, with Back and Next in a
 * footer stuck to the window's bottom.
 */
export const FocusMode: Story = {
  parameters: { initialPage: "#create-label" },
  render: () => <CreateLabel />,
};
