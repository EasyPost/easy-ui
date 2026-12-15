import AddIcon from "@easypost/easy-ui-icons/Add";
import BookmarkAddIcon from "@easypost/easy-ui-icons/BookmarkAdd";
import DownloadIcon from "@easypost/easy-ui-icons/Download";
import FilterAltIcon from "@easypost/easy-ui-icons/FilterAlt";
import FilterAltOffIcon from "@easypost/easy-ui-icons/FilterAltOff";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import SettingsIcon from "@easypost/easy-ui-icons/Settings";
import UploadIcon from "@easypost/easy-ui-icons/Upload";
import { getLocalTimeZone, today } from "@internationalized/date";
import { Meta, StoryObj } from "@storybook/react-vite";
import React, { ReactElement, useCallback, useState } from "react";
import { action } from "storybook/actions";
import { Badge, BadgeVariant } from "../Badge";
import { Button } from "../Button";
import { Card } from "../Card";
import { DataGrid } from "../DataGrid";
import { DateRangePicker } from "../DateRangePicker";
import { HorizontalStack } from "../HorizontalStack";
import { Menu } from "../Menu";
import { Item, MultiSelect, useFilter, useListData } from "../MultiSelect";
import { Select } from "../Select";
import { Text } from "../Text";
import { TextField } from "../TextField";
import { Tooltip } from "../Tooltip";
import { useMediaQuery } from "../utilities/useMediaQuery";
import { VerticalStack } from "../VerticalStack";
import { Toolbar } from "./Toolbar";

// The `md` breakpoint, 40em. Media queries can't read CSS variables.
const PHONE_MAX = "40em";

type Story = StoryObj<typeof Toolbar>;

const meta: Meta<typeof Toolbar> = {
  title: "Components/Toolbar",
  component: Toolbar,
  // Storybook's docgen only documents the components a story file names, so
  // each subcomponent's props table on the docs page needs it listed here.
  subcomponents: {
    "Toolbar.Group": Toolbar.Group,
    "Toolbar.Row": Toolbar.Row,
    "Toolbar.Slot": Toolbar.Slot,
    "Toolbar.Item": Toolbar.Item,
    "Toolbar.Button": Toolbar.Button,
    "Toolbar.Menu": Toolbar.Menu,
  },
  args: {
    "aria-label": "Example toolbar",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
  parameters: {
    controls: { include: ["size", "isBlock"] },
  },
};

export default meta;

const now = today(getLocalTimeZone());
const lastMonth = { start: now.subtract({ months: 1 }), end: now };

/**
 * Quiet buttons for a group of related actions.
 */
export const Default: Story = {
  render: (args) => (
    <Toolbar {...args}>
      <Toolbar.Button iconAtStart={UploadIcon} onPress={action("upload")}>
        Upload
      </Toolbar.Button>
      <Toolbar.Button iconAtStart={DownloadIcon} onPress={action("download")}>
        Download
      </Toolbar.Button>
      <IconButtonWithTooltip label="Settings">
        <Toolbar.Button
          icon={SettingsIcon}
          aria-label="Settings"
          onPress={action("settings")}
        />
      </IconButtonWithTooltip>
    </Toolbar>
  ),
};

/**
 * Icon-only buttons are square. Give each an `aria-label`, and a `Tooltip` so
 * sighted users can read it too.
 */
export const IconButtons: Story = {
  render: (args) => (
    <Toolbar {...args}>
      <IconButtonWithTooltip label="Add filter">
        <Toolbar.Button icon={AddIcon} aria-label="Add filter" />
      </IconButtonWithTooltip>
      <IconButtonWithTooltip label="Save view">
        <Toolbar.Button icon={BookmarkAddIcon} aria-label="Save view" />
      </IconButtonWithTooltip>
      <IconButtonWithTooltip label="Export">
        <Toolbar.Button icon={DownloadIcon} aria-label="Export" />
      </IconButtonWithTooltip>
    </Toolbar>
  ),
};

/**
 * A search field with its submit button. `Toolbar.Item` with `isExpanded`
 * lets the field take the toolbar's remaining width.
 */
export const SearchWithButton: Story = {
  args: { isBlock: true },
  render: (args) => (
    <Toolbar {...args} aria-label="Search">
      <Toolbar.Item isExpanded>
        <TextField
          aria-label="Search"
          iconAtStart={SearchIcon}
          placeholder="ID, reference or tracking code"
          size={args.size}
        />
      </Toolbar.Item>
      <Toolbar.Button color="primary" onPress={action("search")}>
        Search
      </Toolbar.Button>
    </Toolbar>
  ),
};

/**
 * Easy UI fields drop their own border and corners in a toolbar, so a
 * `Select`, `DateRangePicker`, and `TextField` compose without extra props.
 * Use `Toolbar.Item`'s `width` for fields that should hold a fixed width.
 */
export const WithFields: Story = {
  args: { isBlock: true },
  render: (args) => (
    <Toolbar {...args} aria-label="Filters">
      <Toolbar.Item width="200px">
        <EnvironmentSelect size={args.size} />
      </Toolbar.Item>
      <DateRangePicker
        aria-label="Date range"
        defaultValue={lastMonth}
        size={args.size}
      />
      <Toolbar.Item isExpanded>
        <TextField
          aria-label="Search"
          iconAtStart={SearchIcon}
          placeholder="Search"
          size={args.size}
        />
      </Toolbar.Item>
      <Toolbar.Button color="primary" onPress={action("search")}>
        Search
      </Toolbar.Button>
    </Toolbar>
  ),
};

/**
 * `Toolbar.Menu` puts the actions that don't earn their own button behind a
 * "More actions" menu at the toolbar's end. Fill it with `Menu.Item`s and
 * `Menu.Section`s; `label` and `icon` change the button.
 */
export const WithOverflowMenu: Story = {
  render: (args) => (
    <Toolbar {...args} aria-label="Shipment actions">
      <Toolbar.Button iconAtStart={UploadIcon} onPress={action("upload")}>
        Upload
      </Toolbar.Button>
      <IconButtonWithTooltip label="Download">
        <Toolbar.Button
          icon={DownloadIcon}
          aria-label="Download"
          onPress={action("download")}
        />
      </IconButtonWithTooltip>
      <Toolbar.Menu onAction={action("more actions")} disabledKeys={["void"]}>
        <Menu.Section aria-label="Labels">
          <Menu.Item key="print">Print labels</Menu.Item>
          <Menu.Item key="scan-form">Create scan form</Menu.Item>
        </Menu.Section>
        <Menu.Section aria-label="Shipment">
          <Menu.Item key="duplicate">Duplicate</Menu.Item>
          <Menu.Item key="void">Void label</Menu.Item>
        </Menu.Section>
      </Toolbar.Menu>
    </Toolbar>
  ),
};

/**
 * `size="sm"` makes the buttons 32px tall. Give the fields `size="sm"` too.
 */
export const Small: Story = {
  args: { size: "sm" },
  render: (args) => (
    <Toolbar {...args} aria-label="Filters">
      <Toolbar.Item width="180px">
        <EnvironmentSelect size="sm" />
      </Toolbar.Item>
      <DateRangePicker
        aria-label="Date range"
        defaultValue={lastMonth}
        size="sm"
      />
      <IconButtonWithTooltip label="Add filter">
        <Toolbar.Button icon={AddIcon} aria-label="Add filter" />
      </IconButtonWithTooltip>
    </Toolbar>
  ),
  parameters: { controls: { include: [] } },
};

/**
 * Fields keep their error border in a toolbar. There's no room for the
 * message, so surface it elsewhere, such as an `InlineAlert` beneath.
 */
export const WithError: Story = {
  render: (args) => (
    <Toolbar {...args} aria-label="Search">
      <Toolbar.Item width="320px">
        <TextField
          aria-label="Tracking code"
          iconAtStart={SearchIcon}
          defaultValue="not-a-tracking-code"
          validationState="invalid"
        />
      </Toolbar.Item>
      <Toolbar.Button color="primary">Search</Toolbar.Button>
    </Toolbar>
  ),
  parameters: { controls: { include: [] } },
};

/**
 * Shipments page. The filters, search, and CSV export that sat in two rows
 * above the data grid share one row, split by `Toolbar.Group` into scope
 * filters, search, and actions. The search group takes the remaining width,
 * and its `orientation` keeps the field and its button side by side on a
 * phone, where the filters stack.
 */
export const ShipmentsPage: Story = {
  render: () => <ShipmentsPageExample />,
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * The Shipments page. Below the `md` breakpoint, Request CSV moves into the
 * overflow menu, and the menu joins the search card, so the actions don't
 * sit alone on a line of their own.
 */
function ShipmentsPageExample() {
  const isPhone = useMediaQuery(`(width < ${PHONE_MAX})`);
  return (
    <Card padding="3">
      <VerticalStack gap="2">
        <Toolbar isBlock aria-label="Shipments">
          <Toolbar.Group aria-label="Filters">
            <ShipmentFilters />
          </Toolbar.Group>
          <Toolbar.Group
            aria-label="Search"
            isExpanded
            orientation="horizontal"
          >
            <ShipmentSearch isCompact={isPhone} />
            {isPhone && <ShipmentActions isCompact />}
          </Toolbar.Group>
          {!isPhone && (
            <Toolbar.Group aria-label="Actions">
              <ShipmentActions />
            </Toolbar.Group>
          )}
        </Toolbar>
        <ShipmentsGrid />
      </VerticalStack>
    </Card>
  );
}

/**
 * Filters with a way to clear them. "Clear filters" sits at the end of the
 * filters it clears, and is disabled while there's nothing to clear, the way
 * Ant Design and Atlassian keep a reset button in place. It never appears or
 * goes away, so the layout doesn't shift, and pressing it leaves focus on it.
 * It's disabled with `aria-disabled` rather than `isDisabled`, which would
 * drop focus to the page.
 */
export const WithClearFilters: Story = {
  render: () => <ClearFiltersExample />,
  parameters: { layout: "padded", controls: { include: [] } },
};

const noStatuses: string[] = [];
const noTags: string[] = [];

function ClearFiltersExample() {
  const [statuses, setStatuses] = useState<string[]>(["on-hold", "fulfilled"]);
  const [tagKeys, setTagKeys] = useState<string[]>(["priority"]);
  const filterCount = statuses.length + tagKeys.length;
  const canClear = filterCount > 0;
  const clear = () => {
    if (!canClear) {
      return;
    }
    setStatuses(noStatuses);
    setTagKeys(noTags);
  };
  return (
    <Card padding="3">
      <VerticalStack gap="2">
        <Toolbar isBlock size="sm" aria-label="Orders">
          <Toolbar.Group aria-label="Filters" isExpandedWhenAlone>
            <Toolbar.Item width="220px" isExpanded>
              <MultiSelectFilter
                placeholder="Order Status"
                iconAtStart={SearchIcon}
                items={orderStatuses}
                selectedKeys={statuses}
                onSelectedKeysChange={setStatuses}
              />
            </Toolbar.Item>
            <Toolbar.Item width="220px" isExpanded>
              <MultiSelectFilter
                placeholder="Tags"
                iconAtStart={FilterAltIcon}
                items={tags}
                selectedKeys={tagKeys}
                onSelectedKeysChange={setTagKeys}
              />
            </Toolbar.Item>
            <Toolbar.Button
              iconAtStart={FilterAltOffIcon}
              onPress={clear}
              aria-disabled={!canClear || undefined}
            >
              Clear filters
            </Toolbar.Button>
          </Toolbar.Group>
          <Toolbar.Slot align="end">
            <Text variant="body2">
              Showing: {filterCount > 0 ? "25 / 64" : "25 / 210"}
            </Text>
          </Toolbar.Slot>
        </Toolbar>
        <OrdersGrid />
      </VerticalStack>
    </Card>
  );
}

/**
 * For comparison: the same controls as one card, without groups.
 */
export const ShipmentsPageOneCard: Story = {
  render: () => (
    <Card padding="3">
      <VerticalStack gap="2">
        <Toolbar isBlock aria-label="Shipments">
          <ShipmentFilters />
          <ShipmentSearch />
          <ShipmentActions />
        </Toolbar>
        <ShipmentsGrid />
      </VerticalStack>
    </Card>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * Controlling the fold. One card, whose `orientation` stacks it below the
 * `lg` breakpoint and lays it out as a row from there up. A `Toolbar.Row`
 * keeps the search field, its button, and the icon buttons together on one
 * row when the card stacks, so the icon buttons don't sit alone on a
 * full-width row. Resize the canvas to see it fold.
 */
export const ControllingTheFold: Story = {
  render: () => (
    <Card padding="3">
      <VerticalStack gap="2">
        <Toolbar isBlock aria-label="Shipments">
          <Toolbar.Group
            aria-label="Shipments"
            isExpanded
            orientation={{ xs: "vertical", lg: "horizontal" }}
          >
            <ShipmentFilters />
            <Toolbar.Row aria-label="Search and actions" isExpanded>
              <ShipmentSearch />
              <ShipmentActions />
            </Toolbar.Row>
          </Toolbar.Group>
        </Toolbar>
        <ShipmentsGrid />
      </VerticalStack>
    </Card>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * `orientation` on the toolbar itself, without groups. The one card stacks
 * on a phone and becomes a row from the `md` breakpoint up, the same as the
 * automatic layout, but stated outright. A `Toolbar.Row` still keeps the
 * search field with its button.
 */
export const FoldWithoutGroups: Story = {
  render: () => (
    <Toolbar
      isBlock
      aria-label="Shipments"
      orientation={{ xs: "vertical", md: "horizontal" }}
    >
      <ShipmentFilters />
      <Toolbar.Row aria-label="Search" isExpanded>
        <ShipmentSearch />
      </Toolbar.Row>
    </Toolbar>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * `orientation="horizontal"` keeps a card a row at every width. Fields that
 * would stack on a phone stay side by side and the card scrolls sideways
 * instead, with its edges faded. Suits a card that has to stay short, such
 * as one pinned in a header.
 */
export const FoldNeverStack: Story = {
  render: () => (
    <Toolbar aria-label="Filters" orientation="horizontal">
      <ShipmentFilters />
      <IconButtonWithTooltip label="Add filter">
        <Toolbar.Button icon={AddIcon} aria-label="Add filter" />
      </IconButtonWithTooltip>
    </Toolbar>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * `orientation="vertical"` stacks a card at every width, such as a filter
 * panel in a narrow sidebar. A `Toolbar.Row` keeps the multi-selects, and the
 * icon buttons, together on rows of their own.
 */
export const FoldAlwaysStack: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <Toolbar
        isBlock
        size="sm"
        aria-label="Order filters"
        orientation="vertical"
      >
        <DateRangePicker
          aria-label="Date range"
          defaultValue={lastMonth}
          size="sm"
        />
        <MultiSelectFilter
          placeholder="Order Status"
          iconAtStart={SearchIcon}
          items={orderStatuses}
        />
        <Toolbar.Row aria-label="Tags and view">
          <Toolbar.Item isExpanded>
            <MultiSelectFilter
              placeholder="Tags"
              iconAtStart={FilterAltIcon}
              items={tags}
            />
          </Toolbar.Item>
          <IconButtonWithTooltip label="Add filter">
            <Toolbar.Button icon={AddIcon} aria-label="Add filter" />
          </IconButtonWithTooltip>
          <IconButtonWithTooltip label="Save view">
            <Toolbar.Button icon={BookmarkAddIcon} aria-label="Save view" />
          </IconButtonWithTooltip>
        </Toolbar.Row>
      </Toolbar>
    </div>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * Each group folds on its own schedule. The filters stack only on the
 * smallest screens, `{ xs: "vertical", sm: "horizontal" }`; the search never
 * stacks; the actions, buttons alone, are always a row. Resize the canvas to
 * see the filters fold first.
 */
export const FoldPerGroup: Story = {
  render: () => (
    <Toolbar isBlock aria-label="Shipments">
      <Toolbar.Group
        aria-label="Filters"
        orientation={{ xs: "vertical", sm: "horizontal" }}
      >
        <ShipmentFilters />
      </Toolbar.Group>
      <Toolbar.Group aria-label="Search" isExpanded orientation="horizontal">
        <ShipmentSearch />
      </Toolbar.Group>
      <Toolbar.Group aria-label="Actions">
        <ShipmentActions />
      </Toolbar.Group>
    </Toolbar>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * A wide card that holds out longer. The whole Shipments set stays one row
 * down to the `xl` breakpoint, stacks below it, and `Toolbar.Row`s keep the
 * filters on one row of the stack and the search and actions on another, so
 * the card folds into two rows rather than six. Below `md`, too narrow for
 * the select beside the date range, the filters row stacks too.
 */
export const FoldIntoRows: Story = {
  render: () => (
    <Toolbar isBlock aria-label="Shipments">
      <Toolbar.Group
        aria-label="Shipments"
        isExpanded
        orientation={{ xs: "vertical", xl: "horizontal" }}
      >
        <Toolbar.Row
          aria-label="Filters"
          orientation={{ xs: "vertical", md: "horizontal" }}
        >
          <Toolbar.Item isExpanded>
            <EnvironmentSelect />
          </Toolbar.Item>
          <DateRangePicker aria-label="Date range" defaultValue={lastMonth} />
        </Toolbar.Row>
        <Toolbar.Row aria-label="Search and actions" isExpanded>
          <ShipmentSearch />
          <ShipmentActions />
        </Toolbar.Row>
      </Toolbar.Group>
    </Toolbar>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * Responsive widths. `width` takes any CSS length, or one per breakpoint. The
 * filters group takes a full line, `{ xs: "100%", lg: "auto" }`, and splits
 * it 50/50 between the environment and the date range. From `lg` up, it's
 * back to its natural width beside the search, and the environment select to
 * a fixed `200px`. Below `sm`, the filters stack.
 */
export const FoldWithWidths: Story = {
  render: () => (
    <Toolbar isBlock aria-label="Shipments">
      <Toolbar.Group
        aria-label="Filters"
        width={{ xs: "100%", lg: "auto" }}
        orientation={{ xs: "vertical", sm: "horizontal" }}
      >
        <Toolbar.Item width={{ xs: "50%", lg: "200px" }}>
          <EnvironmentSelect />
        </Toolbar.Item>
        <Toolbar.Item width={{ xs: "50%", lg: "auto" }}>
          <DateRangePicker aria-label="Date range" defaultValue={lastMonth} />
        </Toolbar.Item>
      </Toolbar.Group>
      <Toolbar.Group aria-label="Search" isExpanded orientation="horizontal">
        <ShipmentSearch />
      </Toolbar.Group>
      <Toolbar.Group aria-label="Actions">
        <ShipmentActions />
      </Toolbar.Group>
    </Toolbar>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * Order Fulfillment page. The date range and the status and tag filters form
 * one group, the add-filter and save-view actions another. The result count
 * is a `Toolbar.Slot`, in a group of groups with the actions, so the two
 * wrap together as one unit: the actions at the start of the line and the
 * count at its end. The filters are `isExpandedWhenAlone`: on a line of
 * their own, they fill it, and their multi-selects, `isExpanded` from
 * `220px`, share the extra width.
 */
export const OrderFulfillmentPage: Story = {
  render: () => (
    <Card padding="3">
      <VerticalStack gap="2">
        <OrdersToolbar />
        <OrdersGrid />
      </VerticalStack>
    </Card>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

/**
 * On a gray page. With groups, the toolbar draws nothing itself: each group is
 * a white card, and the page shows through the gaps between them. Without
 * groups, the toolbar is one white card.
 */
export const OnGrayBackground: Story = {
  render: () => (
    <div
      style={{
        background: "var(--ezui-color-neutral-100)",
        padding: "var(--ezui-space-3)",
        display: "grid",
        gap: "var(--ezui-space-3)",
      }}
    >
      <OrdersToolbar />
      <Toolbar isBlock aria-label="Shipments">
        <Toolbar.Group aria-label="Filters">
          <ShipmentFilters />
        </Toolbar.Group>
        <Toolbar.Group aria-label="Search" isExpanded orientation="horizontal">
          <ShipmentSearch />
        </Toolbar.Group>
        <Toolbar.Group aria-label="Actions">
          <ShipmentActions />
        </Toolbar.Group>
      </Toolbar>
      <Toolbar isBlock aria-label="Shipments, one card">
        <ShipmentFilters />
        <ShipmentSearch />
        <ShipmentActions />
      </Toolbar>
    </div>
  ),
  parameters: { layout: "fullscreen", controls: { include: [] } },
};

/**
 * For comparison: the controls as they sit on the pages today, before the
 * toolbar.
 */
export const BeforeToolbar: Story = {
  render: () => (
    <Card padding="3">
      <VerticalStack gap="2">
        <HorizontalStack align="space-between" gap="2">
          <HorizontalStack gap="2">
            <div style={{ width: 200 }}>
              <EnvironmentSelect />
            </div>
            <DateRangePicker aria-label="Date range" defaultValue={lastMonth} />
          </HorizontalStack>
          <Button variant="outlined">Request CSV</Button>
        </HorizontalStack>
        <HorizontalStack gap="2" wrap={false}>
          <div style={{ flex: 1 }}>
            <TextField
              aria-label="Search shipments"
              iconAtStart={SearchIcon}
              placeholder="ID, reference or tracking code"
            />
          </div>
          <Button variant="outlined" color="support">
            Search
          </Button>
        </HorizontalStack>
        <ShipmentsGrid />
      </VerticalStack>
    </Card>
  ),
  parameters: { layout: "padded", controls: { include: [] } },
};

function OrdersToolbar() {
  return (
    <Toolbar isBlock size="sm" aria-label="Orders">
      <Toolbar.Group aria-label="Filters" isExpandedWhenAlone>
        <DateRangePicker
          aria-label="Date range"
          defaultValue={lastMonth}
          size="sm"
        />
        <Toolbar.Item width="220px" isExpanded>
          <MultiSelectFilter
            placeholder="Order Status"
            iconAtStart={SearchIcon}
            items={orderStatuses}
            defaultSelected={["on-hold", "fulfilled", "cancelled"]}
          />
        </Toolbar.Item>
        <Toolbar.Item width="220px" isExpanded>
          <MultiSelectFilter
            placeholder="Tags"
            iconAtStart={FilterAltIcon}
            items={tags}
          />
        </Toolbar.Item>
      </Toolbar.Group>
      <Toolbar.Group aria-label="View" isExpanded>
        <Toolbar.Group aria-label="View actions">
          <IconButtonWithTooltip label="Add filter">
            <Toolbar.Button
              icon={AddIcon}
              aria-label="Add filter"
              onPress={action("add filter")}
            />
          </IconButtonWithTooltip>
          <IconButtonWithTooltip label="Save view">
            <Toolbar.Button
              icon={BookmarkAddIcon}
              aria-label="Save view"
              onPress={action("save view")}
            />
          </IconButtonWithTooltip>
        </Toolbar.Group>
        <Toolbar.Slot align="end">
          <Text variant="body2">Showing: 25 / 210</Text>
        </Toolbar.Slot>
      </Toolbar.Group>
    </Toolbar>
  );
}

function ShipmentFilters() {
  return (
    <>
      <Toolbar.Item width="200px">
        <EnvironmentSelect />
      </Toolbar.Item>
      <DateRangePicker aria-label="Date range" defaultValue={lastMonth} />
    </>
  );
}

/**
 * The search field and its button. `isCompact` lets the field shrink past
 * the usual minimum of an expanded item, so the field, its button, and an
 * overflow menu fit one row on a phone.
 */
function ShipmentSearch({ isCompact = false }: { isCompact?: boolean }) {
  return (
    <>
      <Toolbar.Item
        isExpanded={!isCompact}
        width={isCompact ? "100%" : undefined}
      >
        <TextField
          aria-label="Search shipments"
          iconAtStart={SearchIcon}
          placeholder="ID, reference or tracking code"
        />
      </Toolbar.Item>
      <Toolbar.Button color="primary" onPress={action("search")}>
        Search
      </Toolbar.Button>
    </>
  );
}

/**
 * The page's actions: Request CSV and an overflow menu, or, `isCompact`,
 * the menu alone, with Request CSV as its first item.
 */
function ShipmentActions({ isCompact = false }: { isCompact?: boolean }) {
  if (isCompact) {
    return (
      <Toolbar.Menu onAction={action("more actions")}>
        <Menu.Item key="csv">Request CSV</Menu.Item>
        <Menu.Item key="print">Print labels</Menu.Item>
        <Menu.Item key="scan-form">Create scan form</Menu.Item>
        <Menu.Item key="columns">Customize columns</Menu.Item>
      </Toolbar.Menu>
    );
  }
  return (
    <>
      <IconButtonWithTooltip label="Request CSV">
        <Toolbar.Button
          icon={DownloadIcon}
          aria-label="Request CSV"
          onPress={action("request csv")}
        />
      </IconButtonWithTooltip>
      <Toolbar.Menu onAction={action("more actions")}>
        <Menu.Item key="print">Print labels</Menu.Item>
        <Menu.Item key="scan-form">Create scan form</Menu.Item>
        <Menu.Item key="columns">Customize columns</Menu.Item>
      </Toolbar.Menu>
    </>
  );
}

function IconButtonWithTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactElement;
}) {
  return <Tooltip content={label}>{children}</Tooltip>;
}

function EnvironmentSelect({ size }: { size?: "sm" | "md" }) {
  return (
    <Select
      aria-label="Environment"
      iconAtStart={FilterAltIcon}
      defaultSelectedKey="production"
      size={size}
    >
      <Select.Option key="production">Production</Select.Option>
      <Select.Option key="test">Test</Select.Option>
    </Select>
  );
}

const orderStatuses: Item[] = [
  { key: "needs-fulfillment", label: "Needs Fulfillment" },
  { key: "on-hold", label: "On Hold" },
  { key: "fulfilled", label: "Fulfilled" },
  { key: "cancelled", label: "Cancelled" },
];

const tags: Item[] = [
  { key: "gift", label: "Gift" },
  { key: "priority", label: "Priority" },
  { key: "wholesale", label: "Wholesale" },
  { key: "international", label: "International" },
];

function MultiSelectFilter({
  placeholder,
  iconAtStart,
  items,
  defaultSelected = [],
  selectedKeys,
  onSelectedKeysChange,
}: {
  placeholder: string;
  iconAtStart: React.ComponentProps<typeof MultiSelect>["iconAtStart"];
  items: Item[];
  defaultSelected?: string[];
  /** The selected keys, to control the selection from outside. */
  selectedKeys?: string[];
  onSelectedKeysChange?: (keys: string[]) => void;
}) {
  const [ownKeys, setOwnKeys] = useState(defaultSelected);
  const keys = selectedKeys ?? ownKeys;
  const selectedItems = items.filter((item) => keys.includes(String(item.key)));
  const setSelectedItems = (next: Item[]) => {
    const nextKeys = next.map((item) => String(item.key));
    setOwnKeys(nextKeys);
    onSelectedKeysChange?.(nextKeys);
  };
  const { contains } = useFilter({ sensitivity: "base" });
  const filter = useCallback(
    (item: Item, filterText: string) => contains(item.label, filterText),
    [contains],
  );
  const list = useListData<Item>({ initialItems: items, filter });
  return (
    <MultiSelect
      size="sm"
      iconAtStart={iconAtStart}
      dropdownItems={list.items}
      inputValue={list.filterText}
      onInputChange={list.setFilterText}
      selectedItems={selectedItems}
      onSelectionChange={setSelectedItems}
      disabledKeys={selectedItems.map((item) => item.key)}
      placeholder={placeholder}
      pillOverflow="collapse"
      renderPill={(item) => <MultiSelect.Pill label={item.label} />}
    >
      {(item) => (
        <MultiSelect.Option textValue={item.label}>
          <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
        </MultiSelect.Option>
      )}
    </MultiSelect>
  );
}

const shipmentStatuses: Record<string, BadgeVariant> = {
  Delivered: "success",
  "Out for Delivery": "primary",
  Failure: "danger",
  "In Transit": "primary",
};

const shipmentColumns = [
  { key: "date", name: "Date" },
  { key: "to", name: "To" },
  { key: "status", name: "Status" },
  { key: "tracking", name: "Tracking Code" },
  { key: "cost", name: "Cost" },
];

const shipmentRows = [
  [
    "2026-12-04",
    "Amara Nguyen",
    "Delivered",
    "9400855023582383111887",
    "$44.26",
  ],
  [
    "2026-12-04",
    "Mateo Walker",
    "Out for Delivery",
    "9400658654795526504755",
    "$21.29",
  ],
  ["2026-12-04", "Omar Murphy", "Failure", "9400833203038754411428", "$4.74"],
  ["2026-12-04", "Ruby Tanaka", "Failure", "1Z1991313385791568", "$30.51"],
  ["2026-12-03", "Arjun Schmidt", "In Transit", "0360154233", "$11.83"],
].map(([date, to, status, tracking, cost], i) => ({
  key: i,
  date,
  to,
  status,
  tracking,
  cost,
}));

function ShipmentsGrid() {
  return (
    <DataGrid
      aria-label="Shipments"
      columns={shipmentColumns}
      rows={shipmentRows}
      renderColumnCell={(column) => column.name}
      renderRowCell={(cell, columnKey) =>
        columnKey === "status" ? (
          <Badge variant={shipmentStatuses[String(cell)]}>{String(cell)}</Badge>
        ) : (
          String(cell)
        )
      }
    />
  );
}

const orderColumns = [
  { key: "status", name: "Order Status" },
  { key: "customer", name: "Customer" },
  { key: "items", name: "Items" },
  { key: "package", name: "Package" },
];

const orderRows = [
  ["Needs Fulfillment", "Omar Schmidt", "Ceramic Mug", "Medium box 12 x 9 x 4"],
  ["On Hold", "Felix Patel", "Linen Apron", "Medium box 12 x 9 x 4"],
  ["Needs Fulfillment", "Grace Patel", "Canvas Tote", "Medium box 12 x 9 x 4"],
  ["On Hold", "Maya Nguyen", "Wool Beanie", "Medium box 12 x 9 x 4"],
].map(([status, customer, items, pkg], i) => ({
  key: i,
  status,
  customer,
  items,
  package: pkg,
}));

function OrdersGrid() {
  return (
    <DataGrid
      aria-label="Orders"
      columns={orderColumns}
      rows={orderRows}
      selectionMode="multiple"
      renderColumnCell={(column) => column.name}
      renderRowCell={(cell, columnKey) =>
        columnKey === "status" ? (
          <Badge variant="warning">{String(cell)}</Badge>
        ) : (
          String(cell)
        )
      }
    />
  );
}
