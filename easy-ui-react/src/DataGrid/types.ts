import { AriaLabelingProps } from "@react-types/shared";
import { Key } from "react-aria";
import { Selection, SelectionMode, SortDescriptor } from "react-stately";
import { ReactNode } from "react";
import { IconSymbol } from "../types";

/** Denote that an object must contain a key. */
export type KeyedObject<K extends Key = Key> = {
  readonly key: K;
};

export type Column = KeyedObject & {
  /** Arbitrary data is allowed. */
  [property: string]: unknown;
};

export type Row<D extends Record<string, unknown> = Record<string, unknown>> =
  KeyedObject & D;

export type MenuRowAction = {
  type: "menu";

  /** Optional custom accessibility label describing the menu action. */
  accessibilityLabel?: string;

  /** Render the menu overlay. */
  renderMenuOverlay: () => ReactNode;
};

export type ActionRowAction = {
  type: "action";

  /** Accessibility label describing the custom action. */
  accessibilityLabel: string;

  /** Icon symbol for the action. */
  iconSymbol: IconSymbol;

  /** Action to trigger. */
  onAction: () => void;
};

/**
 * Content of your own in the row actions column, such as a row's primary
 * action as a labelled `<Button size="sm" />`.
 *
 * @remarks
 * The data grid lays it out alongside the other actions: in the order given,
 * with the same gap, centered in the row. Put it before a `menu` action to keep
 * the kebab at the end of the row. Any row having one pads the column to match
 * the frozen column at the start of the grid.
 *
 * Render Easy UI controls, or others built on React Aria, so that pressing them
 * doesn't also trigger `onRowAction`. Keep the content within the row's height.
 */
export type CustomRowAction = {
  type: "custom";

  /** Renders the action's content. */
  render: () => ReactNode;
};

export type ColumnKey<C extends Column = Column> = C["key"];
export type RowKey<R extends Row = Row> = R["key"];

export type KeyedSortDescriptor<K extends Key = Key> = Omit<
  SortDescriptor,
  "column"
> & {
  column: K;
};

export type RowAction = MenuRowAction | ActionRowAction | CustomRowAction;

/**
 * How a data grid scrolls through its rows.
 *
 * @remarks
 * These are flat rather than a union keyed on `scrollMode`, so wrappers built
 * with `Partial<DataGridProps>` or `Omit<DataGridProps, ...>` keep working.
 */
export type DataGridScrollProps = {
  /**
   * Whether the rows scroll inside the data grid or with the page around it.
   *
   * @remarks
   * `container` scrolls the rows inside the data grid, bounded by `maxRows`.
   * `page` lets the data grid take its content's height and scroll with its
   * nearest scrolling ancestor, such as the page or a drawer's body, while its
   * column headers and footer stay in view. Use `stickyTop` to stick the
   * headers beneath whatever is already stuck there.
   *
   * @default container
   */
  scrollMode?: "container" | "page";

  /**
   * Constrains the height of the data grid to a set number of rows, or to the
   * height its container makes available with `auto`.
   *
   * @remarks
   * `auto` keeps the data grid within the space its container offers and
   * scrolls the rows inside that space, which suits a data grid that should
   * fill a fluid layout rather than a fixed count of rows. It shrinks to its
   * rows when they don't fill that space, so it never draws an empty region
   * beneath them. Some ancestor has to establish a height for there to be
   * space to work from; with none, the data grid falls back to drawing every
   * row.
   *
   * Has no effect when `scrollMode` is `page`, where the data grid takes its
   * content's height.
   */
  maxRows?: number | "auto";

  /**
   * How much is already stuck to the top of the scrolling ancestor, such as an
   * app's top bar or a sticky toolbar above the data grid. The column headers
   * stick beneath it.
   *
   * @remarks
   * Any CSS length, including `calc()` and custom properties, such as
   * `"var(--app-top-bar-height)"`. Percentages aren't supported. Only applies
   * when `scrollMode` is `page`.
   *
   * @default 0px
   */
  stickyTop?: string;
};

export type DataGridProps<
  C extends Column = Column,
  R extends Row = Row,
> = AriaLabelingProps &
  DataGridScrollProps & {
    /**
     * Whether text in cells and column headers can wrap onto more than one line.
     *
     * @remarks
     * Rows are a fixed height for each `size`, so by default text stays on one
     * line and a grid narrower than its content scrolls sideways. Allow wrapping
     * only when rows have the height for the lines it adds, such as `size="lg"`.
     * To wrap a single cell, render its content in
     * `<Text whiteSpace="normal">`.
     *
     * @default false
     */
    allowsTextWrap?: boolean;

    /** Use columns and rows to specify data grid content. */
    children?: never;

    /** List of keys for columns to allow sort. */
    columnKeysAllowingSort?: ColumnKey<C>[];

    /** Columns for the table. */
    columns: C[];

    /** The initial expanded key in the collection (uncontrolled). */
    defaultExpandedKey?: RowKey<R>;

    /** The initial selected keys in the collection (uncontrolled). */
    defaultSelectedKeys?: "all" | Iterable<RowKey<R>>;

    /** A list of row keys to disable from selection. */
    disabledKeys?: Iterable<RowKey<R>>;

    /** The currently expanded key in the collection (controlled). */
    expandedKey?: RowKey<R>;

    /**
     * Variant of the data grid header to use.
     * @default primary
     */
    headerVariant?: "primary" | "secondary" | "emphasized";

    /** Handler that is called when a user performs an action on the cell. */
    onCellAction?: (key: RowKey<R>) => void;

    /** Handler that is called when the expansion changes. */
    onExpandedChange?: (key: RowKey<R>) => void;

    /** Handler that is called when a user performs an action on the row. */
    onRowAction?: (key: RowKey<R>) => void;

    /** Handler that is called when the selection changes. */
    onSelectionChange?: (keys: Selection) => void;

    /** Handler that is called when the sorted column or direction changes. */
    onSortChange?: (descriptor: KeyedSortDescriptor<ColumnKey<C>>) => void;

    /** Renders the content of a column cell. */
    renderColumnCell: (cell: C) => ReactNode;

    /** Renders the contents of the expanded row. */
    renderExpandedRow?: (key: RowKey<R>) => ReactNode;

    /** Renders the content of a row cell. */
    renderRowCell: (
      cell: unknown,
      columnKey: ColumnKey<C>,
      row: R,
    ) => ReactNode;

    /** Actions for the row */
    rowActions?: (key: RowKey<R>) => RowAction[];

    /** Rows for the table. */
    rows: R[];

    /** The currently selected keys in the collection (controlled). */
    selectedKeys?: "all" | Iterable<RowKey<R>>;

    /** The type of selection that is allowed in the collection. */
    selectionMode?: SelectionMode;

    /**
     * Visual compactness of the DataGrid.
     * @default md
     */
    size?: "sm" | "md" | "lg";

    /** The current sorted column and direction. */
    sortDescriptor?: KeyedSortDescriptor<ColumnKey<C>>;

    /**
     * Renders the content of empty state.
     * @default "No Data"
     */
    renderEmptyState?: () => ReactNode;

    /**
     * Renders content into the header of the row actions column, such as an
     * icon button that customizes the columns.
     *
     * @remarks
     * The row actions column only exists when `rowActions` is set, so this
     * only shows with it. The content is aligned to the end of the column, and
     * it's frozen to the grid's end edge along with the rest of the column.
     * The column header keeps "Row actions" as its accessible name, so give an
     * icon button its own `accessibilityLabel`.
     *
     * @example
     * renderRowActionsHeader={() => (
     *   <IconButton
     *     icon={AddIcon}
     *     accessibilityLabel="Customize columns"
     *     variant="ghost"
     *     color="inverse"
     *     size="xs"
     *     onPress={openColumnSettings}
     *   />
     * )}
     */
    renderRowActionsHeader?: () => ReactNode;

    /**
     * Renders a footer that sticks to the bottom of the data grid.
     *
     * @remarks
     * The data grid supplies the sticky container, its top border, and the shadow
     * it casts over rows scrolling underneath. What goes inside is up to the
     * consumer; `<DataGrid.Footer />` lays content out into start, center, and
     * end regions. The footer stays mounted through empty and loading states.
     */
    renderFooter?: () => ReactNode;

    /**
     * Whether the table is currently loading.
     * @default false
     */
    isLoading?: boolean;
  };
