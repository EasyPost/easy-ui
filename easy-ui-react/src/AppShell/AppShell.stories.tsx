import { Meta, StoryObj } from "@storybook/react-vite";
import BarChartIcon from "@easypost/easy-ui-icons/BarChart";
import CampaignIcon from "@easypost/easy-ui-icons/Campaign";
import ChevronRightIcon from "@easypost/easy-ui-icons/ChevronRight400";
import CodeIcon from "@easypost/easy-ui-icons/Code";
import DescriptionIcon from "@easypost/easy-ui-icons/Description";
import HelpIcon from "@easypost/easy-ui-icons/Help";
import HistoryIcon from "@easypost/easy-ui-icons/History";
import HomeIcon from "@easypost/easy-ui-icons/Home";
import KeyIcon from "@easypost/easy-ui-icons/Key";
import LeftPanelOpenIcon from "@easypost/easy-ui-icons/LeftPanelOpen";
import LocalShippingIcon from "@easypost/easy-ui-icons/LocalShipping";
import MenuBookIcon from "@easypost/easy-ui-icons/MenuBook";
import MoreVertIcon from "@easypost/easy-ui-icons/MoreVert";
import RadarIcon from "@easypost/easy-ui-icons/Radar";
import ReceiptIcon from "@easypost/easy-ui-icons/Receipt";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import SettingsIcon from "@easypost/easy-ui-icons/Settings";
import StorefrontIcon from "@easypost/easy-ui-icons/Storefront";
import SupportIcon from "@easypost/easy-ui-icons/Support";
import TerminalIcon from "@easypost/easy-ui-icons/Terminal";
import WebhookIcon from "@easypost/easy-ui-icons/Webhook";
import React, { ReactNode, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, ButtonSize } from "../Button";
import { Card } from "../Card";
import { DataGrid } from "../DataGrid";
import { Icon } from "../Icon";
import { IconButton } from "../IconButton";
import { Menu } from "../Menu";
import { Sidebar, SidebarProviderProps, useSidebar } from "../Sidebar";
import { DOCK_BREAKPOINTS } from "../Sidebar/SidebarProvider";
import { PageGroup, PageItem } from "../Sidebar/SidebarStoryPages";
import { Stepper } from "../Stepper";
import { Text } from "../Text";
import { TextField } from "../TextField";
import { UnstyledButton } from "../UnstyledButton";
import { EasyPostDocsLogo } from "../utilities/EasyPostDocsLogo";
import { EasyPostLogo } from "../utilities/EasyPostLogo";
import { EasyPostMark } from "../utilities/EasyPostMark";
import { StoryPagesDecorator } from "../utilities/storybook";
import { useMediaQuery } from "../utilities/useMediaQuery";
import { AddressVerificationGuide, guideSections } from "./AppShellDocsGuide";
import { DocsNavNode, docsCurrentHref, docsNav } from "./AppShellDocsNav";
import { AppShell, useAppShellTopBar, useIsUnderTopBar } from "./index";

import styles from "./AppShellStories.module.scss";

type Story = StoryObj<typeof Sidebar.Provider>;

const meta: Meta<typeof Sidebar.Provider> = {
  title: "Components/AppShell",
  component: Sidebar.Provider,
  args: { dockAt: "lg" },
  argTypes: {
    dockAt: {
      control: "select",
      options: ["xs", "sm", "md", "lg", "xl", "never"],
    },
    children: { control: false },
  },
  // Following a sidebar link makes its page current, as in an app
  decorators: [StoryPagesDecorator],
  parameters: {
    initialPage: "#shipments",
    layout: "fullscreen",
    // Each story is a whole page, in its own frame on the docs page
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
};
export default meta;

// ---------------------------------------------------------------------------
// The dashboard: its nav, menus, and look are its own content and tokens
// ---------------------------------------------------------------------------

function DashboardSidebar() {
  return (
    <Sidebar aria-label="Main">
      <Sidebar.Header>
        <a href="#home" className={styles.logo} aria-label="EasyPost home">
          <EasyPostLogo />
        </a>
        {/* On the rail the toggle is the product's mark till it's pointed at */}
        <Sidebar.Trigger>
          {({ state, isHovered }) =>
            state === "rail" && !isHovered ? (
              <span className={styles.mark} aria-hidden="true">
                <EasyPostMark />
              </span>
            ) : undefined
          }
        </Sidebar.Trigger>
      </Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Section>
          <PageItem href="#home" icon={HomeIcon}>
            Home
          </PageItem>
          {/* The parent's dot says something inside wants a look; the child says how much */}
          <Sidebar.Group
            label="Shipments"
            icon={LocalShippingIcon}
            badge={
              <Sidebar.Badge variant="primary" aria-label="Batches to review" />
            }
          >
            <PageItem href="#shipments">All shipments</PageItem>
            <PageItem
              href="#batches"
              badge={
                <Sidebar.Badge variant="primary" aria-label="3 to review">
                  3
                </Sidebar.Badge>
              }
            >
              Batches
            </PageItem>
            <PageItem href="#scan-forms">Scan forms</PageItem>
            <PageItem href="#pickups">Pickups</PageItem>
          </Sidebar.Group>
          <PageItem
            href="#claims"
            icon={DescriptionIcon}
            badge={
              <Sidebar.Badge variant="alert" aria-label="2 need attention">
                2
              </Sidebar.Badge>
            }
          >
            Claims
          </PageItem>
          <Sidebar.Group label="Analytics" icon={BarChartIcon}>
            <PageItem href="#usage">Usage</PageItem>
            <PageItem href="#carriers">Carrier performance</PageItem>
          </Sidebar.Group>
        </Sidebar.Section>
        <Sidebar.Section title="Products">
          <PageItem href="#ship" icon={StorefrontIcon}>
            EasyPost Ship
          </PageItem>
          <PageItem href="#billing" icon={ReceiptIcon}>
            Billing
          </PageItem>
        </Sidebar.Section>
      </Sidebar.Content>
      <Sidebar.Footer>
        <Sidebar.Section title="Developers" className={styles.grow}>
          <PageItem href="#api-keys" icon={KeyIcon}>
            API keys
          </PageItem>
          <PageItem href="#webhooks" icon={WebhookIcon}>
            Webhooks
          </PageItem>
        </Sidebar.Section>
      </Sidebar.Footer>
    </Sidebar>
  );
}

function DashboardMenus() {
  return (
    <>
      <Menu>
        <Menu.Trigger>
          <IconButton
            icon={HelpIcon}
            accessibilityLabel="Help"
            variant="ghost"
            size="sm"
            color="neutral"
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
            color="neutral"
          />
        </Menu.Trigger>
        <Menu.Overlay placement="bottom right" onAction={() => {}}>
          <Menu.Section title="Settings">
            <Menu.Item key="account">Account</Menu.Item>
            <Menu.Item key="carriers">Carriers</Menu.Item>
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
    </>
  );
}

const shipmentColumns = [
  { key: "date", name: "Date" },
  { key: "to", name: "To" },
  { key: "status", name: "Status" },
  { key: "tracking", name: "Tracking code" },
  { key: "cost", name: "Cost" },
];

const cities = ["Boise, ID", "Austin, TX", "Portland, ME", "Tulsa, OK"];
const statuses = ["In transit", "Delivered", "Pre-transit", "Out for delivery"];
const shipmentRows = Array.from({ length: 24 }, (_, index) => ({
  key: index,
  date: `Dec ${String(10 - (index % 9)).padStart(2, "0")}, 2026`,
  to: cities[index % cities.length],
  status: statuses[index % statuses.length],
  tracking: `9400 1112 0206 ${String(4417 + index * 37).padStart(4, "0")}`,
  cost: `$${(6.42 + index * 0.37).toFixed(2)}`,
}));

/**
 * The dashboard's page header, its own rather than the shell's. Once its
 * title scrolls under the top bar, the title and actions move up into the
 * bar's slots. Its own actions go inert meanwhile, so each action is found,
 * tabbed to, and read once.
 */
function PageHeader(props: {
  title: string;
  description: ReactNode;
  /**
   * The page's buttons, at the size they're given: full size in the page,
   * small in the top bar
   */
  actions: (size: ButtonSize) => ReactNode;
}) {
  const { title, description, actions } = props;
  const titleRef = useRef<HTMLDivElement>(null);
  const isUnder = useIsUnderTopBar(titleRef);
  const { titleSlot, actionsSlot } = useAppShellTopBar();
  // On small screens the bar has room for the title alone, so the buttons
  // stay in the page and scroll away with it
  const hasRoomForActions = useMediaQuery(
    `(min-width: ${DOCK_BREAKPOINTS.md})`,
  );
  const hasActionsInBar = isUnder && hasRoomForActions && Boolean(actionsSlot);

  return (
    <div className={styles.pageHeader}>
      <div ref={titleRef} className={styles.pageHeaderText}>
        <Text as="h1" variant="heading4">
          {title}
        </Text>
        <Text variant="body2" color="neutral.600">
          {description}
        </Text>
      </div>
      <div className={styles.pageHeaderActions} inert={hasActionsInBar}>
        {actions("md")}
      </div>
      {isUnder &&
        titleSlot &&
        createPortal(
          // Not a heading: the page's `h1` is still the one in the page
          <Text variant="heading5" truncate>
            {title}
          </Text>,
          titleSlot,
        )}
      {hasActionsInBar &&
        actionsSlot &&
        createPortal(actions("sm"), actionsSlot)}
    </div>
  );
}

function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Shipments"
        description="Every shipment on this account."
        actions={(size) => (
          <>
            <Button color="inverse" size={size}>
              Export
            </Button>
            <Button size={size}>Buy label</Button>
          </>
        )}
      />
      <div className={styles.page}>
        <div className={styles.panel}>
          <div className={styles.filters}>
            <div className={styles.grow}>
              <TextField
                aria-label="Search shipments"
                placeholder="ID, reference, or tracking code"
                iconAtStart={SearchIcon}
                size="sm"
              />
            </div>
            <Button variant="outlined" size="sm">
              Request CSV
            </Button>
          </div>
          <DataGrid
            aria-label="Shipments"
            columns={shipmentColumns}
            rows={shipmentRows}
            renderColumnCell={(column) => String(column.name)}
            renderRowCell={(item) => String(item)}
          />
        </div>
      </div>
    </>
  );
}

function DashboardShell(args: SidebarProviderProps) {
  return (
    <Sidebar.Provider {...args}>
      <AppShell className={styles.dashboard}>
        <AppShell.Backdrop>
          <span className={styles.artTop} />
          <span className={styles.artBottom} />
        </AppShell.Backdrop>
        <AppShell.Sidebar>
          <DashboardSidebar />
        </AppShell.Sidebar>
        <AppShell.TopBar>
          <AppShell.TopBarStart>
            <TopBarBrand href="#home" label="EasyPost home" />
          </AppShell.TopBarStart>
          <AppShell.TopBarEnd>
            <DashboardMenus />
          </AppShell.TopBarEnd>
        </AppShell.TopBar>
        <AppShell.Main>
          <DashboardPage />
        </AppShell.Main>
      </AppShell>
    </Sidebar.Provider>
  );
}

/**
 * The dashboard's shell, as in the unified nav prototype: a frosted top bar
 * over a grey page with white cards and corner art. Scroll the page, and its
 * header's title and actions move up into the top bar. The menus, the
 * product's mark on the rail toggle, and the look are the dashboard's own
 * content and token values.
 */
export const Dashboard: Story = {
  render: DashboardShell,
};

/** The dashboard with its sidebar on the rail. */
export const DashboardRail: Story = {
  args: { defaultRail: true },
  render: DashboardShell,
};

/**
 * The dashboard on a small screen. The sidebar opens over the page from the
 * top bar's menu button, and the page behind it is inert.
 */
export const DashboardSmallScreen: Story = {
  globals: { viewport: { value: "xs", isRotated: false } },
  render: DashboardShell,
};

// ---------------------------------------------------------------------------
// The docs site: the dashboard's shell, with its own logo, nav, and search
// ---------------------------------------------------------------------------

const docsNavIcons = {
  api: CodeIcon,
  carriers: LocalShippingIcon,
  guides: MenuBookIcon,
  libraries: TerminalIcon,
};

/**
 * One node of the docs nav: a page, or a group of pages that may have a page
 * of its own, as the site's folders do
 */
function renderDocsNav(node: DocsNavNode) {
  const { label, href, icon, children } = node;
  const symbol = icon ? docsNavIcons[icon] : undefined;
  if (!children) {
    return (
      <PageItem key={href} href={href} icon={symbol}>
        {label}
      </PageItem>
    );
  }
  return (
    <PageGroup key={href ?? label} label={label} href={href} icon={symbol}>
      {children.map(renderDocsNav)}
    </PageGroup>
  );
}

// The site's categories with pages under them, and those that are a page alone
const docsCategories = docsNav.filter((node) => node.children);
const docsPages = docsNav.filter((node) => !node.children);

/**
 * The docs site's real nav, built from its pages. Each category is a titled
 * section, with its groups straight under it, so nothing nests more than it
 * must. Those groups have no icons, so on the rail the categories are groups
 * of their own again, as icons, and choosing one widens the sidebar to them.
 */
function DocsNav() {
  const { isRailShown } = useSidebar();
  if (isRailShown) {
    return (
      <Sidebar.Section>{docsCategories.map(renderDocsNav)}</Sidebar.Section>
    );
  }
  return (
    <>
      {docsCategories.map(({ label, icon, children }) => (
        <Sidebar.Section
          key={label}
          title={label}
          icon={icon ? docsNavIcons[icon] : undefined}
        >
          {children?.map(renderDocsNav)}
        </Sidebar.Section>
      ))}
    </>
  );
}

function DocsSidebar() {
  return (
    <Sidebar aria-label="Docs" wrapLabels>
      <Sidebar.Header>
        <a href="#docs" className={styles.docsBrand} aria-label="EasyPost docs">
          <EasyPostDocsLogo />
        </a>
        {/* On the rail the toggle is the product's mark till it's pointed at */}
        <Sidebar.Trigger>
          {({ state, isHovered }) =>
            state === "rail" && !isHovered ? (
              <span className={styles.mark} aria-hidden="true">
                <EasyPostMark />
              </span>
            ) : undefined
          }
        </Sidebar.Trigger>
      </Sidebar.Header>
      <Sidebar.Content>
        <DocsNav />
      </Sidebar.Content>
      <Sidebar.Footer>
        <Sidebar.Section>
          {docsPages.map(renderDocsNav)}
          <PageItem href="#releases" icon={CampaignIcon}>
            Release Notes
          </PageItem>
        </Sidebar.Section>
      </Sidebar.Footer>
    </Sidebar>
  );
}

/**
 * The menu button and the mark beside it, while the sidebar and its logo are
 * away. They're a group, spaced by what's drawn rather than by their boxes.
 */
function TopBarBrand({ href, label }: { href: string; label: string }) {
  const { isDocked } = useSidebar();
  if (isDocked) {
    return null;
  }
  return (
    <div className={styles.topBarBrand}>
      <Sidebar.Trigger />
      <a href={href} className={styles.topBarMark} aria-label={label}>
        <EasyPostMark />
      </a>
    </div>
  );
}

const docsLinks = [
  { label: "Help", icon: SupportIcon, href: "#help" },
  { label: "Releases", icon: HistoryIcon, href: "#releases" },
  { label: "Status", icon: RadarIcon, href: "#status" },
];

/**
 * The docs site's links and login, at the top bar's end. Labelled while the
 * sidebar is docked; on smaller screens they fold into one menu, leaving room
 * for the search.
 */
function DocsTopBarLinks() {
  const { isDocked } = useSidebar();
  return (
    <>
      {isDocked ? (
        docsLinks.map(({ label, icon, href }) => (
          <Button
            key={label}
            href={href}
            iconAtStart={icon}
            variant="ghost"
            size="sm"
            color="neutral"
          >
            {label}
          </Button>
        ))
      ) : (
        <Menu>
          <Menu.Trigger>
            <IconButton
              icon={MoreVertIcon}
              accessibilityLabel="More"
              variant="ghost"
              size="sm"
              color="neutral"
            />
          </Menu.Trigger>
          <Menu.Overlay placement="bottom right" onAction={() => {}}>
            {docsLinks.map(({ label, href }) => (
              <Menu.Item key={label} href={href}>
                {label}
              </Menu.Item>
            ))}
          </Menu.Overlay>
        </Menu>
      )}
      <UnstyledButton href="#login" className={styles.softButton}>
        Login
      </UnstyledButton>
    </>
  );
}

/** Search, always in the top bar, at its start */
function DocsSearch() {
  return (
    <div className={styles.docsSearch}>
      <TextField
        aria-label="Search docs"
        placeholder="Search docs"
        iconAtStart={SearchIcon}
        size="sm"
      />
    </div>
  );
}

const docsBreadcrumbs = [
  { label: "Home", href: "#home" },
  { label: "Guides", href: "#guides" },
  { label: "Address Verification" },
];

/** Where the page sits in the docs, above its title */
function DocsBreadcrumbs() {
  return (
    <nav aria-label="Breadcrumbs" className={styles.breadcrumbs}>
      <ol>
        {docsBreadcrumbs.map(({ label, href }) => (
          <li key={label}>
            {href ? (
              <>
                <a href={href}>{label}</a>
                <Icon symbol={ChevronRightIcon} size="xs" />
              </>
            ) : (
              <span aria-current="page">{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function DocsPage() {
  return (
    <div className={styles.docsMain}>
      <div className={styles.docsLayout}>
        <article className={styles.docsArticle}>
          <DocsBreadcrumbs />
          <AddressVerificationGuide />
        </article>
        {/* Free layout inside the page: the docs site's table of contents */}
        <nav aria-label="On this page" className={styles.toc}>
          <Text variant="overline" color="neutral.600">
            On this page
          </Text>
          {guideSections.map(({ id, title }) => (
            <a key={id} href={`#${id}`}>
              {title}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}

function DocsShell(args: SidebarProviderProps) {
  return (
    <Sidebar.Provider {...args}>
      <AppShell className={`${styles.dashboard} ${styles.docsSite}`}>
        <AppShell.Backdrop>
          <span className={styles.artTop} />
          <span className={styles.artBottom} />
        </AppShell.Backdrop>
        <AppShell.Sidebar>
          <DocsSidebar />
        </AppShell.Sidebar>
        <AppShell.TopBar>
          <AppShell.TopBarStart>
            <TopBarBrand href="#docs" label="EasyPost docs" />
            <DocsSearch />
          </AppShell.TopBarStart>
          <AppShell.TopBarEnd>
            <DocsTopBarLinks />
          </AppShell.TopBarEnd>
        </AppShell.TopBar>
        <AppShell.Main>
          <DocsPage />
        </AppShell.Main>
      </AppShell>
    </Sidebar.Provider>
  );
}

/**
 * The docs site, in the dashboard's shell and look: its own logo and nav in
 * the sidebar, and search always at the top bar's start. The page is the
 * docs site's Address Verification Guide, in the site's own format, with a
 * table of contents beside it on wide screens.
 */
export const DocsSite: Story = {
  parameters: { initialPage: docsCurrentHref },
  render: DocsShell,
};

/**
 * The docs site on a small screen: the menu button and search share the top
 * bar's start, and the sidebar opens over the page.
 */
export const DocsSiteSmallScreen: Story = {
  parameters: { initialPage: docsCurrentHref },
  globals: { viewport: { value: "xs", isRotated: false } },
  render: DocsShell,
};

// ---------------------------------------------------------------------------
// A focused flow, with no sidebar
// ---------------------------------------------------------------------------

const STEPS = ["Addresses", "Parcel", "Rates", "Review"];

function FocusedFlow() {
  const [step, setStep] = useState(1);
  return (
    <AppShell>
      <AppShell.TopBar>
        <AppShell.TopBarStart>
          <AppShell.BackButton
            href="#shipments"
            aria-label="Back to shipments"
          />
          <span className={styles.brand}>
            <EasyPostLogo />
          </span>
          <Text variant="subtitle1">Create a shipment</Text>
        </AppShell.TopBarStart>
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
        <AppShell.FocusedLayout>
          <AppShell.FocusedContent>
            <div className={styles.wizard}>
              <Stepper activeStepIndex={step}>
                {STEPS.map((label, index) => (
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
              <Card>
                <Text as="h2" variant="heading5">
                  {STEPS[step]}
                </Text>
                <Text color="neutral.600">The step&apos;s form goes here.</Text>
              </Card>
              <div className={styles.wizardActions}>
                <Button
                  variant="outlined"
                  isDisabled={step === 0}
                  onPress={() => setStep((s) => s - 1)}
                >
                  Back
                </Button>
                <Button
                  isDisabled={step === STEPS.length - 1}
                  onPress={() => setStep((s) => s + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </AppShell.FocusedContent>
          <AppShell.SidePanel aria-label="Summary">
            <Text as="h2" variant="subtitle1">
              Summary
            </Text>
            <Text color="neutral.600">
              From San Francisco, CA to Austin, TX. One parcel, 2 lb.
            </Text>
          </AppShell.SidePanel>
        </AppShell.FocusedLayout>
      </AppShell.Main>
    </AppShell>
  );
}

/**
 * A focused flow, in place of `FocusedProductLayout`: no sidebar, a back
 * button in the top bar, a side panel, and room for a wizard's steps.
 */
export const Focused: Story = {
  render: () => <FocusedFlow />,
};

// ---------------------------------------------------------------------------
// The slot takes any element
// ---------------------------------------------------------------------------

function CustomRail({ children }: { children: ReactNode }) {
  return (
    <nav aria-label="Workspaces" className={styles.customRail}>
      {children}
    </nav>
  );
}

/**
 * The sidebar slot holding an element of the app's own, with no
 * `Sidebar.Provider`: here, a narrow rail of workspaces. The slot docks it
 * beside the page, and it sets its own width.
 */
export const CustomSidebarSlot: Story = {
  render: () => (
    <AppShell>
      <AppShell.Sidebar>
        <CustomRail>
          {["A", "B", "C"].map((workspace, index) => (
            <a
              key={workspace}
              href={`#workspace-${workspace}`}
              aria-current={index === 0 ? "page" : undefined}
              aria-label={`Workspace ${workspace}`}
              className={styles.workspace}
            >
              {workspace}
            </a>
          ))}
          <IconButton
            icon={LeftPanelOpenIcon}
            accessibilityLabel="More workspaces"
            variant="ghost"
            color="neutral"
          />
        </CustomRail>
      </AppShell.Sidebar>
      <AppShell.TopBar>
        <AppShell.TopBarStart>
          <Text variant="subtitle1">Workspace A</Text>
        </AppShell.TopBarStart>
        <AppShell.TopBarEnd>
          <Icon symbol={CodeIcon} />
        </AppShell.TopBarEnd>
      </AppShell.TopBar>
      <AppShell.Main>
        <div className={styles.cards}>
          <Card>
            <Text>Anything can go in the sidebar slot.</Text>
          </Card>
        </div>
      </AppShell.Main>
    </AppShell>
  ),
};
