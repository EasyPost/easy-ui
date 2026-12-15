import ContentCopyIcon from "@easypost/easy-ui-icons/ContentCopy";
import DeleteIcon from "@easypost/easy-ui-icons/Delete";
import DownloadIcon from "@easypost/easy-ui-icons/Download";
import EditIcon from "@easypost/easy-ui-icons/Edit";
import ExpandMoreIcon400 from "@easypost/easy-ui-icons/ExpandMore400";
import LinkIcon from "@easypost/easy-ui-icons/Link";
import MoreHorizBoldIcon from "@easypost/easy-ui-icons/MoreHorizBold";
import { action } from "storybook/actions";
import { Meta, StoryObj } from "@storybook/react-vite";
import type { Selection } from "react-stately";
import React from "react";
import { DropdownButton } from "../DropdownButton";
import { HorizontalStack } from "../HorizontalStack";
import { Icon } from "../Icon";
import { IconButton } from "../IconButton";
import { Text } from "../Text";
import { UnstyledButton } from "../UnstyledButton";
import {
  FakeClientSideRouter,
  OverlayLayoutDecorator,
  overlayPlacements,
} from "../utilities/storybook";
import { Menu, MenuProps } from "./Menu";
import { MenuOverlayProps } from "./MenuOverlay";

type Story = StoryObj<typeof Menu>;

const Template = (args: MenuProps) => {
  const { children, ...restArgs } = args;
  return (
    <Menu {...restArgs}>
      <Menu.Trigger>
        <DropdownButton>Click me</DropdownButton>
      </Menu.Trigger>
      {children}
    </Menu>
  );
};

const meta: Meta<typeof Menu> = {
  title: "Components/Menu",
  component: Menu,
  parameters: {
    controls: {
      exclude: ["children", "onOpenChange"],
    },
  },
};

export default meta;

export const SimpleMenu: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
      >
        <Menu.Item key="copy">Copy</Menu.Item>
        <Menu.Item key="cut">Cut</Menu.Item>
        <Menu.Item key="paste">Paste</Menu.Item>
      </Menu.Overlay>
    ),
  },
};

export const WithSeparator: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
      >
        <Menu.Section aria-label="Edit commands">
          <Menu.Item key="edit">Edit</Menu.Item>
          <Menu.Item key="duplicate">Duplicate</Menu.Item>
        </Menu.Section>
        <Menu.Section aria-label="Copy commands">
          <Menu.Item key="copy">Copy</Menu.Item>
          <Menu.Item key="paste">Paste</Menu.Item>
        </Menu.Section>
      </Menu.Overlay>
    ),
  },
};

export const WithSingleItemLastSection: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
      >
        <Menu.Section aria-label="Edit commands">
          <Menu.Item key="edit">Edit</Menu.Item>
          <Menu.Item key="duplicate">Duplicate</Menu.Item>
        </Menu.Section>
        <Menu.Section aria-label="Danger zone">
          <Menu.Item key="delete">Delete</Menu.Item>
        </Menu.Section>
      </Menu.Overlay>
    ),
  },
};

export const WithTitle: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
      >
        <Menu.Section aria-label="Edit commands" title="Title option">
          <Menu.Item key="edit">Edit</Menu.Item>
          <Menu.Item key="duplicate">Duplicate</Menu.Item>
        </Menu.Section>
        <Menu.Section aria-label="Copy commands" title="Title option">
          <Menu.Item key="copy">Copy</Menu.Item>
          <Menu.Item key="paste">Paste</Menu.Item>
        </Menu.Section>
      </Menu.Overlay>
    ),
  },
};

export const ScrollsOnMaxItems: StoryObj<MenuOverlayProps<unknown>> = {
  render: ({ maxItemsUntilScroll, ...menuProps }) => (
    <Menu {...menuProps}>
      <Menu.Trigger>
        <DropdownButton>Click me</DropdownButton>
      </Menu.Trigger>
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
        maxItemsUntilScroll={maxItemsUntilScroll}
      >
        <Menu.Item key="edit">Edit</Menu.Item>
        <Menu.Item key="duplicate">Duplicate</Menu.Item>
        <Menu.Item key="archive">Archive</Menu.Item>
        <Menu.Item key="delete">Delete</Menu.Item>
        <Menu.Item key="copy">Copy</Menu.Item>
        <Menu.Item key="cut">Cut</Menu.Item>
        <Menu.Item key="paste">Paste</Menu.Item>
      </Menu.Overlay>
    </Menu>
  ),
  args: {
    maxItemsUntilScroll: 5,
  },
  argTypes: {
    maxItemsUntilScroll: {
      control: { type: "number" },
    },
  },
};

export const WithLongItems: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
      >
        <Menu.Item key="download-carriers">Download carriers report</Menu.Item>
        <Menu.Item key="download-shipping">Download shipping report</Menu.Item>
      </Menu.Overlay>
    ),
  },
};

export const MatchContentWidth: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
        width="fit-content"
      >
        <Menu.Item key="copy">Copy</Menu.Item>
        <Menu.Item key="cut">Cut</Menu.Item>
        <Menu.Item key="paste">Paste</Menu.Item>
      </Menu.Overlay>
    ),
  },
};

export const DefinedWidth: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
        width={300}
      >
        <Menu.Item key="copy">Copy</Menu.Item>
        <Menu.Item key="cut">Cut</Menu.Item>
        <Menu.Item key="paste">Paste</Menu.Item>
      </Menu.Overlay>
    ),
  },
};

export const DefinedResponsiveWidth: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
        width={{ xs: 150, lg: 250 }}
      >
        <Menu.Item key="copy">Copy</Menu.Item>
        <Menu.Item key="cut">Cut</Menu.Item>
        <Menu.Item key="paste">Paste</Menu.Item>
      </Menu.Overlay>
    ),
  },
};

// Simulating a custom link from next/link, etc
type LinkProps = React.ComponentProps<"a"> & {
  replace?: boolean;
};
const Link = React.forwardRef<null, LinkProps>(({ replace, ...props }, ref) => (
  <a ref={ref} data-replace={replace} {...props} />
));
Link.displayName = "Link";
export const WithIcons: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay onAction={action("onAction")}>
        <Menu.Section aria-label="Edit commands">
          <Menu.Item key="edit" iconAtStart={EditIcon}>
            Edit
          </Menu.Item>
          <Menu.Item key="duplicate" iconAtStart={ContentCopyIcon}>
            Duplicate
          </Menu.Item>
          <Menu.Item key="download" iconAtStart={DownloadIcon}>
            Download
          </Menu.Item>
          <Menu.Item key="copy-link" iconAtStart={LinkIcon}>
            Copy link
          </Menu.Item>
          <Menu.Item key="rename">Rename</Menu.Item>
        </Menu.Section>
        <Menu.Section aria-label="Danger zone">
          <Menu.Item key="delete" iconAtStart={DeleteIcon} variant="danger">
            Delete
          </Menu.Item>
        </Menu.Section>
      </Menu.Overlay>
    ),
  },
};

// A menu is never narrower than 160px, so a short trigger still opens a menu
// with room around its items.
export const ShortTrigger: Story = {
  render: () => (
    <Menu>
      <Menu.Trigger>
        <IconButton
          icon={MoreHorizBoldIcon}
          accessibilityLabel="More actions"
        />
      </Menu.Trigger>
      <Menu.Overlay onAction={action("onAction")} placement="bottom start">
        <Menu.Item key="duplicate" iconAtStart={ContentCopyIcon}>
          Duplicate
        </Menu.Item>
        <Menu.Item key="rename" iconAtStart={EditIcon}>
          Rename
        </Menu.Item>
        <Menu.Item key="delete" iconAtStart={DeleteIcon} variant="danger">
          Delete
        </Menu.Item>
      </Menu.Overlay>
    </Menu>
  ),
};

// Each menu reads its rows from the size of the button inside
// `<Menu.Trigger />`: compact rows for sm, default rows for md and lg.
export const Sizes: Story = {
  render: () => (
    <HorizontalStack gap="2" blockAlign="center">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Menu key={size}>
          <Menu.Trigger>
            <DropdownButton size={size}>Size {size}</DropdownButton>
          </Menu.Trigger>
          <Menu.Overlay onAction={action("onAction")}>
            <Menu.Item key="duplicate" iconAtStart={ContentCopyIcon}>
              Duplicate
            </Menu.Item>
            <Menu.Item key="rename" iconAtStart={EditIcon}>
              Rename
            </Menu.Item>
            <Menu.Item key="download" iconAtStart={DownloadIcon}>
              Download
            </Menu.Item>
          </Menu.Overlay>
        </Menu>
      ))}
    </HorizontalStack>
  ),
};

// A trigger without a `size` prop opens default rows, so a small custom
// trigger sets `size` on the menu instead.
export const ExplicitSize: Story = {
  render: () => (
    <Menu size="sm">
      <Menu.Trigger>
        <UnstyledButton>
          <HorizontalStack gap="0.5" blockAlign="center">
            <Text variant="body2">Status</Text>
            <Icon symbol={ExpandMoreIcon400} size="xs" />
          </HorizontalStack>
        </UnstyledButton>
      </Menu.Trigger>
      <Menu.Overlay onAction={action("onAction")}>
        <Menu.Item key="all">All</Menu.Item>
        <Menu.Item key="pending">Pending</Menu.Item>
        <Menu.Item key="delivered">Delivered</Menu.Item>
      </Menu.Overlay>
    </Menu>
  ),
};

export const DestructiveItem: Story = {
  render: () => (
    <Menu>
      <Menu.Trigger>
        <DropdownButton variant="outlined">Actions</DropdownButton>
      </Menu.Trigger>
      <Menu.Overlay onAction={action("onAction")} placement="bottom start">
        <Menu.Section aria-label="Shipment actions">
          <Menu.Item key="duplicate" iconAtStart={ContentCopyIcon}>
            Duplicate
          </Menu.Item>
          <Menu.Item key="rename" iconAtStart={EditIcon}>
            Rename
          </Menu.Item>
          <Menu.Item key="download" iconAtStart={DownloadIcon}>
            Download
          </Menu.Item>
        </Menu.Section>
        <Menu.Section aria-label="Danger zone">
          <Menu.Item key="delete" iconAtStart={DeleteIcon} variant="danger">
            Delete
          </Menu.Item>
        </Menu.Section>
      </Menu.Overlay>
    </Menu>
  ),
};

export const MixedItemTypes: Story = {
  render: Template.bind({}),
  args: {
    children: (
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
        disabledKeys={["no-results"]}
      >
        <Menu.Item key="no-results">Nothing to click here</Menu.Item>
        <Menu.Item key="link" href="https://easypost.com" target="_blank">
          I am a link
        </Menu.Item>
        <Menu.Item<LinkProps>
          key="custom-link"
          href="https://easypost.com"
          hrefComponent={Link}
          target="_blank"
          replace
        >
          I am a custom link
        </Menu.Item>
        <Menu.Item key="normal">I am a standard menu item</Menu.Item>
      </Menu.Overlay>
    ),
  },
};

// Items render as regular anchors with regular hrefs; the router configured on
// `<Provider />` is what keeps clicking them from loading a new page.
export const ClientSideRouting: Story = {
  render: () => (
    <FakeClientSideRouter>
      {/* Keeps the trigger its natural width in the router's stacked layout */}
      <HorizontalStack>
        <Menu>
          <Menu.Trigger>
            <DropdownButton>Click me</DropdownButton>
          </Menu.Trigger>
          <Menu.Overlay onAction={action("onAction")}>
            <Menu.Item key="shipments" href="/shipments">
              Shipments
            </Menu.Item>
            <Menu.Item key="trackers" href="/trackers">
              Trackers
            </Menu.Item>
            <Menu.Item
              key="docs"
              href="https://www.easypost.com/docs/api"
              target="_blank"
            >
              Docs, loads normally
            </Menu.Item>
          </Menu.Overlay>
        </Menu>
      </HorizontalStack>
    </FakeClientSideRouter>
  ),
};

export const CustomPlacement: StoryObj<MenuOverlayProps<unknown>> = {
  render: ({ placement, ...menuProps }) => (
    <Menu {...menuProps}>
      <Menu.Trigger>
        <DropdownButton>Click me</DropdownButton>
      </Menu.Trigger>
      <Menu.Overlay
        onAction={action("onAction")}
        onSelectionChange={selectionChangeAction("onSelectionChange")}
        placement={placement}
        width="fit-content"
      >
        <Menu.Item key="copy">Copy</Menu.Item>
        <Menu.Item key="cut">Cut</Menu.Item>
        <Menu.Item key="paste">Paste</Menu.Item>
      </Menu.Overlay>
    </Menu>
  ),
  args: {
    placement: "bottom left",
  },
  argTypes: {
    placement: {
      options: overlayPlacements,
      control: { type: "select" },
    },
  },
  parameters: {
    overlayLayout: {
      framePaddingY: 150,
    },
  },
  decorators: [OverlayLayoutDecorator],
};

const sortOptions = {
  newest: "Newest first",
  oldest: "Oldest first",
  delivery: "Delivery date",
} as const;

export const SingleSelection: Story = {
  render: () => {
    const [sort, setSort] = React.useState<keyof typeof sortOptions>("newest");
    return (
      <Menu>
        <Menu.Trigger>
          <DropdownButton>Sort: {sortOptions[sort]}</DropdownButton>
        </Menu.Trigger>
        <Menu.Overlay
          selectionMode="single"
          selectedKeys={[sort]}
          onSelectionChange={(keys) => {
            const [key] = keys === "all" ? [] : [...keys];
            if (key) {
              setSort(key as keyof typeof sortOptions);
            }
            selectionChangeAction("onSelectionChange")(keys);
          }}
          onAction={action("onAction")}
        >
          {Object.entries(sortOptions).map(([key, label]) => (
            <Menu.Item key={key}>{label}</Menu.Item>
          ))}
        </Menu.Overlay>
      </Menu>
    );
  },
};

export const MultipleSelection: Story = {
  render: () => {
    const [selectedKeys, setSelectedKeys] = React.useState<Selection>(
      () => new Set([]),
    );
    return (
      <Menu>
        <Menu.Trigger>
          <DropdownButton>Click me</DropdownButton>
        </Menu.Trigger>
        <Menu.Overlay
          selectionMode="multiple"
          selectedKeys={selectedKeys}
          onSelectionChange={(keys) => {
            setSelectedKeys(keys);
            selectionChangeAction("onSelectionChange")(keys);
          }}
          onAction={action("onAction")}
        >
          <Menu.Item key="transit">In Transit</Menu.Item>
          <Menu.Item key="delivery">Out for Delivery</Menu.Item>
          <Menu.Item key="delivered">Delivered</Menu.Item>
        </Menu.Overlay>
      </Menu>
    );
  },
};

export const MultipleSelectionWithSelectAll: Story = {
  render: () => {
    const [selectedKeys, setSelectedKeys] = React.useState<Selection>(
      () => new Set([]),
    );
    return (
      <Menu>
        <Menu.Trigger>
          <DropdownButton>Click me</DropdownButton>
        </Menu.Trigger>
        <Menu.Overlay
          selectionMode="multiple"
          selectedKeys={selectedKeys}
          onSelectionChange={(keys) => {
            setSelectedKeys(keys);
            selectionChangeAction("onSelectionChange")(keys);
          }}
          onAction={action("onAction")}
        >
          <Menu.Section aria-label="All Status">
            <Menu.Item key="all">All Statues</Menu.Item>
          </Menu.Section>
          <Menu.Section aria-label="Status">
            <Menu.Item key="transit">In Transit</Menu.Item>
            <Menu.Item key="delivery">Out for Delivery</Menu.Item>
            <Menu.Item key="delivered">Delivered</Menu.Item>
          </Menu.Section>
        </Menu.Overlay>
      </Menu>
    );
  },
};

export const UncontrolledMultipleSelectionWithSelectAll: Story = {
  render: () => {
    return (
      <Menu>
        <Menu.Trigger>
          <DropdownButton>Click me</DropdownButton>
        </Menu.Trigger>
        <Menu.Overlay
          selectionMode="multiple"
          defaultSelectedKeys={["transit", "usps"]}
          onAction={action("onAction")}
          onSelectionChange={selectionChangeAction("onSelectionChange")}
          maxItemsUntilScroll={8}
        >
          <Menu.Section aria-label="All Status">
            <Menu.Item key="all">All Statues</Menu.Item>
          </Menu.Section>
          <Menu.Section aria-label="Status" title="Status">
            <Menu.Item key="transit">In Transit</Menu.Item>
            <Menu.Item key="delivery">Out for Delivery</Menu.Item>
            <Menu.Item key="delivered">Delivered</Menu.Item>
          </Menu.Section>
          <Menu.Section aria-label="Carrier" title="Carrier">
            <Menu.Item key="usps">USPS</Menu.Item>
            <Menu.Item key="ups">UPS</Menu.Item>
            <Menu.Item key="fedex">FedEx</Menu.Item>
          </Menu.Section>
        </Menu.Overlay>
      </Menu>
    );
  },
};

function selectionChangeAction(name: string) {
  return (keys: Selection) => action(name)(keys === "all" ? keys : [...keys]);
}
