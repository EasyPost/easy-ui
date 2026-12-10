import { RefObject, useEffect } from "react";

/**
 * Makes an element inert while `isInert` is true: it can't be focused,
 * clicked, or found by assistive technology.
 *
 * @remarks
 * Set as an attribute rather than a prop, since React before 19 doesn't know
 * the `inert` prop.
 */
export function useInert(ref: RefObject<HTMLElement | null>, isInert: boolean) {
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    if (isInert) {
      element.setAttribute("inert", "");
    } else {
      element.removeAttribute("inert");
    }
  }, [ref, isInert]);
}
