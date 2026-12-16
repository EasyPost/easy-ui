import { Meta, StoryObj } from "@storybook/react-vite";
import CampaignIcon from "@easypost/easy-ui-icons/Campaign";
import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
import ChevronRightIcon from "@easypost/easy-ui-icons/ChevronRight400";
import CloseIcon from "@easypost/easy-ui-icons/Close";
import CodeIcon from "@easypost/easy-ui-icons/Code";
import HelpIcon from "@easypost/easy-ui-icons/Help";
import LocalShippingIcon from "@easypost/easy-ui-icons/LocalShipping";
import MenuBookIcon from "@easypost/easy-ui-icons/MenuBook";
import RadarIcon from "@easypost/easy-ui-icons/Radar";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import SupportIcon from "@easypost/easy-ui-icons/Support";
import TerminalIcon from "@easypost/easy-ui-icons/Terminal";
import React, { ReactNode, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "../Button";
import { Card } from "../Card";
import { Icon } from "../Icon";
import { IconButton } from "../IconButton";
import { KebabButton } from "../KebabButton";
import { Menu } from "../Menu";
import { Sidebar, SidebarProviderProps, useSidebar } from "../Sidebar";
import { PageGroup, PageItem } from "../Sidebar/SidebarStoryPages";
import { Stepper } from "../Stepper";
import { TabNav } from "../TabNav";
import { Text } from "../Text";
import { TextField } from "../TextField";
import { Toggle } from "../Toggle";
import { EasyPostDocsLogo } from "../utilities/EasyPostDocsLogo";
import { EasyPostLogo } from "../utilities/EasyPostLogo";
import { EasyPostDocsMark } from "../utilities/EasyPostDocsMark";
import { StoryPagesDecorator, useStoryPage } from "../utilities/storybook";
import { useRouterLinkProps } from "../utilities/router";
import { AddressVerificationGuide, guideSections } from "./AppShellDocsGuide";
import { DocsNavNode, docsCurrentHref, docsNav } from "./AppShellDocsNav";
import { AppShell } from "./index";
import { DashboardApp } from "./dashboard/DashboardApp";
import { TopBarBrand } from "./dashboard/DashboardChrome";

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
    collapsible: {
      control: "inline-radio",
      options: ["rail", "hidden", "none"],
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
// The dashboard: one example app, each story starting on one of its pages.
// Its nav, menus, and look are its own content and token values.
// ---------------------------------------------------------------------------

function renderDashboard(args: SidebarProviderProps) {
  return <DashboardApp {...args} />;
}

/**
 * The dashboard's shell: a frosted top bar over a grey page with corner art,
 * and a sidebar with search above the nav, badges on its items, Developers
 * and a promo card pinned in its footer. Each Dashboard story is this one app
 * on another page, so its nav moves between them. Its home is an overview, a
 * standard page of cards: a row of figures, then a main column beside a side
 * one, stacked on small screens. Production or test is chosen from the menu
 * at the top bar's start, and test turns the frame orange.
 */
export const Dashboard: Story = {
  parameters: { initialPage: "#home" },
  render: renderDashboard,
};

/**
 * An index: a standard page, full width. Its header's title and actions move
 * up into the top bar as it scrolls, its toolbar sticks under the bar, and
 * the table's column headers stick under the toolbar. Select rows and the
 * toolbar's filters give way to what can be done to them. Open a row and the
 * shipment opens in a drawer kept in the URL.
 */
export const DashboardIndex: Story = {
  name: "Dashboard: Index",
  parameters: { initialPage: "#shipments" },
  render: renderDashboard,
};

/**
 * A record's detail: a standard page with breadcrumbs back up, and the
 * record's name, status, and actions in its header. A long record's sections
 * are linked from beside it, stuck under the top bar. Open it from the
 * settings menu's Sub-accounts.
 */
export const DashboardRecordDetail: Story = {
  name: "Dashboard: Record Detail",
  parameters: { initialPage: "#sub-accounts/acme" },
  render: renderDashboard,
};

/**
 * Settings: a standard page whose tabs stick under the top bar, each tab in
 * the URL. The page is one width for every tab, so the tabs hold still;
 * Administration's form keeps to a form's width within it, saved from a
 * footer stuck to the window's bottom within the page.
 */
export const DashboardSettings: Story = {
  name: "Dashboard: Settings",
  parameters: { initialPage: "#settings/administration" },
  render: renderDashboard,
};

/**
 * A workspace: the page fills the window below the top bar and doesn't
 * scroll as a document, so its header is in the top bar from the start.
 * Luma's dashboards are another app's pages, in a frame that scrolls on its
 * own, in a card with the app's tabs. Luma Advisor opens a chat docked at the
 * end. Its data isn't split between production and test, so the top bar
 * leaves out the environment menu.
 */
export const DashboardWorkspace: Story = {
  name: "Dashboard: Workspace",
  parameters: { initialPage: "#luma/delivery" },
  render: renderDashboard,
};

/**
 * Focus mode: the shell without its sidebar, for a flow long enough to need
 * the room and to lose work if left halfway, such as importing shipments from
 * a CSV. Its way out, title, and steps are in the top bar, and leaving asks
 * first. Narrow to choose a file and pay, full width to map columns and
 * review, with Back and Next in a footer stuck to the window's bottom.
 */
export const DashboardFocusMode: Story = {
  name: "Dashboard: Focus Mode",
  parameters: { initialPage: "#import" },
  render: renderDashboard,
};

/** The dashboard with its sidebar on the rail. */
export const DashboardRail: Story = {
  name: "Dashboard: Rail",
  args: { defaultCollapsed: true },
  parameters: { initialPage: "#shipments" },
  render: renderDashboard,
};

/**
 * The dashboard on a small screen. The sidebar opens over the page from the
 * top bar's sidebar button, and the page behind it is inert. Page headers stay
 * in the page.
 */
export const DashboardSmallScreen: Story = {
  name: "Dashboard: Small Screen",
  globals: { viewport: { value: "xs", isRotated: false } },
  parameters: { initialPage: "#shipments" },
  render: renderDashboard,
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
 * It's the rail's nav only while the sidebar is the rail: not yet as its
 * labels fade out to narrow to it, and no longer as it starts to widen.
 */
function DocsNav() {
  const { isRail, isRailShown } = useSidebar();
  if (isRail && isRailShown) {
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
                <EasyPostDocsMark />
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
 * The sidebar button and the mark beside it, while the sidebar and its logo are
 * away. They're a group, spaced by what's drawn rather than by their boxes.
 */
const docsLinks = [
  { label: "Help", icon: SupportIcon, href: "#help" },
  { label: "Status", icon: RadarIcon, href: "#status" },
];

/**
 * The docs site's links and login, at the top bar's end. Labelled while the
 * sidebar is docked; on smaller screens they fold into one menu, leaving room
 * for the search. Both are rendered, and CSS shows the one for the screen, so
 * a server's render, which can't know the screen, matches the client's.
 */
function DocsTopBarLinks() {
  const { dockAt } = useSidebar();
  return (
    <>
      <span className={styles.whenDocked} data-dock-at={dockAt}>
        {docsLinks.map(({ label, icon, href }) => (
          <a key={label} href={href} className={styles.barLink}>
            <Icon symbol={icon} size="xs" />
            {label}
          </a>
        ))}
      </span>
      {/* Two icon buttons a little closer than the bar's gap, so their icons
          sit about as far apart as the search icon from Login */}
      <div className={styles.barIconButtons} data-dock-at={dockAt}>
        <Menu>
          <Menu.Trigger>
            <KebabButton accessibilityLabel="More" size="sm" />
          </Menu.Trigger>
          <Menu.Overlay placement="bottom right" onAction={() => {}}>
            {docsLinks.map(({ label, href }) => (
              <Menu.Item key={label} href={href}>
                {label}
              </Menu.Item>
            ))}
          </Menu.Overlay>
        </Menu>
        <DocsSearchButton />
      </div>
      <Button href="#login" size="sm">
        Login
      </Button>
    </>
  );
}

/**
 * Search, at the top bar's start where the sidebar docks. Shown by CSS, as
 * the links are, so it's there in the server's render.
 */
function DocsSearch() {
  const { dockAt } = useSidebar();
  return (
    <div className={styles.docsSearch} data-dock-at={dockAt}>
      <TextField
        aria-label="Search docs"
        placeholder="Search docs"
        iconAtStart={SearchIcon}
        size="sm"
      />
    </div>
  );
}

const searchOpenMs = 200;

/**
 * Search on a small screen: a button beside Login, as the bar's others are,
 * which opens the field across the whole top bar, growing out from where the button
 * sat. Escape, its close button, or leaving it empty puts it back.
 */
function DocsSearchButton() {
  // The top bar it opens across, while it's open
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const isOpen = bar !== null;
  const [value, setValue] = useState("");
  // The button pressed to open it, to grow from and give focus back to
  const buttonRef = useRef<HTMLElement | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // The overlay's clip, from the button's box in the bar to the whole bar
  const clipFromButton = () => {
    const button = buttonRef.current?.getBoundingClientRect();
    const box = bar?.getBoundingClientRect();
    if (!button || !box) {
      return "inset(0)";
    }
    return `inset(${button.top - box.top}px ${box.right - button.right}px ${
      box.bottom - button.bottom
    }px ${button.left - box.left}px round 8px)`;
  };
  const animate = (isOpening: boolean) => {
    const overlay = overlayRef.current;
    if (!overlay || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return Promise.resolve();
    }
    const frames = [{ clipPath: clipFromButton() }, { clipPath: "inset(0)" }];
    return overlay
      .animate(isOpening ? frames : frames.reverse(), {
        duration: searchOpenMs,
        easing: "ease",
      })
      .finished.then(() => undefined);
  };

  useLayoutEffect(() => {
    if (isOpen) {
      animate(true);
    }
    // Only as it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Focus goes back to the button, unless it left for somewhere else
  const close = ({ isRefocusing = true } = {}) => {
    animate(false).then(() => {
      setBar(null);
      setValue("");
      if (isRefocusing) {
        buttonRef.current?.focus();
      }
    });
  };

  return (
    <>
      <IconButton
        icon={SearchIcon}
        accessibilityLabel="Search docs"
        aria-expanded={isOpen}
        variant="ghost"
        size="sm"
        color="support"
        onPress={(e) => {
          buttonRef.current = e.target as HTMLElement;
          setBar(buttonRef.current.closest("header"));
        }}
      />
      {bar &&
        createPortal(
          <div ref={overlayRef} className={styles.searchOverlay}>
            <div className={styles.searchOverlayField}>
              <TextField
                aria-label="Search docs"
                placeholder="Search docs"
                iconAtStart={SearchIcon}
                size="sm"
                autoFocus
                value={value}
                onChange={setValue}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    close();
                  }
                }}
                onBlur={(e) => {
                  const next = e.relatedTarget as Node | null;
                  if (!value && !overlayRef.current?.contains(next)) {
                    close({ isRefocusing: false });
                  }
                }}
              />
            </div>
            <IconButton
              icon={CloseIcon}
              accessibilityLabel="Close search"
              variant="ghost"
              size="sm"
              color="support"
              onPress={() => close()}
            />
          </div>,
          bar,
        )}
    </>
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
    // Its top-level rows are headings, not pages, so a rail of their icons
    // would lead nowhere: docked, it hides away, and the page takes the width
    <Sidebar.Provider collapsible="hidden" {...args}>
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
            <TopBarBrand
              href="#docs"
              label="EasyPost docs"
              mark={<EasyPostDocsMark />}
            />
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
 * table of contents beside it on wide screens. Its top-level rows are
 * headings rather than pages, so docked, its sidebar hides away rather than
 * collapse to a rail, through `collapsible="hidden"`, and the top bar's
 * sidebar button brings it back.
 */
export const DocsSite: Story = {
  parameters: { initialPage: docsCurrentHref },
  render: DocsShell,
};

/**
 * The docs site on a small screen: the sidebar button is at the top bar's start,
 * search is a button beside Login that opens the field across the bar, and
 * the sidebar opens over the page.
 */
export const DocsSiteSmallScreen: Story = {
  parameters: { initialPage: docsCurrentHref },
  globals: { viewport: { value: "xs", isRotated: false } },
  render: DocsShell,
};

// ---------------------------------------------------------------------------
// Custom parts: the shell's regions hold the app's own pieces
// ---------------------------------------------------------------------------

const partsExamples = [
  { key: "sidebar", label: "Sidebar" },
  { key: "top-bar", label: "Top bar" },
  { key: "focus", label: "Focus mode" },
] as const;

type PartsExample = (typeof partsExamples)[number]["key"];

/** A page under an example, as `#parts/sidebar/workspace-b` */
function partsHref(example: PartsExample, page?: string) {
  return page ? `#parts/${example}/${page}` : `#parts/${example}`;
}

/** Which example the story's page is in, and the page within it */
function usePartsPage(): [PartsExample, string | undefined] {
  const [, example, page] = (useStoryPage() ?? "").split("/");
  const match = partsExamples.find(({ key }) => key === example);
  return [match ? match.key : "sidebar", page];
}

/** Moves between the examples, at the top of each one's page */
function PartsPicker({ description }: { description: ReactNode }) {
  const [example] = usePartsPage();
  return (
    <div className={styles.partsPicker}>
      <TabNav aria-label="Examples" paddingX="0">
        {partsExamples.map(({ key, label }) => (
          <TabNav.Item
            key={key}
            href={partsHref(key)}
            isCurrentPage={key === example}
          >
            {label}
          </TabNav.Item>
        ))}
      </TabNav>
      <Text color="neutral.600">{description}</Text>
    </div>
  );
}

const workspaces = ["A", "B", "C"];

/** A workspace's link on the rail, through the app's router */
function WorkspaceLink({
  workspace,
  isCurrent,
}: {
  workspace: string;
  isCurrent: boolean;
}) {
  const href = partsHref("sidebar", `workspace-${workspace}`);
  const routerLinkProps = useRouterLinkProps({ href });
  return (
    <a
      {...routerLinkProps}
      aria-current={isCurrent ? "page" : undefined}
      aria-label={`Workspace ${workspace}`}
      className={styles.workspace}
    >
      {workspace}
    </a>
  );
}

/** The app's own rail of workspaces, in the slot with no `Sidebar.Provider` */
function PartsSidebarExample() {
  const [, page = "workspace-a"] = usePartsPage();
  const current = workspaces.find((w) => page === `workspace-${w}`) ?? "A";
  return (
    <AppShell>
      <AppShell.Sidebar>
        <nav aria-label="Workspaces" className={styles.customRail}>
          {workspaces.map((workspace) => (
            <WorkspaceLink
              key={workspace}
              workspace={workspace}
              isCurrent={workspace === current}
            />
          ))}
        </nav>
      </AppShell.Sidebar>
      <AppShell.TopBar>
        <AppShell.TopBarStart>
          <Text variant="subtitle1">Workspace {current}</Text>
        </AppShell.TopBarStart>
        <AppShell.TopBarEnd>
          <IconButton
            icon={HelpIcon}
            accessibilityLabel="Help"
            variant="ghost"
            size="sm"
            color="support"
          />
        </AppShell.TopBarEnd>
      </AppShell.TopBar>
      <AppShell.Main>
        <div className={styles.partsPage}>
          <PartsPicker
            description={
              <>
                The sidebar slot holds a rail of the app&apos;s own, with no{" "}
                <code>Sidebar.Provider</code>. It docks beside the page, and its
                width, whatever it is, sets the page&apos;s start and the top
                bar&apos;s.
              </>
            }
          />
          <Card>
            <Text>Workspace {current}&apos;s page.</Text>
          </Card>
        </div>
      </AppShell.Main>
    </AppShell>
  );
}

const partsTabs = [
  ["overview", "Overview"],
  ["shipments", "Shipments"],
  ["reports", "Reports"],
];

/**
 * A top bar of the app's own pieces: its logo and section tabs at the start,
 * and a test mode switch at the end that tints the bar through its tokens
 */
function PartsTopBarExample() {
  const [, page = "overview"] = usePartsPage();
  const [isTestMode, setIsTestMode] = useState(true);
  return (
    <AppShell className={isTestMode ? styles.testMode : undefined}>
      <AppShell.TopBar>
        <AppShell.TopBarStart>
          <span className={styles.brand}>
            <EasyPostLogo />
          </span>
          <div className={styles.barTabs}>
            <TabNav aria-label="Sections" paddingX="0">
              {partsTabs.map(([key, label]) => (
                <TabNav.Item
                  key={key}
                  href={partsHref("top-bar", key)}
                  isCurrentPage={key === page}
                >
                  {label}
                </TabNav.Item>
              ))}
            </TabNav>
          </div>
        </AppShell.TopBarStart>
        <AppShell.TopBarEnd>
          <Toggle isSelected={isTestMode} onChange={setIsTestMode}>
            Test mode
          </Toggle>
        </AppShell.TopBarEnd>
      </AppShell.TopBar>
      <AppShell.Main>
        <div className={styles.partsPage}>
          <PartsPicker
            description={
              <>
                The top bar&apos;s regions hold the app&apos;s own logo, tabs,
                and switch. In test mode, the bar&apos;s background and border
                are token values, set on the shell.
              </>
            }
          />
          <Card>
            <Text>
              {partsTabs.find(([key]) => key === page)?.[1]}
              {isTestMode ? ", with test data." : "."}
            </Text>
          </Card>
        </div>
      </AppShell.Main>
    </AppShell>
  );
}

const STEPS = ["Addresses", "Parcel", "Rates", "Review"];

/**
 * A focused flow from plain parts: no sidebar, a ghost `IconButton` back out
 * of it, and the page's own layout of steps beside a summary
 */
function PartsFocusExample() {
  const [step, setStep] = useState(1);
  return (
    <AppShell>
      <AppShell.TopBar>
        <AppShell.TopBarStart>
          <IconButton
            icon={ArrowBackIcon}
            accessibilityLabel="Back to shipments"
            href={partsHref("top-bar", "shipments")}
            variant="ghost"
            size="sm"
            color="support"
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
            color="support"
          />
        </AppShell.TopBarEnd>
      </AppShell.TopBar>
      <AppShell.Main>
        <div className={styles.focusLayout}>
          <div className={styles.focusContent}>
            <PartsPicker
              description={
                <>
                  A flow with no sidebar. Its way out is a ghost{" "}
                  <code>IconButton</code>, and the steps beside a summary are
                  the page&apos;s own layout.
                </>
              }
            />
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
          </div>
          <aside aria-label="Summary" className={styles.focusSummary}>
            <Text as="h2" variant="subtitle1">
              Summary
            </Text>
            <Text color="neutral.600">
              From San Francisco, CA to Austin, TX. One parcel, 2 lb.
            </Text>
          </aside>
        </div>
      </AppShell.Main>
    </AppShell>
  );
}

function CustomPartsExamples() {
  const [example] = usePartsPage();
  if (example === "top-bar") {
    return <PartsTopBarExample />;
  }
  if (example === "focus") {
    return <PartsFocusExample />;
  }
  return <PartsSidebarExample />;
}

/**
 * The shell's regions hold the app's own pieces, with none of the built-in
 * ones: a rail of its own in the sidebar slot, a top bar of its own logo,
 * tabs, and switch, tinted by tokens, and a focused flow with no sidebar, a
 * ghost `IconButton` back, and the page's own layout. The tabs at the top of
 * each page move between them.
 */
export const CustomParts: Story = {
  parameters: { initialPage: partsHref("sidebar") },
  render: () => <CustomPartsExamples />,
};
