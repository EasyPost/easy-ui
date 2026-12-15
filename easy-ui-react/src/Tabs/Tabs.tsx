import React, {
  MutableRefObject,
  ReactNode,
  useMemo,
  useRef,
  useState,
} from "react";
import { useEdgeInterceptors } from "../DataGrid/useEdgeInterceptors";
import { DesignTokenNamespace } from "../types";
import {
  ResponsiveProp,
  getComponentToken,
  getResponsiveDesignToken,
} from "../utilities/css";
import { Edge } from "./Edge";
import { TabsItem } from "./TabsItem";
import { TabsContext } from "./context";
import { useScrollbar } from "./useScrollbar";

import styles from "./Tabs.module.scss";

export type TabsPadding = ResponsiveProp<DesignTokenNamespace<"space">>;

export type TabsPaddingProps = {
  /**
   * The spacing around the tab list. Accepts a spacing token or an object of
   * spacing tokens for different screen sizes. Useful for aligning the tabs
   * with the content of a surrounding card or container. The bottom border
   * spans the padding.
   *
   * @example
   * padding='2'
   * padding={{ xs: '1', md: '2' }}
   */
  padding?: TabsPadding;

  /**
   * The horizontal spacing around the tab list, measured to the first and
   * last tabs' hover fills, which extend 6px past their labels.
   * `'0'` makes the fills and underlines flush with the edge. Takes
   * precedence over `padding`.
   *
   * @default 10px, which puts the labels 16px from the edge
   * @example
   * paddingX='0'
   */
  paddingX?: TabsPadding;

  /**
   * The vertical spacing around the tab list. Takes precedence over
   * `padding`.
   *
   * @example
   * paddingY='1'
   */
  paddingY?: TabsPadding;

  /**
   * The spacing above the tab list. Takes precedence over `paddingY` and
   * `padding`.
   *
   * @example
   * paddingTop='0'
   */
  paddingTop?: TabsPadding;
};

/**
 * Splits the padding props from the rest, so `TabNav` and `TabPanels.Tabs`
 * can pass them through to `Tabs` as a group.
 */
export function splitTabsPaddingProps<P extends TabsPaddingProps>(
  props: P,
): [TabsPaddingProps, Omit<P, keyof TabsPaddingProps>] {
  const { padding, paddingX, paddingY, paddingTop, ...rest } = props;
  return [
    {
      padding,
      paddingX,
      paddingY,
      paddingTop,
    },
    rest,
  ];
}

export type TabsProps = TabsPaddingProps & {
  containerComponent: "div" | "nav";
  containerProps: object;
  listComponent: "div" | "ul";
  listProps: object;
  listRef?: MutableRefObject<null>;
  children: ReactNode;
};

/**
 * `Tabs` is the underlying implementation to the presentation of tabs in
 * `TabNav` and `TabPanels`. The specifics of each implementation is handled
 * by the respective component.
 *
 * @private
 * @ignore
 */
export function Tabs(props: TabsProps) {
  const {
    children,
    containerComponent: ContainerComponent,
    containerProps,
    listComponent: ListComponent,
    listRef,
    listProps,
    padding,
    paddingX,
    paddingY,
    paddingTop,
  } = props;

  const navRef = useRef(null);
  const containerRef = useRef(null);

  const [indicatorWidth, setIndicatorWidth] = useState<number>(0);
  const [indicatorPosition, setIndicatorPosition] = useState<number>(0);

  const [
    renderInterceptors,
    { isLeftEdgeUnderScroll, isRightEdgeUnderScroll },
  ] = useEdgeInterceptors(navRef);

  const context = useMemo(
    () => ({ setIndicatorWidth, setIndicatorPosition }),
    [],
  );

  useScrollbar({ navRef, containerRef });

  const style = {
    ...getComponentToken("tab-nav", "indicator-width", `${indicatorWidth}px`),
    ...getComponentToken(
      "tab-nav",
      "indicator-position",
      `${indicatorPosition}px`,
    ),
  };

  const paddingStyle = {
    // `paddingTop` wins over `paddingY`, which wins over `padding`, as in `Box`
    ...getResponsiveDesignToken(
      "tab-nav",
      "padding-top",
      "space",
      paddingTop ?? paddingY ?? padding,
    ),
    ...getResponsiveDesignToken(
      "tab-nav",
      "padding-bottom",
      "space",
      paddingY ?? padding,
    ),
    ...getResponsiveDesignToken(
      "tab-nav",
      "padding-left",
      "space",
      paddingX ?? padding,
    ),
    ...getResponsiveDesignToken(
      "tab-nav",
      "padding-right",
      "space",
      paddingX ?? padding,
    ),
  } as React.CSSProperties;

  return (
    <TabsContext.Provider value={context}>
      <div className={styles.Tabs} ref={containerRef}>
        <ContainerComponent
          {...containerProps}
          ref={navRef}
          className={styles.nav}
          style={style}
          data-ezui-tabs-indicator-parent="true"
          data-scroll-left={isLeftEdgeUnderScroll || undefined}
          data-scroll-right={isRightEdgeUnderScroll || undefined}
        >
          <div className={styles.listContainer}>
            <ListComponent
              ref={listRef}
              {...listProps}
              className={styles.list}
              style={paddingStyle}
            >
              {children}
            </ListComponent>
            {renderInterceptors()}
          </div>
          {indicatorWidth !== 0 ? (
            <div className={styles.indicator} data-ezui-tabs-indicator="" />
          ) : null}
        </ContainerComponent>
        <Edge
          side="left"
          isUnderScroll={isLeftEdgeUnderScroll}
          navRef={navRef}
        />
        <Edge
          side="right"
          isUnderScroll={isRightEdgeUnderScroll}
          navRef={navRef}
        />
      </div>
    </TabsContext.Provider>
  );
}

Tabs.Item = TabsItem;
