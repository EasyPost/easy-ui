import { createContext, useContext } from "react";

export type AppShellContextValue = {
  /** The id of `<AppShell.Main />`, which the skip link goes to. */
  mainId: string;
  /** Whether a sidebar is open over the page, which makes the page inert. */
  isPageInert: boolean;
};

type AppShellInternalContextValue = AppShellContextValue & {
  /** Registers the id an app gives `<AppShell.Main />`, or clears it. */
  setOwnMainId: (id: string | null) => void;
  topBar: HTMLElement | null;
  setTopBar: (element: HTMLElement | null) => void;
  /** Where content portaled up from the page goes in the bar's start. */
  titleSlot: HTMLElement | null;
  setTitleSlot: (element: HTMLElement | null) => void;
  /** Where content portaled up from the page goes in the bar's end. */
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
 * The state of the nearest `<AppShell />`, for custom parts that follow the
 * layout. For its top bar, see `useAppShellTopBar()`.
 *
 * @throws when used outside an `<AppShell />`
 */
export function useAppShell(): AppShellContextValue {
  const { mainId, isPageInert } = useAppShellInternal();
  return { mainId, isPageInert };
}
