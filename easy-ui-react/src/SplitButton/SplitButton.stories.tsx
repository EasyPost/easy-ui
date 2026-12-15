import { action } from "storybook/actions";
import { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { HorizontalStack } from "../HorizontalStack";
import { Menu } from "../Menu";
import {
  InlineStoryDecorator,
  InlineStoryOnDarkBackgroundDecorator,
  getFilledButtonsColorMapping,
  getOutlinedButtonsColorMapping,
} from "../utilities/storybook";
import { SplitButton, SplitButtonProps } from "./SplitButton";

type Story = StoryObj<typeof SplitButton>;

function DeployMenu(props: Omit<SplitButtonProps, "children">) {
  return (
    <SplitButton aria-label="Deploy" {...props}>
      <SplitButton.Action onPress={action("deploy")}>Deploy</SplitButton.Action>
      <Menu>
        <Menu.Trigger>
          <SplitButton.MenuTrigger aria-label="More deploy options" />
        </Menu.Trigger>
        <Menu.Overlay placement="bottom right" onAction={action("onAction")}>
          <Menu.Item key="staging">Deploy to staging</Menu.Item>
          <Menu.Item key="tail">Deploy and tail logs</Menu.Item>
          <Menu.Item key="schedule">Schedule deploy…</Menu.Item>
        </Menu.Overlay>
      </Menu>
    </SplitButton>
  );
}

const meta: Meta<typeof SplitButton> = {
  title: "Components/Button/SplitButton",
  component: SplitButton,
  subcomponents: {
    "SplitButton.Action": SplitButton.Action,
    "SplitButton.MenuTrigger": SplitButton.MenuTrigger,
  },
  decorators: [InlineStoryDecorator],
  parameters: {
    controls: { exclude: ["children", "aria-label", "aria-labelledby"] },
  },
};

export default meta;

export const Filled: Story = {
  render: (args) => <DeployMenu {...args} />,
  args: { color: "primary" },
  argTypes: { color: getFilledButtonsColorMapping() },
};

export const Outlined: Story = {
  render: (args) => (
    <SplitButton aria-label="Save" {...args}>
      <SplitButton.Action onPress={action("save")}>Save</SplitButton.Action>
      <Menu>
        <Menu.Trigger>
          <SplitButton.MenuTrigger aria-label="More save options" />
        </Menu.Trigger>
        <Menu.Overlay placement="bottom right" onAction={action("onAction")}>
          <Menu.Item key="draft">Save as draft</Menu.Item>
          <Menu.Item key="publish">Save and publish</Menu.Item>
          <Menu.Item key="copy">Save a copy…</Menu.Item>
        </Menu.Overlay>
      </Menu>
    </SplitButton>
  ),
  args: { color: "primary", variant: "outlined" },
  argTypes: { color: getOutlinedButtonsColorMapping() },
};

export const Sizes: Story = {
  render: () => (
    <HorizontalStack gap="2" blockAlign="center">
      <DeployMenu size="sm" />
      <DeployMenu size="md" />
      <DeployMenu size="lg" />
      <DeployMenu size="sm" variant="outlined" />
      <DeployMenu size="md" variant="outlined" />
      <DeployMenu size="lg" variant="outlined" />
    </HorizontalStack>
  ),
};

export const Inverse: Story = {
  render: () => (
    <HorizontalStack gap="2">
      <DeployMenu color="inverse" />
      <DeployMenu color="inverse" variant="outlined" />
    </HorizontalStack>
  ),
  decorators: [InlineStoryOnDarkBackgroundDecorator],
};

export const Disabled: Story = {
  render: () => (
    <HorizontalStack gap="2">
      <DeployMenu isDisabled />
      <DeployMenu isDisabled variant="outlined" />
    </HorizontalStack>
  ),
};
