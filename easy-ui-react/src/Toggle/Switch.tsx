import React from "react";
import { classNames, variationName } from "../utilities/css";

import styles from "./Switch.module.scss";

export type SwitchSize = "md" | "lg";

// Track width and height for each size; the thumb is inset by an eighth of
// the height, so it scales with the track (12px thumb in 16px, 18px in 24px).
const DIMENSIONS: Record<SwitchSize, { width: number; height: number }> = {
  md: { width: 32, height: 16 },
  lg: { width: 48, height: 24 },
};

export type SwitchProps = {
  /**
   * Class name for the switch's root element.
   */
  className?: string;

  /**
   * The color variant for the background of the switch when enabled
   */
  variant: "primary" | "success" | "danger";

  /**
   * Size of the switch.
   * @default md
   */
  size?: SwitchSize;

  /**
   * Whether the switch should be disabled.
   */
  isDisabled?: boolean;

  /**
   * Whether the switch should be focused.
   */
  isFocusVisible?: boolean;

  /**
   * Whether the switch should be hovered.
   */
  isHovered?: boolean;

  /**
   * Whether the switch should be selected.
   */
  isSelected?: boolean;
};

/**
 * A custom-styled control for displaying an "on/off" state.
 */
export function Switch(props: SwitchProps) {
  const {
    className: classNameProp,
    isDisabled,
    isFocusVisible,
    isHovered,
    isSelected,
    size = "md",
    variant,
  } = props;
  const { width, height } = DIMENSIONS[size];
  const radius = height / 2;
  const inset = height / 8;

  const className = classNames(
    classNameProp,
    styles.Switch,
    isDisabled && styles.disabled,
    styles[variationName("variant", variant)],
    isFocusVisible && styles.focusVisible,
    isHovered && styles.hovered,
    isSelected && styles.selected,
  );

  return (
    <span className={className}>
      <svg width={width} height={height} aria-hidden="true">
        <rect
          className={styles.track}
          x={0}
          y={0}
          width={width}
          height={height}
          rx={radius}
        />
        <circle
          className={styles.thumb}
          cx={isSelected ? width - radius : radius}
          cy={radius}
          r={radius - inset}
        />
      </svg>
    </span>
  );
}
