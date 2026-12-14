import AddIcon from "@easypost/easy-ui-icons/Add";
import ArrowBackIcon from "@easypost/easy-ui-icons/ArrowBack";
import CheckCircleIcon from "@easypost/easy-ui-icons/CheckCircle";
import InfoIcon from "@easypost/easy-ui-icons/Info";
import { RouterOptions } from "@react-types/shared";
import { action } from "storybook/actions";
import { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { HorizontalStack } from "../HorizontalStack";
import { VerticalStack } from "../VerticalStack";
import {
  FakeClientSideRouter,
  InlineStoryDecorator,
  InlineStoryOnDarkBackgroundDecorator,
  createLabelledOptionsControl,
  getFilledButtonsColorMapping,
  getGhostButtonsColorMapping,
  getLinkButtonsColorMapping,
  getOutlinedButtonsColorMapping,
  getSoftButtonsColorMapping,
  getTextButtonsColorMapping,
} from "../utilities/storybook";
import { Button, ButtonProps } from "./Button";

type Story = StoryObj<typeof Button>;

// React Aria resolves `RouterOptions` to `never` until an app augments
// `RouterConfig` with its router's option type, so options need a cast here
const replace = { replace: true } as unknown as RouterOptions;

const Template = (args: ButtonProps) => <Button {...args} />;

const meta: Meta<typeof Button> = {
  title: "Components/Button/Button",
  argTypes: {
    iconAtStart: createLabelledOptionsControl({
      ArrowBack: ArrowBackIcon,
      Add: AddIcon,
      CheckCircle: CheckCircleIcon,
      Info: InfoIcon,
      None: undefined,
    }),
    iconAtEnd: createLabelledOptionsControl({
      ArrowBack: ArrowBackIcon,
      Add: AddIcon,
      CheckCircle: CheckCircleIcon,
      Info: InfoIcon,
      None: undefined,
    }),
    children: {
      control: "text",
    },
  },
  component: Button,
};

export default meta;

export const Filled: Story = {
  render: Template.bind({}),
  args: {
    color: "primary",
  },
};

Filled.argTypes = {
  color: getFilledButtonsColorMapping(),
};

export const Soft: Story = {
  render: Template.bind({}),
  args: {
    variant: "soft",
    color: "primary",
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
      {(["md", "sm"] as const).map((size) => (
        <HorizontalStack key={size} gap="1.5" blockAlign="center" wrap>
          {LIGHT_SOFT_COLORS.map((color) => (
            <Button key={color} variant="soft" color={color} size={size}>
              {color}
            </Button>
          ))}
          <Button variant="soft" size={size} isDisabled>
            disabled
          </Button>
          <Button variant="soft" size={size} href="https://www.easypost.com/">
            link
          </Button>
        </HorizontalStack>
      ))}
      <div
        style={{
          display: "flex",
          gap: "12px",
          padding: "16px",
          backgroundColor: "var(--ezui-color-blue-800)",
        }}
      >
        <Button variant="soft" color="inverse">
          inverse
        </Button>
        <Button variant="soft" color="inverse" size="sm">
          inverse
        </Button>
      </div>
    </VerticalStack>
  ),
};

export const Outlined: Story = {
  render: Template.bind({}),
  args: {
    variant: "outlined",
    color: "primary",
  },
};

Outlined.argTypes = {
  color: getOutlinedButtonsColorMapping(),
};

export const Link: Story = {
  render: Template.bind({}),
  args: {
    variant: "link",
    color: "primary",
  },
};

Link.argTypes = {
  color: getLinkButtonsColorMapping(),
};

export const Text: Story = {
  render: Template.bind({}),
  args: {
    variant: "text",
    color: "primary",
  },
};

Text.argTypes = {
  color: getTextButtonsColorMapping(),
};

export const Ghost: Story = {
  render: Template.bind({}),
  args: {
    variant: "ghost",
    color: "neutral",
    size: "sm",
    iconAtStart: InfoIcon,
  },
};

Ghost.argTypes = {
  color: getGhostButtonsColorMapping(),
};

export const Icons: Story = {
  render: Template.bind({}),
  args: {
    iconAtStart: AddIcon,
  },
  parameters: {
    controls: {
      include: ["iconAtStart", "iconAtEnd", "children"],
    },
  },
};

export const Href: Story = {
  render: () => (
    <>
      <Button href="https://www.easypost.com/" />
      <Button variant="outlined" href="https://www.easypost.com/" />
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const ClientSideRouting: Story = {
  render: () => (
    <FakeClientSideRouter>
      <HorizontalStack gap="2" wrap>
        <Button href="/shipments">Shipments</Button>
        <Button variant="outlined" href="/shipments" routerOptions={replace}>
          Shipments, replacing history
        </Button>
        <Button variant="outlined" href="https://www.easypost.com/">
          Another origin, loads normally
        </Button>
        <Button variant="outlined" href="/shipments" target="_blank">
          New tab, loads normally
        </Button>
      </HorizontalStack>
    </FakeClientSideRouter>
  ),
};

export const Small: Story = {
  render: () => (
    <>
      <Button size="sm" />
      <Button variant="outlined" size="sm" />
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const Large: Story = {
  render: () => (
    <>
      <Button size="lg" />
      <Button variant="outlined" size="lg" />
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const Sizes: Story = {
  render: () => (
    <>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Button key={`filled-${size}`} size={size} iconAtStart={AddIcon}>
          Button
        </Button>
      ))}
      {(["sm", "md", "lg"] as const).map((size) => (
        <Button key={`outlined-${size}`} size={size} variant="outlined">
          Button
        </Button>
      ))}
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const Inverse: Story = {
  render: () => (
    <>
      <Button color="inverse" variant="outlined" />
      <Button color="inverse" variant="outlined" size="sm" />
    </>
  ),
  decorators: [InlineStoryOnDarkBackgroundDecorator],
};

export const Block: Story = {
  render: () => <Button isBlock />,
  decorators: [InlineStoryDecorator],
};

export const Disabled: Story = {
  render: () => (
    <>
      <Button isDisabled />
      <Button variant="outlined" isDisabled />
    </>
  ),
  decorators: [InlineStoryDecorator],
};

export const ClickEvent: Story = {
  render: () => <Button onPress={action("clicked!")} />,
  decorators: [InlineStoryDecorator],
};

export const Controls: Story = {
  render: Template.bind({}),
  args: {},
};
