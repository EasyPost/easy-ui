import { useCallback, useSyncExternalStore } from "react";

/** Where `useStoredSidebarRail` keeps the choice. Defaults to `localStorage`. */
export type SidebarRailStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

const RAIL = "rail";
const listeners = new Set<() => void>();
// What was chosen on this page, which stands even where storage refuses it
const chosen = new Map<string, boolean>();

function read(key: string, storage?: SidebarRailStorage) {
  if (chosen.has(key)) {
    return chosen.get(key) as boolean;
  }
  try {
    return (storage ?? defaultStorage())?.getItem(key) === RAIL;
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

function defaultStorage(): SidebarRailStorage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    // Storage can be blocked outright, as in some private windows
    return undefined;
  }
}

/**
 * Remembers whether the user narrowed the sidebar to its rail, for the
 * `isRail` and `onRailChange` of a `<Sidebar.Provider />`.
 *
 * @remarks
 * Server rendering can't read the browser's storage, so a server-rendered
 * page renders the full sidebar and narrows it, without animating, once it
 * hydrates. To render the rail on the server too, keep the choice where the
 * server can read it, such as a cookie, and pass it to `isRail` yourself.
 *
 * @param key the storage key
 * @param storage where to keep it, `localStorage` by default
 * @returns whether the sidebar is on the rail, and a setter
 *
 * @example
 * ```tsx
 * const [isRail, setRail] = useStoredSidebarRail("dashboard-sidebar");
 * <Sidebar.Provider isRail={isRail} onRailChange={setRail}>...</Sidebar.Provider>
 * ```
 */
export function useStoredSidebarRail(
  key: string,
  storage?: SidebarRailStorage,
): [boolean, (isRail: boolean) => void] {
  const isRail = useSyncExternalStore(
    subscribe,
    () => read(key, storage),
    () => false,
  );
  const setRail = useCallback(
    (value: boolean) => {
      chosen.set(key, value);
      const store = storage ?? defaultStorage();
      try {
        if (value) {
          store?.setItem(key, RAIL);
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
  return [isRail, setRail];
}
