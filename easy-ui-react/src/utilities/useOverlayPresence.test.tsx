import { act, render } from "@testing-library/react";
import React from "react";
import { createPortal } from "react-dom";
import { vi } from "vitest";
import { useOverlayPresence } from "./useOverlayPresence";

// JSDOM has no Web Animations API. These fakes stand in for the CSS
// animations a browser runs on an overlay's two layers, its `::before`
// backdrop and its box, so the tests can drive interruptions and overlapping
// exits and see how each new animation is started.

class FakeKeyframeEffect {
  setKeyframes = vi.fn();
  updateTiming = vi.fn();
  constructor(
    public target: Element,
    public pseudoElement: string | null,
    private keyframes: ComputedKeyframe[],
  ) {}
  getKeyframes() {
    return this.keyframes;
  }
}

type FakeAnimation = {
  effect: FakeKeyframeEffect;
  playState: AnimationPlayState;
  finished: Promise<unknown>;
  finish: () => void;
  cancel: () => void;
};

function fakeAnimation(
  target: Element,
  pseudoElement: string | null,
  keyframes: ComputedKeyframe[],
): FakeAnimation {
  let finish = () => {};
  let cancel = () => {};
  const finished = new Promise((resolve, reject) => {
    finish = () => resolve(undefined);
    cancel = () => reject(new DOMException("", "AbortError"));
  });
  finished.catch(() => {});
  return {
    effect: new FakeKeyframeEffect(target, pseudoElement, keyframes),
    playState: "running",
    finished,
    finish,
    cancel,
  };
}

const ENTER_EASING = "cubic-bezier(0.2, 0, 0, 1)";
const EXIT_EASING = "cubic-bezier(0.4, 0, 1, 1)";

// The backdrop only fades; the box also slides.
function enterKeyframes(slides: boolean): ComputedKeyframe[] {
  return [
    {
      offset: 0,
      computedOffset: 0,
      easing: ENTER_EASING,
      composite: "auto",
      opacity: "0",
      ...(slides ? { transform: "translateY(16px)" } : {}),
    },
  ];
}

function exitKeyframes(slides: boolean): ComputedKeyframe[] {
  return [
    {
      offset: 1,
      computedOffset: 1,
      easing: EXIT_EASING,
      composite: "auto",
      opacity: "0",
      ...(slides ? { transform: "translateY(16px)" } : {}),
    },
  ];
}

// The frame each layer is showing when it's interrupted.
const BACKDROP_FRAME = { opacity: "0.3", transform: "none" };
const BOX_FRAME = { opacity: "0.6", transform: "matrix(1, 0, 0, 1, 0, 8)" };

describe("useOverlayPresence", () => {
  const originalGetAnimations = Element.prototype.getAnimations;
  const originalGetComputedStyle = window.getComputedStyle;
  let animations: FakeAnimation[];
  // A new layer animation starts each time `data-exiting` is set or cleared,
  // as a browser would on its next restyle.
  let startedFor: string | null;

  beforeEach(() => {
    vi.stubGlobal("KeyframeEffect", FakeKeyframeEffect);
    animations = [];
    startedFor = null;
    Element.prototype.getAnimations = function (
      this: Element,
      options?: GetAnimationsOptions,
    ) {
      if (!options?.subtree || !this.hasAttribute("data-overlay")) {
        return [];
      }
      const state = this.hasAttribute("data-exiting") ? "exit" : "enter";
      if (startedFor !== state) {
        startedFor = state;
        const keyframes = state === "exit" ? exitKeyframes : enterKeyframes;
        animations = [
          fakeAnimation(this, "::before", keyframes(false)),
          fakeAnimation(this.firstElementChild!, null, keyframes(true)),
        ];
      }
      return animations.filter(
        (animation) => animation.playState === "running",
      ) as unknown as Animation[];
    };
    window.getComputedStyle = ((element: Element, pseudo?: string | null) =>
      pseudo === "::before"
        ? BACKDROP_FRAME
        : element.hasAttribute("data-box")
          ? BOX_FRAME
          : originalGetComputedStyle(element)) as typeof getComputedStyle;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.getComputedStyle = originalGetComputedStyle;
    if (originalGetAnimations) {
      Element.prototype.getAnimations = originalGetAnimations;
    } else {
      delete (Element.prototype as Partial<Element>).getAnimations;
    }
  });

  function Overlay({ isOpen }: { isOpen: boolean }) {
    const { ref, isMounted } = useOverlayPresence(isOpen);
    if (!isMounted) {
      return null;
    }
    return (
      <div ref={ref} data-overlay="">
        <div data-box="" />
      </div>
    );
  }

  function getOverlay() {
    return document.querySelector("[data-overlay]");
  }

  function startEnter() {
    // A browser starts the enter animations as the overlay mounts.
    getOverlay()!.getAnimations({ subtree: true });
  }

  function expectStartedFrom(
    animation: FakeAnimation,
    frame: { opacity: string; transform?: string },
    easing: string,
  ) {
    const [first] = animation.effect.setKeyframes.mock.calls[0][0];
    expect(first).toEqual({ offset: 0, easing, ...frame });
  }

  it("should start an exit that interrupts the enter from the frame showing", async () => {
    const { rerender } = render(<Overlay isOpen />);
    startEnter();

    rerender(<Overlay isOpen={false} />);

    expect(getOverlay()).toHaveAttribute("data-exiting");
    const [backdrop, box] = animations;
    // the backdrop only fades, so it gets no `transform`, which would make it
    // a containing block for fixed-position content while it runs
    expectStartedFrom(
      backdrop,
      { opacity: BACKDROP_FRAME.opacity },
      EXIT_EASING,
    );
    expectStartedFrom(box, BOX_FRAME, EXIT_EASING);
    // the rest of the exit is kept, without the computed offsets
    expect(box.effect.setKeyframes.mock.calls[0][0].slice(1)).toEqual([
      {
        offset: 1,
        easing: EXIT_EASING,
        composite: "auto",
        opacity: "0",
        transform: "translateY(16px)",
      },
    ]);
    // an exit holds its frames through any delay and until it unmounts
    expect(backdrop.effect.updateTiming).toHaveBeenCalledWith({ fill: "both" });
    expect(box.effect.updateTiming).toHaveBeenCalledWith({ fill: "both" });

    await act(async () => {
      animations.forEach((animation) => animation.finish());
    });
    expect(getOverlay()).toBeNull();
  });

  it("should resume an enter that interrupts the exit from the frame showing, keeping its backwards fill", () => {
    const { rerender } = render(<Overlay isOpen />);
    startEnter();
    rerender(<Overlay isOpen={false} />);

    rerender(<Overlay isOpen />);

    expect(getOverlay()).not.toHaveAttribute("data-exiting");
    const [backdrop, box] = animations;
    expectStartedFrom(
      backdrop,
      { opacity: BACKDROP_FRAME.opacity },
      ENTER_EASING,
    );
    expectStartedFrom(box, BOX_FRAME, ENTER_EASING);
    // the enter keeps its own fill, so no transform stays once it settles
    expect(backdrop.effect.updateTiming).not.toHaveBeenCalled();
    expect(box.effect.updateTiming).not.toHaveBeenCalled();
  });

  it("should not let an earlier exit end a later one", async () => {
    const { rerender } = render(<Overlay isOpen />);
    startEnter();
    rerender(<Overlay isOpen={false} />);
    const firstExit = animations;
    rerender(<Overlay isOpen />);
    rerender(<Overlay isOpen={false} />);
    const secondExit = animations;
    expect(secondExit).not.toBe(firstExit);

    // the interrupted exit settles late
    await act(async () => {
      firstExit.forEach((animation) => animation.finish());
    });
    expect(getOverlay()).toHaveAttribute("data-exiting");

    await act(async () => {
      secondExit.forEach((animation) => animation.finish());
    });
    expect(getOverlay()).toBeNull();
  });

  it("should finish an exit once every layer settles, finished or canceled", async () => {
    const { rerender } = render(<Overlay isOpen />);
    startEnter();
    rerender(<Overlay isOpen={false} />);
    const [backdrop, box] = animations;

    await act(async () => {
      box.cancel();
    });
    expect(getOverlay()).toHaveAttribute("data-exiting");

    await act(async () => {
      backdrop.finish();
    });
    expect(getOverlay()).toBeNull();
  });

  it("should resume animations of an overlay rendered into an iframe", () => {
    const iframe = document.createElement("iframe");
    document.body.appendChild(iframe);
    const frameWindow = iframe.contentWindow! as Omit<
      Window & typeof globalThis,
      "KeyframeEffect"
    > & { KeyframeEffect?: unknown };
    // Only the iframe's window has the animation classes its elements use.
    vi.stubGlobal("KeyframeEffect", undefined);
    frameWindow.KeyframeEffect = FakeKeyframeEffect;
    frameWindow.Element.prototype.getAnimations =
      Element.prototype.getAnimations;
    frameWindow.getComputedStyle = window.getComputedStyle;

    function FramedOverlay({ isOpen }: { isOpen: boolean }) {
      return createPortal(
        <Overlay isOpen={isOpen} />,
        iframe.contentDocument!.body,
      );
    }
    const { rerender } = render(<FramedOverlay isOpen />);
    const framed = iframe.contentDocument!.querySelector("[data-overlay]")!;
    framed.getAnimations({ subtree: true });

    rerender(<FramedOverlay isOpen={false} />);

    expect(framed).toHaveAttribute("data-exiting");
    const [backdrop, box] = animations;
    expectStartedFrom(
      backdrop,
      { opacity: BACKDROP_FRAME.opacity },
      EXIT_EASING,
    );
    expectStartedFrom(box, BOX_FRAME, EXIT_EASING);
    iframe.remove();
  });

  it("should leave without waiting when the browser can't animate", () => {
    delete (Element.prototype as Partial<Element>).getAnimations;
    const { rerender } = render(<Overlay isOpen />);

    rerender(<Overlay isOpen={false} />);

    expect(getOverlay()).toBeNull();
  });
});
