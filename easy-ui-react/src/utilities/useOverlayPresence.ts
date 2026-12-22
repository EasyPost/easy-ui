import { useRef, useState } from "react";
import { useExitAnimation } from "@react-aria/utils";

/**
 * Resolves once an overlay's own exit animations finish: those on the
 * element itself (including its `::before` and `::after`) and on its direct
 * children. Animations deeper in the overlay's content, such as an infinite
 * spinner, are ignored so they can't hold the overlay open. So are paused
 * ones, matching react-aria's own check, since a paused animation would never
 * finish and would leave the overlay in place.
 */
export function waitForExitAnimations(
  element: HTMLElement,
): Promise<void> | void {
  // JSDOM doesn't implement the Web Animations API. Return nothing so the
  // overlay unmounts right away.
  if (!("getAnimations" in element)) {
    return;
  }
  const animations = element
    .getAnimations({ subtree: true })
    .filter((animation) => {
      if (animation.playState !== "running") {
        return false;
      }
      const target = (animation.effect as KeyframeEffect | null)?.target;
      return target === element || target?.parentElement === element;
    });
  return Promise.all(animations.map((animation) => animation.finished)).then(
    () => {},
  );
}

/**
 * Keeps an overlay mounted after it closes until its exit animation finishes.
 *
 * @remarks
 * Render the overlay only while `isMounted`, attach `ref` to its outermost
 * element, and set `data-exiting` on that element while `isExiting`. Enter
 * animations are plain CSS `@keyframes` that run when the overlay mounts. Exit
 * animations key on `[data-exiting]`, and the overlay stays mounted until the
 * ones on that element and its direct children finish.
 */
export function useOverlayPresence(isOpen: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const isExiting = useExitAnimation(ref, isOpen, waitForExitAnimations);
  return { ref, isExiting, isMounted: isOpen || isExiting };
}

/**
 * Counts each time `isOpen` turns true while an overlay is mounted.
 *
 * @remarks
 * Key an overlay's content on it so each opening gets fresh content. An
 * overlay reopened while it animates closed is still mounted, so without the
 * key its content would keep the state it set up during the last opening, and
 * a dialog wouldn't move focus back into itself.
 */
export function useOpeningKey(isOpen: boolean) {
  const [openingKey, setOpeningKey] = useState(0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setOpeningKey(openingKey + 1);
    }
  }
  return openingKey;
}
