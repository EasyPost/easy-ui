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
  const { setIndicatorWidth, setIndicatorPosition } = useTabs();

  const ref = useRef<HTMLElement | null>(null);
  const { isHovered, hoverProps } = useHover({});
  const { isFocusVisible, focusProps } = useFocusRing();

  useIndicatorSizing({
    itemRef: ref,
    isSelected,
    setIndicatorPosition,
    setIndicatorWidth,
  });

  useScrollIntoViewIfNeeded({ itemRef: ref, isSelected, isFocusVisible });

  const className = classNames(
    styles.TabsItem,
    isSelected && styles.selected,
    isHovered && !isDisabled && styles.hovered,
    isDisabled && styles.disabled,
    isFocusVisible && styles.focusVisible,
  );

  return (
    // the whole tab is measured, so the underline spans the label and its
    // padding, matching the hover fill
    <ContainerComponent ref={ref} className={className}>
      <TabComponent
        ref={tabRef}
        {...mergeProps(hoverProps, focusProps, elementProps as object)}
        className={styles.tab}
      >
        <span className={styles.text}>
          {icon ? <Icon symbol={icon} size="sm" /> : null}
          {/* a text label carries a hidden semibold copy of itself, which
              reserves the selected label's width so selecting a tab doesn't
              shift its neighbors */}
          <span
            className={styles.label}
            data-content={
              typeof children === "string" || typeof children === "number"
                ? children
                : undefined
            }
          >
            {children}
          </span>
        </span>
      </TabComponent>
    </ContainerComponent>
  );
}
