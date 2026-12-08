import ChevronRight400 from "@easypost/easy-ui-icons/ChevronRight400";
import React, { MutableRefObject } from "react";
import { Icon } from "../Icon";
import { classNames, variationName } from "../utilities/css";

import styles from "./Edge.module.scss";

type EdgeProps = {
  side: "left" | "right";
  isUnderScroll: boolean;
  navRef: MutableRefObject<HTMLElement | null>;
};

/**
 * Overlays an edge of the tab bar while tabs are scrolled out of view past
 * it, with a button that scrolls them back into view.
 *
 * @privateRemarks
 * The button is for mouse users without a trackpad or scroll wheel, so it's
 * inert on touch screens, where it would otherwise take taps meant for the
 * tabs beneath it. It's
 * hidden from assistive technology and skipped by the keyboard because
 * keyboard users already move through the tabs and each focused or selected
 * tab scrolls itself into view.
 */
export function Edge({ side, isUnderScroll, navRef }: EdgeProps) {
  const className = classNames(
    styles.Edge,
    styles[variationName("side", side)],
    isUnderScroll && styles.activated,
  );
  const handleClick = () => {
    const $nav = navRef.current;
    if (!$nav) return;
    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;
    const distance = $nav.clientWidth * 0.75;
    $nav.scrollBy({
      left: side === "left" ? -distance : distance,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };
  return (
    <div className={className}>
      <button
        type="button"
        className={styles.button}
        tabIndex={-1}
        aria-hidden="true"
        // keeps a click from focusing the hidden button
        onMouseDown={(event) => event.preventDefault()}
        onClick={handleClick}
      >
        <Icon symbol={ChevronRight400} size="xs" />
      </button>
    </div>
  );
}
