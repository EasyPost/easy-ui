import { Meta, StoryObj } from "@storybook/react-vite";
import OpenInNewIcon from "@easypost/easy-ui-icons/OpenInNew";
import React, { ReactNode, useState } from "react";
import { action } from "storybook/actions";
import { Button } from "../Button";
import { Card } from "../Card";
import { Text } from "../Text";
import { VerticalStack } from "../VerticalStack";
import {
  Banner,
  BannerFillStyle,
  BannerProps,
  BannerSize,
  BannerStatus,
} from "./Banner";

type Story = StoryObj<typeof Banner>;

const STATUSES: BannerStatus[] = ["info", "success", "warning", "error"];
const SIZES: BannerSize[] = ["lg", "md", "sm"];
const FILL_STYLES: BannerFillStyle[] = ["border", "subtleFill"];

const meta: Meta<typeof Banner> = {
  title: "Components/Banner",
  component: Banner,
  args: {
    status: "info",
    size: "md",
    padding: "md",
    fillStyle: "border",
    hideIcon: false,
  },
  argTypes: {
    onDismiss: { control: false },
  },
  parameters: {
    controls: { exclude: ["children"] },
  },
};

export default meta;

function Stack({
  children,
  width = 600,
}: {
  children: ReactNode;
  width?: number;
}) {
  return (
    <div style={{ maxWidth: width }}>
      <VerticalStack gap="2">{children}</VerticalStack>
    </div>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      {/* Sized in `em` so it scales with the banner's text. Material Symbols
          draw in the middle ~70% of their box; dropping 0.15em puts the
          glyph's bottom on the baseline and its top at cap height. */}
      <OpenInNewIcon
        aria-hidden="true"
        width="1em"
        height="1em"
        style={{
          fill: "currentColor",
          verticalAlign: "-0.15em",
          marginInlineStart: "0.15em",
        }}
      />
    </a>
  );
}

/**
 * Every prop, wired to the controls panel.
 */
export const Controls: Story = {
  render: (args: BannerProps) => (
    <Stack>
      <Banner {...withoutDismiss(args)} onDismiss={action("onDismiss")}>
        <Banner.Title>Message</Banner.Title>
        <Banner.Description>
          Supporting description{" "}
          <ExternalLink href="https://www.easypost.com">
            External Link
          </ExternalLink>
        </Banner.Description>
        <Banner.PrimaryAction onPress={action("PrimaryAction")}>
          Button
        </Banner.PrimaryAction>
      </Banner>
    </Stack>
  ),
};

/**
 * The four statuses. Pick by meaning, not color: `info` for context,
 * `success` for an outcome that isn't obvious in the UI, `warning` for a
 * problem the user should address, `error` for one they must.
 */
export const Statuses: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <Banner key={status} {...withoutDismiss(args)} status={status}>
          <Banner.Title>{capitalize(status)} message</Banner.Title>
          <Banner.Description>Supporting description</Banner.Description>
          <Banner.PrimaryAction onPress={action(status)}>
            Button
          </Banner.PrimaryAction>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * `border` outlines the tinted fill; `subtleFill` drops the outline.
 */
export const FillStyles: Story = {
  render: (args: BannerProps) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 420px))",
        gap: 16,
      }}
    >
      {STATUSES.flatMap((status) =>
        FILL_STYLES.map((fillStyle) => (
          <Banner
            key={`${status}-${fillStyle}`}
            {...withoutDismiss(args)}
            status={status}
            fillStyle={fillStyle}
          >
            <Banner.Title>
              {capitalize(status)}, {fillStyle}
            </Banner.Title>
            <Banner.Description>Supporting description</Banner.Description>
          </Banner>
        )),
      )}
    </div>
  ),
};

/**
 * `size` scales text, icon, and buttons together. `lg` for the top of a page,
 * `md` inside a page, `sm` for modals, cards, and other confined spaces.
 */
export const Sizes: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {SIZES.map((size) => (
        <Banner
          key={size}
          {...withoutDismiss(args)}
          size={size}
          status="warning"
        >
          <Banner.Title>Size {size}</Banner.Title>
          <Banner.Description>
            Supporting description{" "}
            <ExternalLink href="https://www.easypost.com">
              External Link
            </ExternalLink>
          </Banner.Description>
          <Banner.PrimaryAction onPress={action(size)}>
            Button
          </Banner.PrimaryAction>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * `padding` is independent of `size`: 8px, 16px (default), or 24px.
 */
export const Padding: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {(["sm", "md", "lg"] as const).map((padding) => (
        <Banner key={padding} {...withoutDismiss(args)} padding={padding}>
          <Banner.Title>Padding {padding}</Banner.Title>
          <Banner.Description>Supporting description</Banner.Description>
          <Banner.PrimaryAction onPress={action(padding)}>
            Button
          </Banner.PrimaryAction>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * Every status × size × fill style, laid out like the Figma component sheet,
 * for side-by-side comparison.
 */
export const SpecSheet: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, 600px)",
        gap: 16,
      }}
    >
      {STATUSES.flatMap((status) =>
        SIZES.flatMap((size) =>
          FILL_STYLES.map((fillStyle) => (
            <Banner
              key={`${status}-${size}-${fillStyle}`}
              status={status}
              size={size}
              fillStyle={fillStyle}
            >
              <Banner.Title>
                {status === "error" ? "Error Message" : "Message"}
              </Banner.Title>
              <Banner.Description>
                {status === "error"
                  ? "Supporting error description"
                  : "Supporting description"}{" "}
                <ExternalLink href="https://www.easypost.com">
                  External Link
                </ExternalLink>
              </Banner.Description>
              <Banner.PrimaryAction onPress={action("Button")}>
                Button
              </Banner.PrimaryAction>
            </Banner>
          )),
        ),
      )}
    </div>
  ),
  parameters: { layout: "fullscreen" },
};

/**
 * One action is the default. It navigates with `href`, or runs a handler with
 * `onPress`.
 */
export const PrimaryAction: Story = {
  render: (args: BannerProps) => (
    <Stack>
      <Banner {...withoutDismiss(args)} status="warning">
        <Banner.Title>Your card expires soon</Banner.Title>
        <Banner.Description>
          Update it before March 1 to keep buying labels.
        </Banner.Description>
        <Banner.PrimaryAction href="#billing">Update card</Banner.PrimaryAction>
      </Banner>
    </Stack>
  ),
};

/**
 * **Proof of concept.** Link-style actions (left, the default) next to
 * button-style actions (right), at each status and size, to decide between
 * them. `actionStyle` goes away once that's settled.
 */
export const ActionStyleComparison: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 560px))",
        gap: 16,
        alignItems: "start",
      }}
    >
      <Text variant="subtitle1">actionStyle=&quot;link&quot;</Text>
      <Text variant="subtitle1">actionStyle=&quot;button&quot;</Text>
      {SIZES.flatMap((size) =>
        STATUSES.flatMap((status) =>
          (["link", "button"] as const).map((actionStyle) => (
            <Banner
              key={`${size}-${status}-${actionStyle}`}
              status={status}
              size={size}
              actionStyle={actionStyle}
              onDismiss={action("onDismiss")}
            >
              <Banner.Title>Your card expires soon</Banner.Title>
              <Banner.Description>
                Update it before March 1 to keep buying labels.
              </Banner.Description>
              <Banner.PrimaryAction href="#billing">
                Update card
              </Banner.PrimaryAction>
              <Banner.SecondaryAction onPress={action("Learn more")}>
                Learn more
              </Banner.SecondaryAction>
            </Banner>
          )),
        ),
      )}
    </div>
  ),
  parameters: { layout: "fullscreen" },
};

/**
 * At most two actions: the recommended one, and a lesser alternative beside
 * it.
 */
export const PrimaryAndSecondaryActions: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <Banner key={status} {...withoutDismiss(args)} status={status}>
          <Banner.Title>Carrier rates are changing</Banner.Title>
          <Banner.Description>
            USPS rates change on January 19. Review how this affects your
            shipping costs.
          </Banner.Description>
          <Banner.PrimaryAction onPress={action("Review rates")}>
            Review rates
          </Banner.PrimaryAction>
          <Banner.SecondaryAction onPress={action("Learn more")}>
            Learn more
          </Banner.SecondaryAction>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * Everything at once: links in the description, link-style actions, and the
 * dismiss button, at each size. Description links point to references;
 * actions are the next step.
 */
export const LinksActionsAndDismiss: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {SIZES.map((size) => (
        <Banner
          key={size}
          {...withoutDismiss(args)}
          size={size}
          status="warning"
          onDismiss={action("onDismiss")}
        >
          <Banner.Title>Editing is restricted</Banner.Title>
          <Banner.Description>
            You can&apos;t change these restrictions. They come from the{" "}
            <a href="#restrictions">page restrictions</a> or this space&apos;s{" "}
            <ExternalLink href="https://www.easypost.com/docs">
              permission settings
            </ExternalLink>
            .
          </Banner.Description>
          <Banner.PrimaryAction onPress={action("Request edit access")}>
            Request edit access
          </Banner.PrimaryAction>
          <Banner.SecondaryAction href="#permissions">
            About permissions
          </Banner.SecondaryAction>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * A stand-in for a consumer's own link wrapper, shaped like
 * `easypost-web-app`'s: a router anchor with a color class, wrapping a
 * `<Text color="primary.500">`. Next.js's `<Link>` renders a plain `<a>`, so
 * this is what the banner sees. It should match a plain `<a>` exactly.
 */
function AppLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="app-link"
      style={
        {
          "--ezui-c-link-color": "var(--ezui-color-primary-500)",
          color: "var(--ezui-c-link-color)",
        } as React.CSSProperties
      }
    >
      <Text color="primary.500">{children}</Text>
    </a>
  );
}

/**
 * A consumer's link wrapper next to a plain `<a>`. The banner's link styles
 * apply to the wrapper's anchor, and its inner `Text` inherits the
 * description's size and weight, so the two read the same.
 */
export const ConsumerLinkComponent: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <Banner key={status} {...withoutDismiss(args)} status={status}>
          <Banner.Title>{capitalize(status)}</Banner.Title>
          <Banner.Description>
            App link: <AppLink href="#billing">Update billing</AppLink> · Plain
            link: <a href="#billing">Update billing</a>
          </Banner.Description>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * Links go straight into the description, plain `<a>` or your router's link.
 * The banner styles them.
 */
export const LinksInDescription: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <Banner key={status} {...withoutDismiss(args)} status={status}>
          <Banner.Title>{capitalize(status)} with links</Banner.Title>
          <Banner.Description>
            Read the <a href="#guide">getting started guide</a> or{" "}
            <ExternalLink href="https://www.easypost.com/docs">
              browse the API docs
            </ExternalLink>
            .
          </Banner.Description>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * `onDismiss` adds a dismiss button. The banner doesn't hide itself—the
 * consumer unmounts it, and should move focus somewhere sensible when it does.
 */
export const Dismissible: Story = {
  render: (args: BannerProps) => <DismissibleStory {...withoutDismiss(args)} />,
};

function DismissibleStory(args: BannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  return (
    <Stack>
      {isDismissed ? (
        <Button size="sm" onPress={() => setIsDismissed(false)} autoFocus>
          Show banner again
        </Button>
      ) : (
        <Banner
          {...withoutDismiss(args)}
          onDismiss={() => setIsDismissed(true)}
        >
          <Banner.Title>Scheduled maintenance</Banner.Title>
          <Banner.Description>
            The dashboard will be unavailable Sunday from 2–4 AM PT.
          </Banner.Description>
        </Banner>
      )}
    </Stack>
  );
}

/**
 * Atlassian's alternative to the dismiss button: "Dismiss" as an ordinary
 * secondary action. Nothing special happens inside the banner—the action's
 * `onPress` unmounts it, the same as `onDismiss` would. It uses up the
 * secondary slot, so reach for it when the banner has one other action at
 * most.
 */
export const DismissAsAction: Story = {
  render: (args: BannerProps) => <DismissAsActionStory {...args} />,
};

function DismissAsActionStory(args: BannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  return (
    <Stack>
      {isDismissed ? (
        <Button size="sm" onPress={() => setIsDismissed(false)} autoFocus>
          Show banner again
        </Button>
      ) : (
        <Banner {...withoutDismiss(args)} status="success">
          <Banner.Title>Shipment created</Banner.Title>
          <Banner.Description>
            Label 9405 5112 9834 0012 8760 is ready to print.
          </Banner.Description>
          <Banner.PrimaryAction href="#label">View label</Banner.PrimaryAction>
          <Banner.SecondaryAction onPress={() => setIsDismissed(true)}>
            Dismiss
          </Banner.SecondaryAction>
        </Banner>
      )}
    </Stack>
  );
}

/**
 * Dismissible with actions, at each size.
 */
export const DismissibleWithActions: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {SIZES.map((size) => (
        <Banner
          key={size}
          {...withoutDismiss(args)}
          size={size}
          status="warning"
          onDismiss={action("onDismiss")}
        >
          <Banner.Title>Size {size}</Banner.Title>
          <Banner.Description>Supporting description</Banner.Description>
          <Banner.PrimaryAction onPress={action("Primary")}>
            Button
          </Banner.PrimaryAction>
          <Banner.SecondaryAction onPress={action("Secondary")}>
            Learn more
          </Banner.SecondaryAction>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * When the description says it all, hide the title visually. It still names
 * the landmark and sits in the heading outline for assistive technology, and
 * the icon moves up beside the description.
 */
export const VisuallyHiddenTitle: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {SIZES.map((size) => (
        <Banner
          key={size}
          {...withoutDismiss(args)}
          size={size}
          onDismiss={action("onDismiss")}
        >
          <Banner.Title visuallyHidden>Two-factor authentication</Banner.Title>
          <Banner.Description>
            EasyPost users are now required to enable two-factor authentication.
          </Banner.Description>
          <Banner.PrimaryAction onPress={action("Enable")}>
            Enable
          </Banner.PrimaryAction>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * `hideIcon` drops the status icon.
 */
export const HideIcon: Story = {
  render: (args: BannerProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <Banner key={status} {...withoutDismiss(args)} status={status} hideIcon>
          <Banner.Title>{capitalize(status)} without an icon</Banner.Title>
          <Banner.Description>Supporting description</Banner.Description>
        </Banner>
      ))}
    </Stack>
  ),
};

/**
 * The spec's "simply information" style: a single line, with no icon, title,
 * or action.
 */
export const InformationOnly: Story = {
  render: (args: BannerProps) => (
    <Stack width={916}>
      <Banner {...withoutDismiss(args)} size="sm" hideIcon>
        <Banner.Title visuallyHidden>Tracking page</Banner.Title>
        <Banner.Description>
          Use the worksheet below to customize the branding of your tracking
          page.
        </Banner.Description>
      </Banner>
    </Stack>
  ),
};

/**
 * Long descriptions wrap within the text column, clear of the dismiss button,
 * and the actions follow underneath.
 */
export const LongContent: Story = {
  render: (args: BannerProps) => (
    <VerticalStack gap="2">
      <Banner
        {...withoutDismiss(args)}
        status="error"
        onDismiss={action("onDismiss")}
      >
        <Banner.Title>Unable to process label</Banner.Title>
        <Banner.Description>
          We were unable to complete your label purchase due to insufficient
          funds in your wallet. Add funds to your account, then try the purchase
          again. Labels already purchased in this batch are not affected and are
          available on the shipments page.
        </Banner.Description>
        <Banner.PrimaryAction onPress={action("Add funds")}>
          Add funds
        </Banner.PrimaryAction>
        <Banner.SecondaryAction onPress={action("View shipments")}>
          View shipments
        </Banner.SecondaryAction>
      </Banner>
    </VerticalStack>
  ),
};

/**
 * `sm` is sized for modals, cards, and side panels.
 */
export const InConfinedSpace: Story = {
  render: (args: BannerProps) => (
    <div style={{ maxWidth: 360 }}>
      <Card>
        <VerticalStack gap="2">
          <Text variant="subtitle1" as="h3">
            Payment method
          </Text>
          <Banner {...withoutDismiss(args)} size="sm" status="error">
            <Banner.Title>Card declined</Banner.Title>
            <Banner.Description>
              Your bank declined the last charge.
            </Banner.Description>
            <Banner.PrimaryAction onPress={action("Update")}>
              Update
            </Banner.PrimaryAction>
          </Banner>
          <Text variant="body2">Visa ending in 4242</Text>
        </VerticalStack>
      </Card>
    </div>
  ),
};

/**
 * `autoFocus` moves focus to a banner the user can't afford to miss. Press the
 * button, then use a screen reader or Tab to see where focus lands.
 */
export const AutoFocus: Story = {
  render: (args: BannerProps) => <AutoFocusStory {...withoutDismiss(args)} />,
};

function AutoFocusStory(args: BannerProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  return (
    <Stack>
      <Button size="sm" onPress={() => setIsSubmitted(true)}>
        Submit shipment
      </Button>
      {isSubmitted && (
        <Banner {...withoutDismiss(args)} status="error" autoFocus>
          <Banner.Title>Shipment not created</Banner.Title>
          <Banner.Description>
            The destination address is missing a ZIP code.
          </Banner.Description>
          <Banner.PrimaryAction onPress={() => setIsSubmitted(false)}>
            Fix address
          </Banner.PrimaryAction>
        </Banner>
      )}
    </Stack>
  );
}

/**
 * The landmark is named by `<Banner.Title />`. Use `aria-label` to name it
 * something else.
 */
export const AriaLabel: Story = {
  render: (args: BannerProps) => (
    <Stack>
      <Banner {...withoutDismiss(args)} aria-label="Account notice">
        <Banner.Title>New billing dashboard</Banner.Title>
        <Banner.Description>
          Invoices and payment history now live under Billing.
        </Banner.Description>
      </Banner>
    </Stack>
  ),
};

/**
 * The web app's ACH mandate banner, rebuilt on `Banner`.
 */
export const AchMandateExample: Story = {
  render: (args: BannerProps) => <AchMandateStory {...withoutDismiss(args)} />,
};

function AchMandateStory(args: BannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  if (isDismissed) {
    return (
      <Button size="sm" onPress={() => setIsDismissed(false)} autoFocus>
        Show banner again
      </Button>
    );
  }
  return (
    <Banner
      {...withoutDismiss(args)}
      status="warning"
      size="lg"
      onDismiss={() => setIsDismissed(true)}
    >
      <Banner.Title>Action needed</Banner.Title>
      <Banner.Description>
        One or more of your payment methods requires attention.
      </Banner.Description>
      <Banner.PrimaryAction href="#billing">
        Update payment method
      </Banner.PrimaryAction>
    </Banner>
  );
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Storybook fills every `on*` prop with an action handler, which would give
 * every story a dismiss button. Stories opt in to `onDismiss` explicitly.
 */
function withoutDismiss(args: BannerProps): BannerProps {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { onDismiss, ...rest } = args;
  return rest;
}
