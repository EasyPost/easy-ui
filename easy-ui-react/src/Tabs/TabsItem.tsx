import React, {
  ComponentProps,
  ElementType,
  MutableRefObject,
  ReactNode,
  useRef,
} from "react";
import { mergeProps, useFocusRing, useHover } from "react-aria";
import { Icon } from "../Icon";
import { IconSymbol } from "../types";
import { classNames } from "../utilities/css";
import { useTabs } from "./context";
import { useHoverIndicator } from "./useHoverIndicator";
import { useIndicatorSizing } from "./useIndicatorSizing";
import { useScrollIntoViewIfNeeded } from "./useScrollIntoViewIfNeeded";

import styles from "./TabsItem.module.scss";

export const SCROLL_PADDING = 32;

type TabsItemProps<T extends ElementType = "span"> = ComponentProps<T> & {
  containerComponent: "span" | "div" | "li";
  tabComponent?: T;
  tabRef?: MutableRefObject<null>;
  children: ReactNode;
  isSelected?: boolean;
  isDisabled?: boolean;
  icon?: IconSymbol;
};

export function TabsItem<T extends ElementType = "span">(
  props: TabsItemProps<T>,
) {
  const {
    containerComponent: ContainerComponent = "div",
    tabComponent: TabComponent = "span",
    tabRef,
    children,
    isSelected,
    isDisabled,
    icon,
    ...elementProps
  } = props;
  const {
    setIndicatorWidth,
    setIndicatorPosition,
    showHoverIndicator,
    hideHoverIndicator,
  } = useTabs();

  const ref = useRef<HTMLElement | null>(null);
  const { isHovered, hoverProps } = useHover({});
  const { isFocusVisible, focusProps } = useFocusRing();

  useIndicatorSizing({
    itemRef: ref,
    isSelected,
    setIndicatorPosition,
    setIndicatorWidth,
  });

  useHoverIndicator({
    itemRef: ref,
    isActive: isHovered && !isSelected && !isDisabled,
    showHoverIndicator,
    hideHoverIndicator,
  });

  useScrollIntoViewIfNeeded({ itemRef: ref, isSelected });

  const className = classNames(
    styles.TabsItem,
    isSelected && styles.selected,
    isHovered && !isDisabled && styles.hovered,
    isDisabled && styles.disabled,
    isFocusVisible && styles.focusVisible,
  );

  return (
    <ContainerComponent className={className}>
      <TabComponent
        ref={tabRef}
        {...mergeProps(hoverProps, focusProps, elementProps as object)}
        className={styles.tab}
      >
        {/* the icon sits inside the measured element so the underline spans
            the icon and the label */}
        <span ref={ref} className={styles.text}>
          {icon ? <Icon symbol={icon} size="sm" /> : null}
          {children}
        </span>
      </TabComponent>
    </ContainerComponent>
  );
}
