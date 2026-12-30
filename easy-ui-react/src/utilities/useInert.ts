import { RefObject } from "react";
import { useIsomorphicLayoutEffect } from "./react";

/**
 * Makes an element inert while `isInert` is true: it can't be focused,
 * clicked, or found by assistive technology.
 *
 * @remarks
 * Set as an attribute rather than a prop, since React before 19 doesn't know
 * the `inert` prop. Runs as a layout effect, so the attribute is gone
 * before any effect, as an overlay's focus return, reaches into the element.
 */
export function useInert(ref: RefObject<HTMLElement | null>, isInert: boolean) {
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element || !isInert) {
      return;
    }
    element.setAttribute("inert", "");
    // Removed in the cleanup, which React runs before any layout effect of
    // the next commit, so content that mounts as the element stops being
    // inert (a reopened overlay's, say) can focus itself in its own layout
    // effects.
    return () => element.removeAttribute("inert");
  }, [ref, isInert]);
}
