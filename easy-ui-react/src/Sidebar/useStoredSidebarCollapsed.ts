import { useCallback, useSyncExternalStore } from "react";

/** Where `useStoredSidebarCollapsed` keeps the choice. Defaults to `localStorage`. */
export type SidebarCollapsedStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

const COLLAPSED = "collapsed";
const listeners = new Set<() => void>();
// What was chosen on this page, which stands even where storage refuses it
const chosen = new Map<string, boolean>();

function read(key: string, storage?: SidebarCollapsedStorage) {
  if (chosen.has(key)) {
    return chosen.get(key) as boolean;
  }
  try {
    return (storage ?? defaultStorage())?.getItem(key) === COLLAPSED;
  } catch {
    return false;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function defaultStorage(): SidebarCollapsedStorage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    // Storage can be blocked outright, as in some private windows
    return undefined;
  }
}

/**
 * Remembers whether the user collapsed the sidebar, to its rail or away, for
 * the `isCollapsed` and `onCollapsedChange` of a `<Sidebar.Provider />`.
 *
 * @remarks
 * Server rendering can't read the browser's storage, so a server-rendered
 * page renders the full sidebar and collapses it, without animating, once it
 * hydrates. To render it collapsed on the server too, keep the choice where
 * the server can read it, such as a cookie, and pass it to `isCollapsed`
 * yourself.
 *
 * @param key the storage key
 * @param storage where to keep it, `localStorage` by default
 * @returns whether the sidebar is collapsed, and a setter
 *
 * @example
 * ```tsx
 * const [isCollapsed, setCollapsed] = useStoredSidebarCollapsed("dashboard-sidebar");
 * <Sidebar.Provider isCollapsed={isCollapsed} onCollapsedChange={setCollapsed}>
 *   ...
 * </Sidebar.Provider>
 * ```
 */
export function useStoredSidebarCollapsed(
  key: string,
  storage?: SidebarCollapsedStorage,
): [boolean, (isCollapsed: boolean) => void] {
  const isCollapsed = useSyncExternalStore(
    subscribe,
    () => read(key, storage),
    () => false,
  );
  const setCollapsed = useCallback(
    (value: boolean) => {
      chosen.set(key, value);
      const store = storage ?? defaultStorage();
      try {
        if (value) {
          store?.setItem(key, COLLAPSED);
        } else {
          store?.removeItem(key);
        }
      } catch {
        // Full or blocked: the choice lasts for this page only
      }
      listeners.forEach((listener) => listener());
    },
    [key, storage],
  );
  return [isCollapsed, setCollapsed];
}
