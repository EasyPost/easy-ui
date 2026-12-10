import { SidebarBadge } from "./SidebarBadge";
import { SidebarGroup } from "./SidebarGroup";
import { SidebarItem } from "./SidebarItem";
import { SidebarProvider } from "./SidebarProvider";
import {
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarListItem,
  SidebarSection,
} from "./SidebarRegions";
import { SidebarRoot } from "./SidebarRoot";
import { SidebarTrigger } from "./SidebarTrigger";
import { SidebarView, SidebarViews } from "./SidebarViews";

/**
 * A sidebar of navigation, built from parts.
 *
 * @remarks
 * `<Sidebar.Provider />` holds its state: docked at full width, docked on a
 * rail of icons, or undocked behind an overlay on smaller screens. Every part
 * is optional, and an app can put its own components anywhere a part goes.
 * Custom parts read the same state through `useSidebar()`.
 *
 * It works on its own, or in an `<AppShell />`'s sidebar slot.
 *
 * @example
 * ```tsx
 * <Sidebar.Provider>
 *   <Sidebar aria-label="Main">
 *     <Sidebar.Header>
 *       <Logo />
 *       <Sidebar.Trigger />
 *     </Sidebar.Header>
 *     <Sidebar.Content>
 *       <Sidebar.Section title="Shipping">
 *         <Sidebar.Item href="/shipments" icon={LocalShippingIcon} isCurrent>
 *           Shipments
 *         </Sidebar.Item>
 *         <Sidebar.Group label="Reports" icon={BarChartIcon}>
 *           <Sidebar.Item href="/reports/usage">Usage</Sidebar.Item>
 *         </Sidebar.Group>
 *       </Sidebar.Section>
 *     </Sidebar.Content>
 *   </Sidebar>
 * </Sidebar.Provider>
 * ```
 */
export const Sidebar = Object.assign(SidebarRoot, {
  /** Holds the sidebar's state, for it and any trigger under it. */
  Provider: SidebarProvider,
  /** The top of the sidebar, pinned above its content. */
  Header: SidebarHeader,
  /** The sidebar's scrolling middle. */
  Content: SidebarContent,
  /** The bottom of the sidebar, pinned below its content. */
  Footer: SidebarFooter,
  /** A list of items, with an optional title. */
  Section: SidebarSection,
  /** A link or button in the sidebar. */
  Item: SidebarItem,
  /** A group of items that folds open and shut. */
  Group: SidebarGroup,
  /** A count, word, or dot for an item's `badge`; a dot on the rail. */
  Badge: SidebarBadge,
  /** An entry for content of the app's own in a section or group. */
  ListItem: SidebarListItem,
  /** Toggles the sidebar. */
  Trigger: SidebarTrigger,
  /** Views the sidebar moves between, such as an account's nav and a product's. */
  Views: SidebarViews,
  /** One view in `<Sidebar.Views />`. */
  View: SidebarView,
});
