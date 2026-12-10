import { createContext, useContext } from "react";

export type AppShellContextValue = {
  /** The id of `<AppShell.Main />`, which the skip link goes to. */
  mainId: string;
  /** Whether a `<AppShell.PageHeader />` has scrolled under the top bar. */
  isPageHeaderUnderTopBar: boolean;
  /** The top bar's element, once it has rendered. */
  topBar: HTMLElement | null;
  /** Whether a sidebar is open over the page, which makes the page inert. */
  isPageInert: boolean;
};

type AppShellInternalContextValue = AppShellContextValue & {
  setTopBar: (element: HTMLElement | null) => void;
  setPageHeaderUnderTopBar: (isUnder: boolean) => void;
  /** Where a page header's title goes once it's under the top bar. */
  titleSlot: HTMLElement | null;
  setTitleSlot: (element: HTMLElement | null) => void;
  /** Where a page header's actions go once it's under the top bar. */
  actionsSlot: HTMLElement | null;
  setActionsSlot: (element: HTMLElement | null) => void;
};

export const AppShellContext =
  createContext<AppShellInternalContextValue | null>(null);

export function useAppShellInternal() {
  const context = useContext(AppShellContext);
  if (!context) {
    throw new Error("AppShell parts must be used within an AppShell");
  }
  return context;
}

/**
 * The state of the nearest `<AppShell />`, such as whether its page header
 * has scrolled under the top bar. For custom parts that follow the layout.
 *
 * @throws when used outside an `<AppShell />`
 */
export function useAppShell(): AppShellContextValue {
  const { mainId, isPageHeaderUnderTopBar, topBar, isPageInert } =
    useAppShellInternal();
  return { mainId, isPageHeaderUnderTopBar, topBar, isPageInert };
}
