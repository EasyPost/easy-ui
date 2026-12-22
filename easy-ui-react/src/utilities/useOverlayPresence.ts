import { RefObject, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "./react";

const EXITING_ATTRIBUTE = "data-exiting";

/**
 * A part of an animated element that runs its own enter and exit
 * animations: the element itself, one of its pseudo-elements, or a child.
 */
type AnimatedLayer = { target: Element; pseudoElement: string | null };

type LayerFrame = AnimatedLayer & { opacity: string; transform: string };

/**
 * An overlay's layers: the backdrop on its `::before` and the surface or
 * surfaces among its direct children.
 */
function getOverlayLayers(element: HTMLElement): AnimatedLayer[] {
  return [
    { target: element, pseudoElement: "::before" },
    ...Array.from(element.children, (target) => ({
      target,
      pseudoElement: null,
    })),
  ];
}

/**
 * Resolves once an overlay's own exit animations finish: those on the
 * element itself (including its `::before` and `::after`) and on its direct
 * children. Animations deeper in the overlay's content, such as an infinite
 * spinner, are ignored so they can't hold the overlay open. So are paused
 * ones, matching react-aria's own check, since a paused animation would never
 * finish and would leave the overlay in place. A canceled animation settles
 * like a finished one, so canceling one layer can't strand the overlay.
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
  return Promise.allSettled(
    animations.map((animation) => animation.finished),
  ).then(() => {});
}

function readFrames(layers: AnimatedLayer[]): LayerFrame[] {
  return layers.map((layer) => {
    // The element's own window, which differs from this one when the overlay
    // renders into an iframe.
    const view = layer.target.ownerDocument.defaultView ?? window;
    const style = view.getComputedStyle(layer.target, layer.pseudoElement);
    return { ...layer, opacity: style.opacity, transform: style.transform };
  });
}

/**
 * Starts each layer's newly started animation from the frame the layer was
 * showing when it was interrupted, instead of its first keyframe. Without
 * this, a surface closed before its enter animation finishes jumps to fully
 * open before it leaves, and one reopened mid-exit jumps to fully hidden.
 */
function continueFrom(
  element: HTMLElement,
  frames: LayerFrame[],
  isExit: boolean,
) {
  // Use the element's own window's `KeyframeEffect`, since an overlay
  // rendered into an iframe has effects from that window, which fail an
  // `instanceof` check against this one's.
  const view = element.ownerDocument.defaultView as
    (Window & { KeyframeEffect?: typeof KeyframeEffect }) | null;
  const ViewKeyframeEffect = view?.KeyframeEffect;
  if (!ViewKeyframeEffect) {
    return;
  }
  for (const animation of element.getAnimations({ subtree: true })) {
    const effect = animation.effect;
    if (
      animation.playState !== "running" ||
      !(effect instanceof ViewKeyframeEffect)
    ) {
      continue;
    }
    const frame = frames.find(
      (frame) =>
        frame.target === effect.target &&
        frame.pseudoElement === effect.pseudoElement,
    );
    if (!frame) {
      continue;
    }
    const keyframes = effect.getKeyframes();
    // CSS animations carry their timing function on each keyframe.
    const easing = keyframes[0]?.easing ?? "linear";
    // Carry over only the properties the animation animates. Adding a
    // `transform` to an opacity-only animation, such as a reduced-motion
    // fade, would make the element a containing block for fixed-position
    // content while it runs.
    const start: Keyframe = { offset: 0, easing };
    if (keyframes.some((keyframe) => "opacity" in keyframe)) {
      start.opacity = frame.opacity;
    }
    if (keyframes.some((keyframe) => "transform" in keyframe)) {
      start.transform = frame.transform;
    }
    effect.setKeyframes([
      start,
      ...keyframes
        .filter((keyframe) => keyframe.offset !== 0)
        .map(({ computedOffset: _computedOffset, ...keyframe }) => keyframe),
    ]);
    // An exit holds the interrupted frame through any delay, rather than the
    // resting style, so a staggered layer doesn't jump while it waits, and
    // keeps its last frame until the element unmounts. An enter keeps its
    // backwards-only fill, so nothing animated, like a `transform` that
    // would anchor fixed-position content to the overlay, stays once it
    // settles.
    if (isExit) {
      effect.updateTiming({ fill: "both" });
    }
  }
}

/**
 * Keeps an element mounted after it closes until its exit animation
 * finishes, and lets an interrupted animation pick up where the last one
 * left off.
 *
 * @remarks
 * Manages the element's `data-exiting` attribute itself, so don't render it.
 * Enter animations are plain CSS `@keyframes` that run when the element
 * mounts, and exit animations key on `[data-exiting]`. The attribute is set
 * and cleared just before the browser restyles, so the frame showing at that
 * moment can be read and the next animation started from it.
 *
 * @param getLayers - the element's animated layers
 * @returns whether the element is playing its exit animation
 */
export function usePresenceAnimation(
  ref: RefObject<HTMLElement | null>,
  isOpen: boolean,
  getLayers: (element: HTMLElement) => AnimatedLayer[],
) {
  const getLayersRef = useRef(getLayers);
  useIsomorphicLayoutEffect(() => {
    getLayersRef.current = getLayers;
  });

  // Exiting from the moment `isOpen` turns false until the exit animations
  // settle. A reopen ends the exit right away.
  // Count each opening, and the latest opening whose exit has finished. The
  // element is exiting while it's closed and its last opening's exit hasn't
  // finished. Both counts change only through functional updates outside
  // render, which React always replays in order, so an earlier exit's
  // completion that it applies late, after the element reopens and closes
  // again, can't end the later exit.
  const [openings, setOpenings] = useState(0);
  const [finishedOpening, setFinishedOpening] = useState(0);
  useIsomorphicLayoutEffect(() => {
    if (isOpen) {
      setOpenings((count) => count + 1);
    }
  }, [isOpen]);
  const isExiting = !isOpen && finishedOpening < openings;

  // Runs before anything has restyled the element since it closed, so the
  // frame it was showing can still be read. This waits on the animations
  // itself, rather than through react-aria's `useExitAnimation`, which also
  // waits on the element's own animations and never finishes the exit if one
  // of them is canceled.
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!isExiting) {
      return;
    }
    const opening = openings;
    const finishExit = () =>
      setFinishedOpening((finished) => Math.max(finished, opening));
    // JSDOM doesn't implement the Web Animations API, so there's nothing to
    // wait for.
    if (!element || !("getAnimations" in element)) {
      finishExit();
      return;
    }
    const frames = readFrames(getLayersRef.current(element));
    element.setAttribute(EXITING_ATTRIBUTE, "");
    continueFrom(element, frames, true);
    let isCurrent = true;
    void Promise.resolve(waitForExitAnimations(element)).then(() => {
      if (isCurrent) {
        finishExit();
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [isExiting, openings, ref]);

  // Reopened mid-exit: drop the exit and play the enter from where it was.
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!isOpen || !element?.hasAttribute(EXITING_ATTRIBUTE)) {
      return;
    }
    const frames = readFrames(getLayersRef.current(element));
    element.removeAttribute(EXITING_ATTRIBUTE);
    continueFrom(element, frames, false);
  }, [isOpen, ref]);

  return isExiting;
}

/**
 * Keeps an overlay mounted after it closes until its exit animation finishes.
 *
 * @remarks
 * Render the overlay only while `isMounted`, and attach `ref` to its
 * outermost element. `data-exiting` is set on that element while the exit
 * animations play; see `usePresenceAnimation`. The overlay stays mounted until
 * the animations on that element and its direct children finish.
 */
export function useOverlayPresence(isOpen: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const isExiting = usePresenceAnimation(ref, isOpen, getOverlayLayers);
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
