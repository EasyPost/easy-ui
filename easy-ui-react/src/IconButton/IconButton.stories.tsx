import AddIcon from "@easypost/easy-ui-icons/Add";
import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
import { action } from "storybook/actions";
import { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import {
  InlineStoryDecorator,
  InlineStoryOnDarkBackgroundDecorator,
  createLabelledOptionsControl,
  getFilledButtonsColorMapping,
  getGhostButtonsColorMapping,
  getOutlinedButtonsColorMapping,
  getSoftButtonsColorMapping,
} from "../utilities/storybook";
import { HorizontalStack } from "../HorizontalStack";
import { VerticalStack } from "../VerticalStack";
import { IconButton, IconButtonProps } from "./IconButton";

type Story = StoryObj<typeof IconButton>;

const sharedIconButtonProps = {
  icon: ArrowBackIcon,
  accessibilityLabel: "Back",
};

const Template = (args: IconButtonProps) => <IconButton {...args} />;

const meta: Meta<typeof IconButton> = {
  title: "Components/Button/IconButton",
  argTypes: {
    icon: createLabelledOptionsControl({
      ArrowBack: ArrowBackIcon,
      Add: AddIcon,
    }),
  },
  component: IconButton,
};

export default meta;

export const Filled: Story = {
  render: Template.bind({}),
  args: {
    color: "primary",
    icon: ArrowBackIcon,
  },
};

Filled.argTypes = {
  color: getFilledButtonsColorMapping(),
};

export const Outlined: Story = {
  render: Template.bind({}),
  args: {
    variant: "outlined",
    color: "primary",
    icon: ArrowBackIcon,
  },
};

Outlined.argTypes = {
  color: getOutlinedButtonsColorMapping(),
};

export const Soft: Story = {
  render: Template.bind({}),
  args: {
    variant: "soft",
    color: "primary",
    icon: ArrowBackIcon,
  },
};

Soft.argTypes = {
  color: getSoftButtonsColorMapping(),
};

const LIGHT_SOFT_COLORS = [
  "primary",
  "secondary",
  "success",
  "warning",
  "neutral",
  "support",
] as const;

// Every color at every size, plus disabled, with inverse on a dark surface
export const SoftColorsAndSizes: Story = {
  render: () => (
    <VerticalStack gap="2">
      {(["md", "sm", "xs"] as const).map((size) => (
        <HorizontalStack key={size} gap="1.5" blockAlign="center" wrap>
          {LIGHT_SOFT_COLORS.map((color) => (
            <IconButton
              key={color}
              variant="soft"
              color={color}
              size={size}
              {...sharedIconButtonProps}
            />
          ))}
          <IconButton
            variant="soft"
            size={size}
            isDisabled
            {...sharedIconButtonProps}
          />
        </HorizontalStack>
      ))}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "16px",
          backgroundColor: "var(--ezui-color-blue-800)",
        }}
      >
        {(["md", "sm", "xs"] as const).map((size) => (
          <IconButton
            key={size}
            variant="soft"
            color="inverse"
            size={size}
            {...sharedIconButtonProps}
          />
        ))}
      </div>
    </VerticalStack>
  ),
};

export const Ghost: Story = {
  render: Template.bind({}),
  args: {
    variant: "ghost",
    color: "primary",
    icon: ArrowBackIcon,
  },
};

Ghost.argTypes = {
  color: getGhostButtonsColorMapping(),
};

export const GhostSizes: Story = {
  render: () => (
    <>
      {(["lg", "md", "sm", "xs"] as const).map((size) => (
        <IconButton
          key={size}
          variant="ghost"
          color="support"
          size={size}
          {...sharedIconButtonProps}
        />
      ))}
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const Inverse: Story = {
  render: () => (
    <>
      <IconButton
        color="inverse"
        variant="outlined"
        {...sharedIconButtonProps}
      />
      <IconButton color="inverse" variant="ghost" {...sharedIconButtonProps} />
    </>
  ),
  decorators: [InlineStoryOnDarkBackgroundDecorator],
};

export const Small: Story = {
  render: () => <IconButton size="sm" {...sharedIconButtonProps} />,
  decorators: [InlineStoryDecorator],
};

export const Large: Story = {
  render: () => (
    <>
      <IconButton size="lg" {...sharedIconButtonProps} />
      <IconButton size="lg" variant="outlined" {...sharedIconButtonProps} />
      <IconButton
        size="lg"
        variant="ghost"
        color="support"
        {...sharedIconButtonProps}
      />
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const Sizes: Story = {
  render: () => (
    <>
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <IconButton
          key={`filled-${size}`}
          size={size}
          {...sharedIconButtonProps}
        />
      ))}
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <IconButton
          key={`outlined-${size}`}
          size={size}
          variant="outlined"
          {...sharedIconButtonProps}
        />
      ))}
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const ExtraSmall: Story = {
  render: () => (
    <>
      <IconButton size="xs" {...sharedIconButtonProps} />
      <IconButton size="xs" variant="outlined" {...sharedIconButtonProps} />
      <IconButton
        size="xs"
        variant="ghost"
        color="support"
        {...sharedIconButtonProps}
      />
    </>
  ),
  decorators: [InlineStoryDecorator],
};

/**
 * Ghost hover and press lay a translucent square of the icon's color over
 * whatever surface sits beneath, so the states show on white, on a tinted fill,
 * and on dark chrome. Hover and press each button to compare.
 */
export const GhostOnSurfaces: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12 }}>
      {[
        { background: "var(--ezui-color-neutral-000)", color: "support" },
        { background: "var(--ezui-color-warning-050)", color: "support" },
        { background: "var(--ezui-color-negative-050)", color: "support" },
        { background: "var(--ezui-color-primary-800)", color: "inverse" },
      ].map(({ background, color }) => (
        <div
          key={background}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: 16,
            background,
          }}
        >
          {(["lg", "md", "sm", "xs"] as const).map((size) => (
            <IconButton
              key={size}
              variant="ghost"
              color={color as IconButtonProps["color"]}
              size={size}
              {...sharedIconButtonProps}
            />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <>
      <IconButton {...sharedIconButtonProps} isDisabled />
      <IconButton variant="outlined" {...sharedIconButtonProps} isDisabled />
      <IconButton variant="ghost" {...sharedIconButtonProps} isDisabled />
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const ClickEvent: Story = {
  render: () => (
    <IconButton {...sharedIconButtonProps} onPress={action("clicked!")} />
  ),
  decorators: [InlineStoryDecorator],
};

export const Controls: Story = {
  render: Template.bind({}),
  args: {
    ...sharedIconButtonProps,
  },
};
