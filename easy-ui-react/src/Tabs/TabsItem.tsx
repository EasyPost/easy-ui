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

  useScrollIntoViewIfNeeded({ itemRef: ref, isSelected });

  const className = classNames(
    styles.TabsItem,
    isSelected && styles.selected,
    isHovered && !isDisabled && styles.hovered,
    isDisabled && styles.disabled,
    isFocusVisible && styles.focusVisible,
  );

  return (
    // the indicator and scroll position are measured from the container, which
    // hugs the tab, so the underline spans the tab's full padded width. the
    // container is measured rather than the tab because custom `as` components
    // aren't guaranteed to forward refs
    <ContainerComponent
      ref={ref as MutableRefObject<HTMLDivElement | null>}
      className={className}
    >
      <TabComponent
        ref={tabRef}
        {...mergeProps(hoverProps, focusProps, elementProps as object)}
        className={styles.tab}
      >
        {icon ? <Icon symbol={icon} /> : null}
        <span className={styles.text}>{children}</span>
      </TabComponent>
    </ContainerComponent>
  );
}
