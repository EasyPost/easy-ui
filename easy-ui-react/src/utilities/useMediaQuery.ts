import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether a CSS media query matches, updating when it starts or stops
 * matching. Doesn't match during server rendering, or where the browser
 * can't evaluate media queries.
 */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!canMatchMedia()) {
        return () => {};
      }
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener("change", onChange);
      return () => mediaQueryList.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => canMatchMedia() && window.matchMedia(query).matches,
    () => false,
  );
}

function canMatchMedia() {
  return typeof window.matchMedia === "function";
}
