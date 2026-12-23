import React from "react";
import { classNames } from "../utilities/css";

import styles from "./ChartDataTable.module.scss";

export type ChartTableData = {
  /**
   * Header for the first column, which names each row, like `Date`. Leave
   * it empty for a grid whose rows and columns are both categories.
   */
  rowHeader: string;
  /** Headers for the value columns, usually one per series. */
  columns: string[];
  /**
   * One row per category or point in time, each with a unique header.
   * Cells are already formatted.
   */
  rows: { header: string; cells: string[] }[];
};

export type ChartDataTableProps = {
  /** Names the table. Usually the chart's own `aria-label`. */
  "aria-label"?: string;
  data: ChartTableData;
  /** Scrolls the table past this height, keeping the header in view. */
  maxHeight?: number | string;
  /** Keeps the table for screen readers only. */
  visuallyHidden?: boolean;
};

/**
 * A `<ChartDataTable />` shows a chart's data as a table: the accessible
 * alternative to a canvas, and a "view as table" option for anyone who
 * wants exact values.
 *
 * Easy UI's charts render one for screen readers already and show it with
 * `showDataTable`. Use it directly for a custom `<Chart />`.
 */
export function ChartDataTable({
  "aria-label": ariaLabel,
  data,
  maxHeight,
  visuallyHidden = false,
}: ChartDataTableProps) {
  return (
    <div
      className={classNames(
        styles.ChartDataTable,
        visuallyHidden && styles.visuallyHidden,
      )}
      style={visuallyHidden ? undefined : { maxHeight }}
      // A scrolling region has to be reachable by keyboard.
      tabIndex={visuallyHidden || maxHeight === undefined ? undefined : 0}
      role={visuallyHidden || maxHeight === undefined ? undefined : "region"}
      aria-label={visuallyHidden ? undefined : ariaLabel}
    >
      <table className={styles.table}>
        {ariaLabel && <caption className={styles.caption}>{ariaLabel}</caption>}
        <thead>
          <tr>
            {/* An empty corner is a plain cell, not a nameless header. */}
            {data.rowHeader ? <th scope="col">{data.rowHeader}</th> : <td />}
            {data.columns.map((column) => (
              <th key={column} scope="col" className={styles.numeric}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.header}>
              <th scope="row">{row.header}</th>
              {row.cells.map((cell, cellIndex) => (
                <td key={data.columns[cellIndex]} className={styles.numeric}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
