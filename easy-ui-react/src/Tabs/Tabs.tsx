import React, {
  MutableRefObject,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useEdgeInterceptors } from "../DataGrid/useEdgeInterceptors";
import { DesignTokenNamespace } from "../types";
import {
  ResponsiveProp,
  classNames,
  getComponentToken,
  getResponsiveDesignToken,
  getResponsiveValue,
} from "../utilities/css";
import { Edge } from "./Edge";
import { TabsItem } from "./TabsItem";
import { HoverIndicator, TabsContext } from "./context";
import { useScrollbar } from "./useScrollbar";
import { getBleed } from "./util";

import styles from "./Tabs.module.scss";

// how long the hover indicator lingers after the pointer leaves a tab, so it
// can slide to a neighboring tab instead of fading out and back in
const HOVER_HIDE_DELAY = 50;

type HoverIndicatorState = {
  geometry: HoverIndicator;
  isVisible: boolean;
  isSliding: boolean;
};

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
   * last labels. `'0'` makes the labels and their underlines flush with the
   * edge. Takes precedence over `padding`.
   *
   * @default '2'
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

  const [hoverIndicator, setHoverIndicator] =
    useState<HoverIndicatorState | null>(null);
  const hideHoverTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(hideHoverTimeoutRef.current), []);

  const context = useMemo(() => {
    return {
      setIndicatorWidth,
      setIndicatorPosition,
      showHoverIndicator: (geometry: HoverIndicator) => {
        window.clearTimeout(hideHoverTimeoutRef.current);
        // slide when moving straight from one tab to another; otherwise
        // appear in place
        setHoverIndicator((prev) => ({
          geometry,
          isVisible: true,
          isSliding: Boolean(prev?.isVisible),
        }));
      },
      hideHoverIndicator: (owner: string) => {
        // hiding waits briefly so that moving onto the next tab can claim the
        // indicator and slide it there, rather than fading out and back in
        window.clearTimeout(hideHoverTimeoutRef.current);
        hideHoverTimeoutRef.current = window.setTimeout(() => {
          setHoverIndicator((prev) =>
            prev?.geometry.owner === owner
              ? { ...prev, isVisible: false, isSliding: false }
              : prev,
          );
        }, HOVER_HIDE_DELAY);
      },
    };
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
            `${hoverIndicator.geometry.width}px`,
          ),
          ...getComponentToken(
            "tab-nav",
            "hover-indicator-position",
            `${hoverIndicator.geometry.position}px`,
          ),
        }
      : {}),
  };

  const paddingStyle = {
    ...getResponsiveDesignToken("tab-nav", "padding-top", "space", paddingY),
    ...getResponsiveDesignToken("tab-nav", "padding-bottom", "space", paddingY),
    ...getResponsiveDesignToken("tab-nav", "padding-left", "space", paddingX),
    ...getResponsiveDesignToken("tab-nav", "padding-right", "space", paddingX),
    ...getResponsiveValue("tab-nav", "bleed", getBleed(paddingX)),
  } as React.CSSProperties;

  return (
    <TabsContext.Provider value={context}>
      <div className={styles.root} style={paddingStyle}>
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
              >
                {children}
              </ListComponent>
              {renderInterceptors()}
            </div>
            {/* always rendered, so the first hover can fade in from hidden */}
            <div
              aria-hidden="true"
              className={classNames(
                styles.hoverIndicator,
                hoverIndicator?.isVisible && styles.hoverIndicatorVisible,
                hoverIndicator?.isSliding && styles.hoverIndicatorSliding,
              )}
            />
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
      </div>
    </TabsContext.Provider>
  );
}

Tabs.Item = TabsItem;
