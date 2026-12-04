import React, {
  CSSProperties,
  ReactElement,
  ReactNode,
  useMemo,
  useRef,
} from "react";
import { useTable } from "react-aria";
import { useTableState } from "react-stately";
import { classNames, getComponentToken, variationName } from "../utilities/css";
import { Cell, StaticCell } from "./Cell";
import { ColumnHeader } from "./ColumnHeader";
import { ExpandedRowContent } from "./ExpandedRowContent";
import { HeaderRow } from "./HeaderRow";
import { Row, StaticRow } from "./Row";
import { RowGroup } from "./RowGroup";
import {
  ACTIONS_COLUMN_KEY,
  DEFAULT_MAX_ROWS,
  DEFAULT_SIZE,
  EXPAND_COLUMN_KEY,
} from "./constants";
import { DataGridTableContext } from "./context";
import { FooterShell } from "./Footer";
import { Column, DataGridProps, Row as RowType } from "./types";
import { useEdgeInterceptors } from "./useEdgeInterceptors";
import { useExpandedRow } from "./useExpandedRow";
import { usePageScroll } from "./usePageScroll";
import { Spinner } from "../Spinner";

import styles from "./DataGrid.module.scss";

type TableProps<C extends Column, R extends RowType> = Omit<
  DataGridProps<C, R>,
  "children"
> & {
  children?: [ReactElement, ReactElement];
};

export function Table<C extends Column, R extends RowType>(
  props: TableProps<C, R>,
) {
  const {
    allowsTextWrap = false,
    headerVariant,
    maxRows = DEFAULT_MAX_ROWS,
    renderExpandedRow = (r) => r,
    selectionMode,
    size = DEFAULT_SIZE,
    renderEmptyState = () => "No Data",
    renderFooter,
    isLoading = false,
    rows,
    rowActions,
    scrollMode = "container",
    stickyTop,
  } = props;
  const isPageScroll = scrollMode === "page";

  const gridRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const stickyTopProbeRef = useRef<HTMLDivElement | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const innerContainerRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLTableElement | null>(null);
  const state = useTableState({
    ...(props as Parameters<typeof useTableState>[0]),
    selectionMode,
    selectionBehavior: "toggle",
    showSelectionCheckboxes: selectionMode !== "none",
  });
  const { gridProps } = useTable(props, state, tableRef);

  const { expandedRow, expandedRowStyle } = useExpandedRow({
    containerRef: innerContainerRef,
    state,
  });
  const [
    renderInterceptors,
    {
      isTopEdgeUnderScroll: isContainerTopEdgeUnderScroll,
      isBottomEdgeUnderScroll: isContainerBottomEdgeUnderScroll,
      isLeftEdgeUnderScroll,
      isRightEdgeUnderScroll,
    },
  ] = useEdgeInterceptors(scrollContainerRef);

  // In page mode the rows never scroll inside the grid, so the header and
  // footer shadows follow the grid's place in its scrolling ancestor instead.
  // `usePageScroll` marks the grid for those and the styles draw them, which
  // keeps them out of the render, and the grid's own scroller can't speak for
  // them: its content moves against it to cut off the rows the headers pass.
  // The sides still come from the grid's own scroller.
  const pageScroll = usePageScroll({
    isEnabled: isPageScroll,
    gridRef,
    tableRef,
    stickyTopProbeRef,
    topSentinelRef,
    bottomSentinelRef,
    stickyTop,
  });
  const isTopEdgeUnderScroll = !isPageScroll && isContainerTopEdgeUnderScroll;
  const isBottomEdgeUnderScroll =
    !isPageScroll && isContainerBottomEdgeUnderScroll;

  const { collection } = state;
  const { columns } = collection;

  const isAutoHeight = !isPageScroll && maxRows === "auto";

  const hasSelection = columns.some((c) => c.props.isSelectionCell);
  const hasExpansion = columns.some((c) => c.key === EXPAND_COLUMN_KEY);
  const hasRowActions = columns.some((c) => c.key === ACTIONS_COLUMN_KEY);
  // A labelled button gives the row actions column a visible edge, so the
  // column is padded to mirror the frozen column at the start. That has to be
  // decided for the whole column, or the kebabs wouldn't line up from row to
  // row.
  const hasCustomRowActions = useMemo(
    () =>
      hasRowActions &&
      !!rowActions &&
      rows.some((row) =>
        rowActions(row.key).some((action) => action.type === "custom"),
      ),
    [hasRowActions, rowActions, rows],
  );
  const hasOnRowAction = !!props.onRowAction;

  const dataGridClassName = classNames(
    styles.DataGrid,
    styles[variationName("size", size)],
    isAutoHeight && styles.maxRowsAuto,
    isPageScroll && styles.scrollModePage,
    isPageScroll && renderFooter && styles.hasFooter,
    allowsTextWrap && styles.allowsTextWrap,
  );

  const tableClassName = classNames(
    styles.table,
    headerVariant && styles[variationName("header", headerVariant)],
    hasSelection && styles.hasSelection,
    hasExpansion && styles.hasExpansion,
    hasRowActions && styles.hasRowActions,
    isTopEdgeUnderScroll && styles.topEdgeUnderScroll,
    isLeftEdgeUnderScroll && styles.leftEdgeUnderScroll,
    isRightEdgeUnderScroll && styles.rightEdgeUnderScroll,
  );

  const style = {
    // An auto height data grid takes its bound from its container rather than a
    // row count, so it leaves this token unset for the styles to fall back on
    ...getComponentToken(
      "data-grid",
      "max-rows",
      isAutoHeight || isPageScroll ? undefined : String(maxRows),
    ),
    ...pageScroll.style,
    ...expandedRowStyle,
  } as CSSProperties;

  const context = useMemo(() => {
    return {
      headerVariant,
      hasSelection,
      hasExpansion,
      hasRowActions,
      hasCustomRowActions,
      hasOnRowAction,
      isTopEdgeUnderScroll,
      isBottomEdgeUnderScroll,
      isLeftEdgeUnderScroll,
      isRightEdgeUnderScroll,
    };
  }, [
    headerVariant,
    hasSelection,
    hasExpansion,
    hasRowActions,
    hasCustomRowActions,
    hasOnRowAction,
    isTopEdgeUnderScroll,
    isBottomEdgeUnderScroll,
    isLeftEdgeUnderScroll,
    isRightEdgeUnderScroll,
  ]);

  return (
    <DataGridTableContext.Provider value={context}>
      <div ref={gridRef} className={dataGridClassName} style={style}>
        <PageClip isEnabled={isPageScroll}>
          <div ref={scrollContainerRef} className={styles.scrollContainer}>
            <div ref={innerContainerRef} className={styles.innerContainer}>
              <table {...gridProps} ref={tableRef} className={tableClassName}>
                <RowGroup as="thead">
                  {collection.headerRows.map((headerRow) => (
                    <HeaderRow
                      key={headerRow.key}
                      item={headerRow}
                      state={state}
                    >
                      {[...headerRow.childNodes].map((column) => (
                        <ColumnHeader
                          key={column.key}
                          column={column}
                          state={state}
                        />
                      ))}
                    </HeaderRow>
                  ))}
                </RowGroup>
                <RowGroup as="tbody">
                  {collection.size === 0 || isLoading ? (
                    <StaticRow>
                      <StaticCell colSpan={collection.columnCount}>
                        {isLoading ? (
                          <Spinner isIndeterminate size="sm">
                            Loading..
                          </Spinner>
                        ) : (
                          renderEmptyState()
                        )}
                      </StaticCell>
                    </StaticRow>
                  ) : (
                    [...collection.body.childNodes].map((row) => (
                      <Row
                        key={row.key}
                        item={row}
                        state={state}
                        isExpanded={
                          expandedRow ? expandedRow.key === row.key : false
                        }
                      >
                        {[...row.childNodes].map((cell) => (
                          <Cell key={cell.key} cell={cell} state={state} />
                        ))}
                      </Row>
                    ))
                  )}
                </RowGroup>
              </table>
              {expandedRow && (
                <ExpandedRowContent>
                  {renderExpandedRow(expandedRow.key)}
                </ExpandedRowContent>
              )}
              {renderInterceptors()}
            </div>
          </div>
          {isPageScroll && (
            <div className={styles.pageHeaderShadow} aria-hidden="true" />
          )}
          {renderFooter && <FooterShell>{renderFooter()}</FooterShell>}
        </PageClip>
        {isPageScroll && (
          <>
            <div className={styles.pageFrame} aria-hidden="true">
              <div className={styles.pageFrameTop} />
              <div className={styles.pageFrameSides} />
            </div>
            <div
              ref={stickyTopProbeRef}
              className={styles.stickyTopProbe}
              aria-hidden="true"
            />
            <div
              ref={topSentinelRef}
              className={classNames(styles.pageSentinel, styles.top)}
              aria-hidden="true"
            />
            <div
              ref={bottomSentinelRef}
              className={classNames(styles.pageSentinel, styles.bottom)}
              aria-hidden="true"
            />
          </>
        )}
      </div>
    </DataGridTableContext.Provider>
  );
}

/**
 * In page mode, clips the rows and the footer to the inside of the frame's
 * border, which `.pageFrame` draws around them unclipped. Otherwise the frame
 * clips and draws its own border, and this renders nothing of its own.
 */
function PageClip({
  isEnabled,
  children,
}: {
  isEnabled: boolean;
  children: ReactNode;
}) {
  return isEnabled ? (
    <div className={styles.pageClip}>{children}</div>
  ) : (
    <>{children}</>
  );
}
