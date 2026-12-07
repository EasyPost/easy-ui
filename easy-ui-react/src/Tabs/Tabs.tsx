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
import { HoverIndicator, TabsContext } from "./context";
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
   * The horizontal spacing around the tab list. Takes precedence over
   * `padding`.
   *
   * @example
   * paddingX='2'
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
};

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
    paddingX = padding,
    paddingY = padding,
  } = props;

  const navRef = useRef(null);
  const containerRef = useRef(null);

  const [indicatorWidth, setIndicatorWidth] = useState<number>(0);
  const [indicatorPosition, setIndicatorPosition] = useState<number>(0);

  const [
    renderInterceptors,
    { isLeftEdgeUnderScroll, isRightEdgeUnderScroll },
  ] = useEdgeInterceptors(navRef);

  const [hoverIndicator, setHoverIndicator] = useState<HoverIndicator | null>(
    null,
  );

  const context = useMemo(() => {
    return { setIndicatorWidth, setIndicatorPosition, setHoverIndicator };
  }, []);

  useScrollbar({ navRef, containerRef });

  const style = {
    ...getComponentToken("tab-nav", "indicator-width", `${indicatorWidth}px`),
    ...getComponentToken(
      "tab-nav",
      "indicator-position",
      `${indicatorPosition}px`,
    ),
    ...(hoverIndicator
      ? {
          ...getComponentToken(
            "tab-nav",
            "hover-indicator-width",
            `${hoverIndicator.width}px`,
          ),
          ...getComponentToken(
            "tab-nav",
            "hover-indicator-position",
            `${hoverIndicator.position}px`,
          ),
        }
      : {}),
  };

  const paddingStyle = {
    ...getResponsiveDesignToken("tab-nav", "padding-top", "space", paddingY),
    ...getResponsiveDesignToken("tab-nav", "padding-bottom", "space", paddingY),
    ...getResponsiveDesignToken("tab-nav", "padding-left", "space", paddingX),
    ...getResponsiveDesignToken("tab-nav", "padding-right", "space", paddingX),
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
          {hoverIndicator ? <div className={styles.hoverIndicator} /> : null}
          {indicatorWidth !== 0 ? <div className={styles.indicator} /> : null}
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
