import CheckCircleIcon from "@easypost/easy-ui-icons/CheckCircle";
import AddIcon from "@easypost/easy-ui-icons/Add";
import ErrorIcon from "@easypost/easy-ui-icons/Error";
import tokens from "@easypost/easy-ui-tokens/js/tokens";
import { action } from "storybook/actions";
import { Meta, StoryObj } from "@storybook/react-vite";
import React, { CSSProperties, ReactNode, useEffect, useState } from "react";
import { Key } from "react-aria";
import { useAsyncList } from "react-stately";
import { Box } from "../Box";
import { Card } from "../Card";
import { HorizontalStack } from "../HorizontalStack";
import { Icon } from "../Icon";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { Menu } from "../Menu";
import { Spinner } from "../Spinner";
import { Text } from "../Text";
import {
  PlaceholderBox,
  createNaiveSortingFunction,
} from "../utilities/storybook";
import { DataGrid } from "./DataGrid";
import { DataGridProps, RowAction } from "./types";

type Story = StoryObj<typeof DataGrid>;

const columns = [
  { key: "name", name: "Name" },
  { key: "email", name: "Email" },
  { key: "permissions", name: "Permissions" },
  { key: "status", name: "Status" },
  { key: "lastActive", name: "Last Active" },
];

const rows = [
  {
    key: 1,
    name: "Julie Smith",
    email: "julie.smith@example.com",
    permissions: "User",
    status: "Active",
    lastActive: "2022-12-08",
  },
  {
    key: 2,
    name: "Sam Frost",
    email: "sam.frost@example.com",
    permissions: "User",
    status: "Active",
    lastActive: "2022-12-12",
  },
  {
    key: 3,
    name: "Ashley Benson",
    email: "ashley.benson@example.com",
    permissions: "Admin",
    status: "Active",
    lastActive: "2023-03-24",
  },
  {
    key: 4,
    name: "Robert Gomez",
    email: "robert.gomez@example.com",
    permissions: "User",
    status: "Inactive",
    lastActive: "2022-10-03",
  },
  {
    key: 5,
    name: "William Macintosh",
    email: "william.macintosh@example.com",
    permissions: "User",
    status: "Active",
    lastActive: "2023-01-12",
  },
  {
    key: 6,
    name: "Sarah Skylar",
    email: "sarah.skylar@example.com",
    permissions: "User",
    status: "Active",
    lastActive: "2023-06-06",
  },
];

// More rows than the auto height stories' layout has room for, so the data grid
// has something to scroll within the space it's given
const manyRows = Array.from({ length: 4 }, (_, i) =>
  rows.map((row) => ({ ...row, key: `${row.key}-${i}` })),
).flat();

// Wider than the frame as well as taller than it, so an auto height data grid
// has to scroll both axes at once
const wideColumns = [
  ...columns,
  { key: "team", name: "Team" },
  { key: "location", name: "Location" },
  { key: "phone", name: "Phone" },
  { key: "carrier", name: "Preferred Carrier" },
  { key: "shipments", name: "Shipments" },
  { key: "spend", name: "Monthly Spend" },
  { key: "createdAt", name: "Created" },
];

const manyWideRows = Array.from({ length: 60 }, (_, i) => {
  const row = rows[i % rows.length];
  return {
    ...row,
    key: `wide-${i}`,
    name: `${row.name} ${i + 1}`,
    team: ["Fulfillment", "Support", "Finance", "Engineering"][i % 4],
    location: [
      "San Francisco, CA",
      "Austin, TX",
      "Brooklyn, NY",
      "Boulder, CO",
    ][i % 4],
    phone: `+1 (555) ${String(100 + i).padStart(4, "0")}`,
    carrier: ["USPS", "UPS", "FedEx", "DHL Express"][i % 4],
    shipments: String(120 + i * 7),
    spend: `$${(1200 + i * 37).toLocaleString("en-US")}`,
    createdAt: `2023-${String((i % 12) + 1).padStart(2, "0")}-14`,
  };
});

// What's stuck above a page-scrolling data grid in its stories
const PAGE_TOP_BAR_HEIGHT = 56;
const PAGE_TOOLBAR_HEIGHT = 56;

// A primary action and a kebab menu per row, so the page-scrolling stories have
// a frozen column on each side
const pageRowActions: RowAction[] = [
  {
    type: "custom",
    render: () => (
      <Button size="sm" onPress={action("Buy Label pressed!")}>
        Buy Label
      </Button>
    ),
  },
  {
    type: "menu",
    renderMenuOverlay: () => (
      <Menu.Overlay onAction={action("Menu item clicked!")}>
        <Menu.Item>Edit</Menu.Item>
        <Menu.Item>Duplicate</Menu.Item>
      </Menu.Overlay>
    ),
  },
];

const Template = (args: Partial<DataGridProps>) => {
  return (
    <DataGrid
      columns={columns}
      rows={rows}
      renderColumnCell={(column) => String(column.name)}
      renderRowCell={(item) => String(item)}
      {...args}
    />
  );
};

const meta: Meta<typeof DataGrid> = {
  title: "Components/DataGrid",
  component: DataGrid,
  args: {
    headerVariant: "primary",
    selectionMode: "none",
  },
  parameters: {
    controls: {
      include: [],
    },
  },
};

export default meta;

export const Default: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid",
    onRowAction: action("Row action!"),
  },
  parameters: {
    controls: {
      include: [
        "aria-label",
        "headerVariant",
        "maxRows",
        "selectionMode",
        "templateColumns",
      ],
    },
  },
};

export const WithSelection: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with selection",
    selectionMode: "multiple",
  },
  parameters: {
    controls: {
      include: ["selectionMode"],
    },
  },
};

export const WithRowExpansion: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with row expansion",
    onRowAction: action("Row action!"),
    renderExpandedRow: (rowKey: Key) => (
      <PlaceholderBox width="100%" height="140px">
        Space for row {rowKey} content
      </PlaceholderBox>
    ),
  },
};

// The expanded content starts as a spinner and grows once its data arrives,
// the way content fetched as the row opens does. The row should grow with it
// rather than cut the content off over the next row.
export const WithRowExpansionLoadingContent: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with row expansion loading its content",
    renderExpandedRow: (rowKey: Key) => (
      <LoadingExpandedRowContent rowKey={rowKey} />
    ),
  },
};

export const WithKebabMenu: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with kebab menu",
    onRowAction: action("Row action!"),
    rowActions: () => [
      {
        type: "menu",
        renderMenuOverlay: () => (
          <Menu.Overlay onAction={action("Menu item clicked!")}>
            <Menu.Item>Action 1</Menu.Item>
            <Menu.Item>Action 2</Menu.Item>
          </Menu.Overlay>
        ),
      },
    ],
  },
};

export const WithHeaderVariant: Story = {
  render: WithSortTemplate.bind({}),
  args: {
    "aria-label": "Example data grid with header variant",
    onRowAction: action("Row action!"),
    headerVariant: "secondary",
  },
  parameters: {
    controls: {
      include: ["headerVariant"],
    },
  },
};

export const WithSort: Story = {
  render: WithSortTemplate.bind({}),
  args: {
    "aria-label": "Example data grid with sort",
  },
};

export const WithCustomSize: Story = {
  render: WithSortTemplate.bind({}),
  args: {
    "aria-label": "Example data grid with custom size",
    selectionMode: "multiple",
    size: "lg",
  },
  parameters: {
    controls: {
      include: ["size"],
    },
  },
};

/**
 * Text stays on one line by default, so a data grid narrower than its content
 * scrolls sideways. `allowsTextWrap` lets text wrap instead, which suits rows
 * with the height for the extra lines.
 */
export const WithTextWrap: Story = {
  render: (args) => (
    <div style={{ maxWidth: 480 }}>
      <Template {...args} />
    </div>
  ),
  args: {
    "aria-label": "Example data grid with text wrap",
    allowsTextWrap: true,
    size: "lg",
  },
  parameters: {
    controls: {
      include: ["allowsTextWrap", "size"],
    },
  },
};

export const WithCustomRendering: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with custom rendering",
    onRowAction: action("Row action!"),
    renderRowCell(cell, columnKey) {
      if (columnKey === "status") {
        return (
          <span style={{ color: cell === "Inactive" ? "red" : "green" }}>
            {String(cell)}
          </span>
        );
      }
      return String(cell);
    },
  },
};

export const WithIcons: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with icons",
    onRowAction: action("Row action!"),
    renderRowCell(cell, columnKey) {
      if (columnKey === "status") {
        return (
          <span style={{ color: cell === "Inactive" ? "red" : "green" }}>
            <Icon symbol={cell === "Inactive" ? ErrorIcon : CheckCircleIcon} />
          </span>
        );
      }
      return String(cell);
    },
  },
};

export const WithRowExpansionAndKebabMenu: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with row expansion and kebab menu",
    rows,
    onRowAction: action("Row action!"),
    renderExpandedRow: (rowKey: Key) => (
      <PlaceholderBox width="100%" height="140px">
        Space for row {rowKey} content
      </PlaceholderBox>
    ),
    rowActions: () => [
      {
        type: "menu",
        renderMenuOverlay: () => (
          <Menu.Overlay onAction={action("Menu item clicked!")}>
            <Menu.Item>Action 1</Menu.Item>
            <Menu.Item>Action 2</Menu.Item>
          </Menu.Overlay>
        ),
      },
    ],
  },
  parameters: {
    controls: {
      include: ["size", "maxRows"],
    },
  },
};

export const WithSelectionAndSortAndKebabMenu: Story = {
  render: WithSortTemplate.bind({}),
  args: {
    "aria-label": "Example data grid with selection and sort and kebab menu",
    selectionMode: "multiple",
    rowActions: () => [
      {
        type: "menu",
        renderMenuOverlay: () => (
          <Menu.Overlay onAction={action("Menu item clicked!")}>
            <Menu.Item>Action 1</Menu.Item>
            <Menu.Item>Action 2</Menu.Item>
          </Menu.Overlay>
        ),
      },
    ],
  },
  parameters: {
    controls: {
      include: ["size", "maxRows"],
    },
  },
};

export const EmptyState: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with no data",
    renderEmptyState: () => <span>No Data!!</span>,
    rows: [],
  },
};

export const LoadingState: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid loading state",
    isLoading: true,
    rows: [],
  },
  parameters: {
    controls: {
      include: ["isLoading"],
    },
  },
};

export const WithFooter: Story = {
  render: WithFooterTemplate.bind({}),
  args: {
    "aria-label": "Example data grid with a footer",
    maxRows: 4,
  },
  parameters: {
    controls: {
      include: ["maxRows", "size"],
    },
  },
};

export const WithCustomFooter: Story = {
  render: Template.bind({}),
  args: {
    "aria-label": "Example data grid with a custom footer",
    maxRows: 4,
    renderFooter: () => (
      <DataGrid.Footer
        start={<Text variant="body2">6 results</Text>}
        end={<Text variant="body2">Updated just now</Text>}
      />
    ),
  },
};

export const FooterWithEmptyState: Story = {
  render: WithFooterTemplate.bind({}),
  args: {
    "aria-label": "Example data grid with a footer and no data",
    rows: [],
  },
};

export const AutoHeight: Story = {
  render: AutoHeightTemplate.bind({}),
  args: {
    "aria-label": "Example data grid sized to its container",
    maxRows: "auto",
    rows: manyRows,
  },
  parameters: {
    controls: {
      include: ["maxRows", "size"],
    },
  },
};

export const AutoHeightWithFewRows: Story = {
  render: AutoHeightTemplate.bind({}),
  args: {
    "aria-label": "Example data grid sized to its container with few rows",
    maxRows: "auto",
    rows: rows.slice(0, 2),
  },
  parameters: {
    controls: {
      include: ["maxRows", "size"],
    },
  },
};

export const AutoHeightFillingItsContainer: Story = {
  render: AutoHeightFillTemplate.bind({}),
  args: {
    "aria-label": "Example data grid filling its container",
    maxRows: "auto",
    rows: rows.slice(0, 2),
  },
  parameters: {
    controls: {
      include: ["maxRows", "size"],
    },
  },
};

/**
 * Both axes scrolling at once inside an auto height: more columns than fit
 * across the frame and more rows than fit down it, with a sticky selection
 * column and a footer along for the ride.
 */
export const AutoHeightScrollingBothAxes: Story = {
  render: AutoHeightTemplate.bind({}),
  args: {
    "aria-label":
      "Example data grid sized to its container scrolling both axes",
    maxRows: "auto",
    columns: wideColumns,
    rows: manyWideRows,
    selectionMode: "multiple",
  },
  parameters: {
    controls: {
      include: ["maxRows", "size", "selectionMode"],
    },
  },
};

/**
 * The rows scroll with the page rather than inside the data grid. The column
 * headers stick beneath the page's top bar and the footer sticks to the bottom
 * of the page, so both stay in view as the rows go by. The grid is wide enough
 * to scroll sideways too, and the page behind it is tinted to show the stuck
 * headers' corners are cut out rather than painted over.
 */
export const PageScroll: Story = {
  render: PageScrollTemplate.bind({}),
  args: {
    "aria-label": "Example data grid scrolling with the page",
    scrollMode: "page",
    stickyTop: `${PAGE_TOP_BAR_HEIGHT}px`,
    columns: wideColumns,
    rows: manyWideRows,
    selectionMode: "multiple",
    rowActions: () => pageRowActions,
    renderRowActionsHeader: () => <CustomizeColumnsButton />,
  },
  parameters: {
    controls: {
      include: ["size", "headerVariant", "selectionMode"],
    },
  },
};

/**
 * Inside a card, beneath a toolbar that sticks along with the page's top bar.
 * The column headers stick beneath both, so `stickyTop` adds them up.
 */
export const PageScrollInCard: Story = {
  render: PageScrollInCardTemplate.bind({}),
  args: {
    "aria-label": "Example data grid scrolling with the page in a card",
    scrollMode: "page",
    stickyTop: `${PAGE_TOP_BAR_HEIGHT + PAGE_TOOLBAR_HEIGHT}px`,
    columns: wideColumns,
    rows: manyWideRows,
    rowActions: () => pageRowActions,
    renderRowActionsHeader: () => <CustomizeColumnsButton />,
  },
  parameters: {
    controls: {
      include: ["size", "headerVariant"],
    },
  },
};

function PageScrollTemplate(args: Partial<DataGridProps>) {
  return (
    <PageScrollLayout>
      <WithFooterTemplate {...args} />
    </PageScrollLayout>
  );
}

function PageScrollInCardTemplate(args: Partial<DataGridProps>) {
  return (
    <PageScrollLayout>
      <Card padding="2">
        <div
          style={{
            position: "sticky",
            top: PAGE_TOP_BAR_HEIGHT,
            height: PAGE_TOOLBAR_HEIGHT,
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            background: tokens["color.gray.000"],
          }}
        >
          <Text variant="subtitle1">Orders</Text>
        </div>
        <WithFooterTemplate {...args} />
      </Card>
    </PageScrollLayout>
  );
}

/** Sits in the row actions column's header, for choosing which columns show */
function CustomizeColumnsButton() {
  return (
    <IconButton
      icon={AddIcon}
      accessibilityLabel="Customize columns"
      variant="ghost"
      color="inverse"
      size="xs"
      onPress={action("Customize columns pressed!")}
    />
  );
}

/**
 * Stands in for an app's page: a scrolling region under a sticky top bar, with
 * content above and below the data grid so it scrolls in and out of view.
 */
function PageScrollLayout({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        height: 640,
        overflow: "auto",
        background: tokens["color.gray.050"],
        outline: `1px solid ${tokens["color.gray.200"]}`,
      }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 2,
          height: PAGE_TOP_BAR_HEIGHT,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          background: tokens["color.blue.800"],
          color: tokens["color.gray.000"],
        }}
      >
        Top bar
      </div>
      <div
        style={{
          padding: 24,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <PlaceholderBox width="100%" height={160}>
          Content above
        </PlaceholderBox>
        {children}
        <PlaceholderBox width="100%" height={320}>
          Content below
        </PlaceholderBox>
      </div>
    </div>
  );
}

function WithSortTemplate(args: Partial<DataGridProps>) {
  // https://react-spectrum.adobe.com/react-stately/useAsyncList.html
  const list = useAsyncList({
    async load() {
      return await Promise.resolve({ items: rows });
    },
    async sort({ items, sortDescriptor }) {
      return { items: items.sort(createNaiveSortingFunction(sortDescriptor)) };
    },
  });
  return (
    <DataGrid
      columns={columns}
      rows={list.items}
      renderColumnCell={(column) => String(column.name)}
      renderRowCell={(item) => String(item)}
      sortDescriptor={list.sortDescriptor}
      onSortChange={list.sort}
      columnKeysAllowingSort={columns.map((c) => c.key)}
      {...args}
    />
  );
}

function WithFooterTemplate(args: Partial<DataGridProps>) {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  return (
    <DataGrid
      columns={columns}
      rows={rows}
      renderColumnCell={(column) => String(column.name)}
      renderRowCell={(item) => String(item)}
      renderFooter={() => (
        <DataGrid.Footer
          center={
            <DataGrid.Pagination page={page} count={10} onChange={setPage} />
          }
          end={
            <DataGrid.RowsPerPage
              rowsPerPage={rowsPerPage}
              options={[25, 50, 100]}
              onChange={setRowsPerPage}
            />
          }
        />
      )}
      {...args}
    />
  );
}

function AutoHeightTemplate(args: Partial<DataGridProps>) {
  return (
    <FluidHeightLayout>
      <WithFooterTemplate {...args} />
    </FluidHeightLayout>
  );
}

function AutoHeightFillTemplate(args: Partial<DataGridProps>) {
  return (
    <StretchedHeightLayout>
      <WithFooterTemplate {...args} />
    </StretchedHeightLayout>
  );
}

/**
 * Draws the container so a story can show what the auto height is measuring
 * itself against. The dashed outline is the space the container offers, and the
 * tint stays visible wherever the data grid doesn't take all of it.
 *
 * @remarks
 * The highlight is an `outline` and a background rather than a border or
 * padding, so drawing it doesn't change the height being demonstrated. The
 * caption sits outside the box for the same reason.
 */
function LoadingExpandedRowContent({ rowKey }: { rowKey: Key }) {
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timeout);
  }, []);
  return isLoading ? (
    <Box paddingY="4">
      <HorizontalStack align="center">
        <Spinner isIndeterminate>Loading row {rowKey}..</Spinner>
      </HorizontalStack>
    </Box>
  ) : (
    <PlaceholderBox width="100%" height="240px">
      Loaded row {rowKey} content
    </PlaceholderBox>
  );
}

function HighlightedContainer({
  caption,
  children,
  style,
}: {
  caption: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Text variant="body2" color="gray.resting">
        {caption}
      </Text>
      <div
        style={{
          height: 320,
          outline: `2px dashed ${tokens["color.blue.400"]}`,
          background: tokens["color.blue.025"],
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Stands in for a page shell: one ancestor establishes a height and the levels
 * beneath it pass that height down through flex without restating it. This is
 * the layout `maxRows="auto"` is meant for, and the data grid shrinks to its
 * rows here when they don't fill the space.
 */
function FluidHeightLayout({ children }: { children: ReactNode }) {
  return (
    <HighlightedContainer
      caption="Outlined box is the container's 320px of space. The data grid scrolls within it, and any tint left showing is space it chose not to take."
      style={{ display: "flex", flexDirection: "column" }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: "1 1 auto",
          // Flex items floor at their content height without this, which would
          // let the data grid run past the bottom of the layout
          minHeight: 0,
        }}
      >
        {children}
      </div>
    </HighlightedContainer>
  );
}

/**
 * A container that stretches the data grid rather than letting it shrink, which
 * turns the auto height into a fill: the rows take the extra room and the footer
 * stays at the bottom of the layout however few rows there are.
 */
function StretchedHeightLayout({ children }: { children: ReactNode }) {
  return (
    <HighlightedContainer
      caption="Same 320px container, but it stretches its child, so the data grid takes all of the space and no tint shows through."
      style={{ display: "grid", gridTemplateRows: "1fr" }}
    >
      {children}
    </HighlightedContainer>
  );
}

// Exploration: lighter alternatives to the navy header, side by side. Each
// option overrides the grid's header tokens on its root element.
const headerColorOptions: {
  key: string;
  label: string;
  headerVariant?: DataGridProps["headerVariant"];
  tokens?: Record<string, string>;
}[] = [
  { key: "current", label: "Current default: primary.700" },
  {
    key: "secondary",
    label: "Existing secondary variant: neutral.050",
    headerVariant: "secondary",
  },
  {
    key: "primary-050",
    label: "primary.050 + neutral.200 line (recommended)",
    tokens: {
      "header-bg": "var(--ezui-color-primary-050)",
      "header-text": "var(--ezui-color-primary-800)",
      "header-border-color": "var(--ezui-color-neutral-200)",
      "header-shadow-opacity": "var(--ezui-c-data-grid-sticky-shadow-opacity)",
    },
  },
  {
    key: "neutral-100",
    label: "neutral.100",
    tokens: {
      "header-bg": "var(--ezui-color-neutral-100)",
      "header-text": "var(--ezui-color-primary-800)",
      "header-shadow-opacity": "var(--ezui-c-data-grid-sticky-shadow-opacity)",
    },
  },
  {
    key: "primary-100",
    label: "primary.100 (for reference)",
    tokens: {
      "header-bg": "var(--ezui-color-primary-100)",
      "header-text": "var(--ezui-color-primary-800)",
      "header-shadow-opacity": "var(--ezui-c-data-grid-sticky-shadow-opacity)",
    },
  },
];

const headerColorOptionStyles = headerColorOptions
  .filter((option) => option.tokens)
  .map(
    (option) =>
      `[data-header-option="${option.key}"] > div { ${Object.entries(
        option.tokens!,
      )
        .map(([prop, value]) => `--ezui-c-data-grid-${prop}: ${value};`)
        .join(" ")} }`,
  )
  .join("\n");

export const HeaderColorOptions: Story = {
  render: () => (
    <>
      <style>{headerColorOptionStyles}</style>
      <div style={{ display: "grid", gap: 32 }}>
        {headerColorOptions.map((option) => (
          <div key={option.key} style={{ display: "grid", gap: 8 }}>
            <Text variant="subtitle2">{option.label}</Text>
            <div data-header-option={option.key}>
              <WithSortTemplate
                aria-label={option.label}
                selectionMode="multiple"
                maxRows={3}
                headerVariant={option.headerVariant}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  ),
};
