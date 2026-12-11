---
"@easypost/easy-ui": minor
---

feat: add `AppShell` and `Sidebar`, one composable layout for every EasyPost app

- New `<Sidebar />` is a sidebar of navigation built from parts: a header, scrolling content, and a footer; sections with optional titles; items with an icon or image, a badge, and `aria-current="page"`; groups that fold to any depth; and a trigger. `<Sidebar.Provider />` holds its state, controlled or not: docked at full width, docked on a rail of icons with tooltips, or, below the breakpoint it docks from (`lg` by default), open over the page with focus held inside. It can move between views, as from an account's nav into a product's and back, and scroll an item into view by its id. `useStoredSidebarRail()` remembers the rail.
- New `<AppShell />` is the layout around a page: a sidebar slot that takes a `Sidebar` or any element, a sticky top bar with start, center, and end regions, and the page as `main`, with a skip link. `useAppShellTopBar()` and `useIsUnderTopBar()` let an app's own page header move its title and actions into the top bar once they scroll under it. `<AppShell.BackButton />`, `<AppShell.FocusedLayout />`, and `<AppShell.SidePanel />` build focused flows, and `<AppShell.Backdrop />` holds art behind the page. The top bar's height, background, and border, and the page's background, are tokens, and the top bar's height and the gutter are public as `--ezui-app-shell-top-bar-height` and `--ezui-app-shell-gutter`.
- Every part is exported and optional, and custom parts read the same state through `useSidebar()`, `useSidebarViews()`, `useSidebarGroup()`, and `useAppShell()`. Items, groups, and triggers render through an element of the app's own with `render`.
- `NexusLayout`, `ForgeLayout`, `ProductLayout`, `CustomerPortalLayout`, `FocusedProductLayout`, and `SearchNav` are deprecated in favor of `AppShell`, and `VerticalNav` and `ExpandableVerticalNav` in favor of `Sidebar`. They'll be removed in a major release once apps have moved.
