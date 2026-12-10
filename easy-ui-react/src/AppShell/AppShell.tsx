import {
  AppShellBackButton,
  AppShellFocusedContent,
  AppShellFocusedLayout,
  AppShellSidePanel,
} from "./AppShellFocused";
import { AppShellPageHeader } from "./AppShellPageHeader";
import {
  AppShellBackdrop,
  AppShellMain,
  AppShellTopBar,
  AppShellTopBarCenter,
  AppShellTopBarEnd,
  AppShellTopBarStart,
} from "./AppShellRegions";
import { AppShellRoot } from "./AppShellRoot";
import { AppShellSidebar } from "./AppShellSidebar";

/**
 * The layout around an app's page, built from parts: a sidebar slot, a top
 * bar, and the page.
 *
 * @remarks
 * The shell isn't opinionated about what goes in it. It provides the frame
 * and its behaviour, and each app fills the parts, extends them with its
 * own, or leaves them out. Its look, such as the top bar's height and
 * background and the page's background, comes from tokens each app can set.
 *
 * @example
 * ```tsx
 * <Sidebar.Provider>
 *   <AppShell>
 *     <AppShell.Sidebar>
 *       <Sidebar aria-label="Main">...</Sidebar>
 *     </AppShell.Sidebar>
 *     <AppShell.TopBar>
 *       <AppShell.TopBarStart>
 *         <Sidebar.Trigger hideWhenDocked />
 *       </AppShell.TopBarStart>
 *       <AppShell.TopBarEnd>
 *         <HelpMenu />
 *       </AppShell.TopBarEnd>
 *     </AppShell.TopBar>
 *     <AppShell.Main>
 *       <AppShell.PageHeader title="Shipments" actions={<Button>Buy label</Button>} />
 *       ...
 *     </AppShell.Main>
 *   </AppShell>
 * </Sidebar.Provider>
 * ```
 */
export const AppShell = Object.assign(AppShellRoot, {
  /** The sidebar slot, for a `<Sidebar />` or any element. */
  Sidebar: AppShellSidebar,
  /** The bar across the top of the page. */
  TopBar: AppShellTopBar,
  /** The start of the top bar. */
  TopBarStart: AppShellTopBarStart,
  /** The middle of the top bar. */
  TopBarCenter: AppShellTopBarCenter,
  /** The end of the top bar. */
  TopBarEnd: AppShellTopBarEnd,
  /** The page. */
  Main: AppShellMain,
  /** A page header whose title and actions move into the top bar on scroll. */
  PageHeader: AppShellPageHeader,
  /** Art behind the page. */
  Backdrop: AppShellBackdrop,
  /** A focused flow's back or close button. */
  BackButton: AppShellBackButton,
  /** A focused flow's page: content and an optional side panel. */
  FocusedLayout: AppShellFocusedLayout,
  /** The content of a focused flow's page. */
  FocusedContent: AppShellFocusedContent,
  /** A panel beside a focused flow's content. */
  SidePanel: AppShellSidePanel,
});
