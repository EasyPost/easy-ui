import { useEffect, useState } from "react";

/**
 * Whether a CSS media query matches, updating when it starts or stops
 * matching. Doesn't match during server rendering or the first render, or
 * where the browser can't evaluate media queries.
 */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    if (!canMatchMedia()) {
      return;
    }
    const mediaQueryList = window.matchMedia(query);
    const handleChange = () => setMatches(mediaQueryList.matches);
    handleChange();
    mediaQueryList.addEventListener("change", handleChange);
    return () => mediaQueryList.removeEventListener("change", handleChange);
  }, [query]);
  return matches;
}

function canMatchMedia() {
  return (
    typeof window !== "undefined" && typeof window.matchMedia === "function"
  );
}
