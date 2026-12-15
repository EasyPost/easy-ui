import { action } from "storybook/actions";
import { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import DownloadIcon from "@easypost/easy-ui-icons/Download";
import EditIcon from "@easypost/easy-ui-icons/Edit";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import SettingsIcon from "@easypost/easy-ui-icons/Settings";
import { OverlayLayoutDecorator } from "../utilities/storybook";
import { Button } from "../Button";
import { Card } from "../Card";
import { DataGrid } from "../DataGrid";
import { DropdownButton } from "../DropdownButton";
import { HorizontalStack } from "../HorizontalStack";
import { IconButton } from "../IconButton";
import { Menu } from "../Menu";
import { Text } from "../Text";
import { VerticalStack } from "../VerticalStack";
import { KebabButton } from "./KebabButton";

type Story = StoryObj<typeof KebabButton>;

const meta: Meta<typeof KebabButton> = {
  title: "Components/Button/KebabButton",
  component: KebabButton,
  argTypes: {
    accessibilityLabel: {
      control: "text",
      description: "Optional custom accessibility label describing the action.",
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
    },
  },
  args: { accessibilityLabel: "Actions", size: "xs" },
};

export default meta;

export const Default: Story = {
  render: (args) => <KebabButton {...args} onPress={action("Clicked")} />,
};

export const WithMenu: Story = {
  render: (args) => (
    <Menu>
      <Menu.Trigger>
        <KebabButton {...args} onPress={action("Clicked")} />
      </Menu.Trigger>
      <Menu.Overlay onAction={action("Select")}>
        <Menu.Item key="copy">Copy</Menu.Item>
        <Menu.Item key="cut">Cut</Menu.Item>
        <Menu.Item key="paste">Paste</Menu.Item>
      </Menu.Overlay>
    </Menu>
  ),
  decorators: [OverlayLayoutDecorator],
};

export const Sizes: Story = {
  render: () => (
    <HorizontalStack gap="2" blockAlign="center">
      <KebabButton size="xs" accessibilityLabel="Actions, xs" />
      <KebabButton size="sm" accessibilityLabel="Actions, sm" />
      <KebabButton size="md" accessibilityLabel="Actions, md" />
      <KebabButton size="lg" accessibilityLabel="Actions, lg" />
    </HorizontalStack>
  ),
};

function KebabMenu(props: React.ComponentProps<typeof KebabButton>) {
  return (
    <Menu>
      <Menu.Trigger>
        <KebabButton {...props} />
      </Menu.Trigger>
      <Menu.Overlay onAction={action("Select")}>
        <Menu.Item key="edit">Edit</Menu.Item>
        <Menu.Item key="duplicate">Duplicate</Menu.Item>
        <Menu.Item key="delete">Delete</Menu.Item>
      </Menu.Overlay>
    </Menu>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <VerticalStack gap="1.5">
      <Text variant="overline" color="neutral.600">
        {title}
      </Text>
      {children}
    </VerticalStack>
  );
}

/**
 * The kebab beside the controls it usually sits with: buttons and ghost icon
 * buttons in a toolbar, a card header, list rows, and a data grid's row
 * actions. Useful for judging the dots' weight against neighboring icons and
 * text.
 */
export const InContext: Story = {
  render: () => (
    <div style={{ maxWidth: 720 }}>
      <VerticalStack gap="5">
        <Section title="Toolbar, sm">
          <HorizontalStack gap="1" blockAlign="center">
            <Button size="sm">Create shipment</Button>
            <Button size="sm" variant="outlined">
              Export
            </Button>
            <IconButton
              size="sm"
              variant="ghost"
              color="support"
              icon={SearchIcon}
              accessibilityLabel="Search"
            />
            <IconButton
              size="sm"
              variant="ghost"
              color="support"
              icon={DownloadIcon}
              accessibilityLabel="Download"
            />
            <IconButton
              size="sm"
              variant="ghost"
              color="support"
              icon={SettingsIcon}
              accessibilityLabel="Settings"
            />
            <KebabMenu size="sm" accessibilityLabel="More actions" />
          </HorizontalStack>
        </Section>

        <Section title="Toolbar, md">
          <HorizontalStack gap="1" blockAlign="center">
            <Button>Create shipment</Button>
            <DropdownButton variant="outlined">Bulk actions</DropdownButton>
            <IconButton
              variant="ghost"
              color="support"
              icon={SearchIcon}
              accessibilityLabel="Search"
            />
            <IconButton
              variant="ghost"
              color="support"
              icon={SettingsIcon}
              accessibilityLabel="Settings"
            />
            <KebabMenu size="md" accessibilityLabel="More actions" />
          </HorizontalStack>
        </Section>

        <Section title="Card header and list rows, xs">
          <Card>
            <VerticalStack gap="2">
              <HorizontalStack align="space-between" blockAlign="center">
                <Text variant="subtitle1">Carrier accounts</Text>
                <HorizontalStack gap="1" blockAlign="center">
                  <Button size="sm" variant="outlined">
                    Add account
                  </Button>
                  <KebabMenu accessibilityLabel="Carrier account actions" />
                </HorizontalStack>
              </HorizontalStack>
              {["USPS", "UPS", "FedEx"].map((carrier) => (
                <HorizontalStack
                  key={carrier}
                  align="space-between"
                  blockAlign="center"
                >
                  <VerticalStack>
                    <Text variant="body1">{carrier}</Text>
                    <Text variant="body2" color="neutral.600">
                      Production, connected
                    </Text>
                  </VerticalStack>
                  <HorizontalStack gap="1" blockAlign="center">
                    <IconButton
                      size="xs"
                      variant="ghost"
                      color="support"
                      icon={EditIcon}
                      accessibilityLabel={`Edit ${carrier}`}
                    />
                    <KebabMenu accessibilityLabel={`Actions for ${carrier}`} />
                  </HorizontalStack>
                </HorizontalStack>
              ))}
            </VerticalStack>
          </Card>
        </Section>

        <Section title="Data grid row actions">
          <DataGrid
            aria-label="Shipments"
            columns={[
              { key: "name", name: "Shipment" },
              { key: "status", name: "Status" },
              { key: "date", name: "Date" },
            ]}
            rows={[
              {
                key: "1",
                name: "Order #1042",
                status: "Delivered",
                date: "5 seconds ago",
              },
              {
                key: "2",
                name: "Order #1041",
                status: "In transit",
                date: "10 minutes ago",
              },
              {
                key: "3",
                name: "Return #88",
                status: "Pre-transit",
                date: "1 hour ago",
              },
            ]}
            renderColumnCell={(column) => column.name}
            renderRowCell={(value) => String(value)}
            rowActions={() => [
              {
                type: "action",
                iconSymbol: DownloadIcon,
                accessibilityLabel: "Download label",
                onAction: action("Download"),
              },
              {
                type: "custom",
                render: () => (
                  <Button size="sm" variant="outlined">
                    Track
                  </Button>
                ),
              },
              {
                type: "menu",
                renderMenuOverlay: () => (
                  <Menu.Overlay onAction={action("Select")}>
                    <Menu.Item key="edit">Edit</Menu.Item>
                    <Menu.Item key="void">Void</Menu.Item>
                  </Menu.Overlay>
                ),
              },
            ]}
          />
        </Section>

        <Section title="Inline with text">
          <HorizontalStack gap="1" blockAlign="center">
            <Text variant="body1">Billing address: 417 Montgomery St</Text>
            <KebabMenu accessibilityLabel="Address actions" />
          </HorizontalStack>
        </Section>
      </VerticalStack>
    </div>
  ),
  decorators: [OverlayLayoutDecorator],
};
