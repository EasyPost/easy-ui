import { Meta, StoryObj } from "@storybook/react-vite";
import React, { useState } from "react";
import { Button } from "../Button";
import { Card } from "../Card";
import { Text } from "../Text";
import { VerticalStack } from "../VerticalStack";
import { FakeClientSideRouter } from "../utilities/storybook";
import { Link, LinkProps } from "./Link";

type Story = StoryObj<typeof Link>;

const meta: Meta<typeof Link> = {
  title: "Components/Link",
  component: Link,
  args: {
    href: "#",
    children: "getting started guide",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary"],
    },
    target: { control: "inline-radio", options: [undefined, "_blank"] },
  },
};

export default meta;

/**
 * Every prop, wired to the controls panel. The link sits in a sentence, so it
 * takes the text's font.
 */
export const Controls: Story = {
  render: (args: LinkProps) => (
    <Text as="p" variant="body1">
      Read the <Link {...args} /> before your first shipment.
    </Text>
  ),
};

/**
 * Links are inline by default: they take the surrounding font—size, weight,
 * line height—and are always underlined, so they don't rely on color alone.
 */
export const Inline: Story = {
  render: () => (
    <VerticalStack gap="2">
      {(["body1", "body2", "caption"] as const).map((variant) => (
        <Text key={variant} as="p" variant={variant}>
          Your label is ready. <Link href="#label">Print it now</Link> or find
          it later on the <Link href="#shipments">shipments page</Link>.
        </Text>
      ))}
      <Text as="p" variant="heading4">
        Heading with a <Link href="#">link</Link>
      </Text>
    </VerticalStack>
  ),
};

/**
 * `primary` for most links. `secondary` takes the surrounding text's color
 * and turns link-colored on hover, for links whose context already makes them
 * clearly interactive, like a footer or metadata row. Because it inherits, it
 * matches whatever text it sits in—gray metadata, body copy, or an error.
 */
export const Variants: Story = {
  render: () => (
    <VerticalStack gap="2">
      <Text as="p">
        Primary: <Link href="#">View shipment</Link>
      </Text>
      <Text as="p" color="neutral.600">
        Secondary: Created by{" "}
        <Link href="#" variant="secondary">
          Jordan Lee
        </Link>{" "}
        · 2 hours ago
      </Text>
      <Text as="p" color="negative.600">
        Secondary in error text: This card was declined.{" "}
        <Link href="#" variant="secondary">
          Update payment method
        </Link>
      </Text>
    </VerticalStack>
  ),
};

/**
 * `isStandalone` is for a link on its own, like one under a card. It's medium
 * weight; an inline link takes the text's weight instead.
 */
export const Standalone: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Card>
        <VerticalStack gap="2">
          <Text as="h3" variant="subtitle1">
            Recent shipments
          </Text>
          <Text as="p" variant="body2">
            12 shipments in the last 7 days.
          </Text>
          <Link href="#shipments" isStandalone>
            View all shipments
          </Link>
        </VerticalStack>
      </Card>
    </div>
  ),
};

/**
 * `isQuiet` hides a standalone link's underline until hover or focus, where
 * context already makes it clearly a link, like a list of navigation links.
 * It has no effect on inline links, which are always underlined.
 */
export const Quiet: Story = {
  render: () => (
    <VerticalStack gap="1">
      {["Shipments", "Trackers", "Reports", "Billing"].map((label) => (
        <Link key={label} href="#" isStandalone isQuiet>
          {label}
        </Link>
      ))}
    </VerticalStack>
  ),
};

/**
 * `target="_blank"` adds an external-link icon, sized to the text, and a
 * visually hidden "(opens in a new tab)" for screen readers. It also defaults
 * `rel` to `noopener noreferrer`. The icon stays on the last word's line when
 * the link wraps.
 */
export const OpensInNewTab: Story = {
  render: () => (
    <VerticalStack gap="2">
      {(["body1", "body2", "caption"] as const).map((variant) => (
        <Text key={variant} as="p" variant={variant}>
          See the{" "}
          <Link href="https://www.easypost.com/docs" target="_blank">
            API documentation
          </Link>{" "}
          for every endpoint.
        </Text>
      ))}
      <div style={{ maxWidth: 260 }}>
        <Text as="p" variant="body2">
          Wrapping:{" "}
          <Link href="https://www.easypost.com/docs" target="_blank">
            a long external link that wraps onto another line
          </Link>
        </Text>
      </div>
      <Link href="https://www.easypost.com/docs" target="_blank" isStandalone>
        Standalone external link
      </Link>
    </VerticalStack>
  ),
};

/**
 * Links route through the `navigate` function given to `<Provider />`, so
 * they navigate client-side instead of loading a page. Click one and watch the
 * router's path change.
 */
export const ClientSideRouting: Story = {
  render: () => (
    <FakeClientSideRouter initialPath="/shipments">
      <Text as="p">
        Go to <Link href="/shipments">shipments</Link>,{" "}
        <Link href="/trackers">trackers</Link>, or{" "}
        <Link href="/billing">billing</Link>.
      </Text>
    </FakeClientSideRouter>
  ),
};

/**
 * The focus ring follows the last input, not the focus itself. The
 * "Print it now" link has `autoFocus`, so it takes focus as it appears. Press
 * the button with the keyboard (Tab, then Enter) and the link shows its ring;
 * click the button with the mouse and the link is focused without one, the
 * same as clicking a link directly.
 */
export const AutoFocus: Story = {
  render: () => <AutoFocusStory />,
};

function AutoFocusStory() {
  const [isShown, setIsShown] = useState(false);
  return (
    <VerticalStack gap="2" inlineAlign="start">
      <Button size="sm" onPress={() => setIsShown((shown) => !shown)}>
        {isShown ? "Reset" : "Show the next step"}
      </Button>
      {isShown && (
        <Text as="p">
          Your label is ready.{" "}
          <Link href="#print" autoFocus>
            Print it now
          </Link>{" "}
          or open the <Link href="#shipments">shipments page</Link>.
        </Text>
      )}
    </VerticalStack>
  );
}
