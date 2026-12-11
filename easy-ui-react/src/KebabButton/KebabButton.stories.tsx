import { action } from "storybook/actions";
import { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import MoreVert600Icon from "@easypost/easy-ui-icons/MoreVert600";
import { OverlayLayoutDecorator } from "../utilities/storybook";
import { DataGrid } from "../DataGrid";
import { HorizontalStack } from "../HorizontalStack";
import { IconButton, IconButtonProps } from "../IconButton";
import { Menu } from "../Menu";
import { Text } from "../Text";
import { IconSymbol } from "../types";
import { VerticalStack } from "../VerticalStack";
import { KebabButton } from "./KebabButton";
import styles from "./KebabButton.module.scss";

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

// Exploration only: candidate glyphs for the kebab, each in the same `xs`
// box and states. Remove once a direction is picked.

function MaterialMoreHoriz600(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" {...props}>
      <path d="M194.82-425.78q-22.08 0-38.06-15.93-15.98-15.93-15.98-38.29 0-22.83 15.97-38.52 15.97-15.7 38.39-15.7 21.89 0 38.27 15.7 16.37 15.7 16.37 38.24 0 22.54-16.44 38.52-16.45 15.98-38.52 15.98Zm285.46 0q-22.54 0-38.52-15.93-15.98-15.93-15.98-38.29 0-22.83 15.93-38.52 15.93-15.7 38.29-15.7 22.83 0 38.52 15.7 15.7 15.7 15.7 38.24 0 22.54-15.7 38.52-15.7 15.98-38.24 15.98Zm284.6 0q-22.67 0-38.66-15.93-16-15.93-16-38.29 0-22.83 16.14-38.52 16.14-15.7 38.8-15.7 22.67 0 38.65 15.7 15.97 15.7 15.97 38.24 0 22.54-16.12 38.52-16.12 15.98-38.78 15.98Z" />
    </svg>
  );
}

function dots(radius: number) {
  function Dots(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" {...props}>
        <circle cx="3" cy="8" r={radius} />
        <circle cx="8" cy="8" r={radius} />
        <circle cx="13" cy="8" r={radius} />
      </svg>
    );
  }
  return Dots;
}

const CANDIDATES: { name: string; icon: IconSymbol }[] = [
  { name: "Material more_vert 600", icon: MoreVert600Icon },
  { name: "Material more_horiz 600", icon: MaterialMoreHoriz600 },
  { name: "Custom, 2.5px dots", icon: dots(1.25) },
  { name: "Custom, 3px dots (shipped)", icon: dots(1.5) },
];

const CandidateButton = IconButton as React.ForwardRefExoticComponent<
  IconButtonProps & { className?: string } & React.RefAttributes<null>
>;

export const IconCandidates: Story = {
  name: "Icon candidates (exploration)",
  render: () => (
    <VerticalStack gap="2">
      <Text variant="body2" color="neutral.600">
        Hover a row to see the resting box DataGrid paints behind the kebab.
      </Text>
      <DataGrid
        aria-label="Kebab icon candidates"
        columns={[
          { key: "name", name: "Icon" },
          { key: "date", name: "Date" },
        ]}
        rows={CANDIDATES.map((c) => ({
          key: c.name,
          name: c.name,
          date: "5 seconds ago",
        }))}
        renderColumnCell={(column) => column.name}
        renderRowCell={(value) => String(value)}
        rowActions={(key) => [
          {
            type: "custom",
            render: () => (
              <Menu>
                <Menu.Trigger>
                  <CandidateButton
                    icon={CANDIDATES.find((c) => c.name === key)!.icon}
                    accessibilityLabel={`Actions for ${key}`}
                    variant="ghost"
                    color="neutral"
                    size="xs"
                    className={styles.KebabButton}
                  />
                </Menu.Trigger>
                <Menu.Overlay onAction={action("Select")}>
                  <Menu.Item key="edit">Edit</Menu.Item>
                  <Menu.Item key="delete">Delete</Menu.Item>
                </Menu.Overlay>
              </Menu>
            ),
          },
        ]}
      />
    </VerticalStack>
  ),
  decorators: [OverlayLayoutDecorator],
};
