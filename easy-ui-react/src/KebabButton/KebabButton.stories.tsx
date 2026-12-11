import { action } from "storybook/actions";
import { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { OverlayLayoutDecorator } from "../utilities/storybook";
import { HorizontalStack } from "../HorizontalStack";
import { Menu } from "../Menu";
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
