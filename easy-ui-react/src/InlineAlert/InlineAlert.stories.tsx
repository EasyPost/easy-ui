import { Meta, StoryObj } from "@storybook/react-vite";
import React, { ReactNode, useState } from "react";
import { action } from "storybook/actions";
import { Button } from "../Button";
import { Card } from "../Card";
import { Link } from "../Link";
import { Text } from "../Text";
import { VerticalStack } from "../VerticalStack";
import {
  InlineAlert,
  InlineAlertFillStyle,
  InlineAlertProps,
  InlineAlertSize,
  InlineAlertStatus,
} from "./InlineAlert";

type Story = StoryObj<typeof InlineAlert>;

const STATUSES: InlineAlertStatus[] = ["info", "success", "warning", "error"];
const SIZES: InlineAlertSize[] = ["lg", "md", "sm"];
const FILL_STYLES: InlineAlertFillStyle[] = ["subtleFill", "border"];

const meta: Meta<typeof InlineAlert> = {
  title: "Components/InlineAlert",
  component: InlineAlert,
  args: {
    status: "info",
    size: "md",
    padding: "md",
    fillStyle: "subtleFill",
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
    <Link href={href} target="_blank">
      {children}
    </Link>
  );
}

/**
 * Every prop, wired to the controls panel.
 */
export const Controls: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      <InlineAlert {...withoutDismiss(args)} onDismiss={action("onDismiss")}>
        <InlineAlert.Title>Message</InlineAlert.Title>
        <InlineAlert.Description>
          Supporting description{" "}
          <ExternalLink href="https://www.easypost.com">
            External Link
          </ExternalLink>
        </InlineAlert.Description>
        <InlineAlert.PrimaryAction onPress={action("PrimaryAction")}>
          Button
        </InlineAlert.PrimaryAction>
      </InlineAlert>
    </Stack>
  ),
};

/**
 * The four statuses. Pick by meaning, not color: `info` for context,
 * `success` for an outcome that isn't obvious in the UI, `warning` for a
 * problem the user should address, `error` for one they must.
 */
export const Statuses: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <InlineAlert key={status} {...withoutDismiss(args)} status={status}>
          <InlineAlert.Title>{capitalize(status)} message</InlineAlert.Title>
          <InlineAlert.Description>
            Supporting description
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction onPress={action(status)}>
            Button
          </InlineAlert.PrimaryAction>
        </InlineAlert>
      ))}
    </Stack>
  ),
};

/**
 * `subtleFill` (the default) is a tinted fill; `border` pairs a lighter tint
 * with an outline.
 */
export const FillStyles: Story = {
  render: (args: InlineAlertProps) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 420px))",
        gap: 16,
      }}
    >
      {STATUSES.flatMap((status) =>
        FILL_STYLES.map((fillStyle) => (
          <InlineAlert
            key={`${status}-${fillStyle}`}
            {...withoutDismiss(args)}
            status={status}
            fillStyle={fillStyle}
          >
            <InlineAlert.Title>
              {capitalize(status)}, {fillStyle}
            </InlineAlert.Title>
            <InlineAlert.Description>
              Supporting description
            </InlineAlert.Description>
          </InlineAlert>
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
  render: (args: InlineAlertProps) => (
    <Stack>
      {SIZES.map((size) => (
        <InlineAlert
          key={size}
          {...withoutDismiss(args)}
          size={size}
          status="warning"
        >
          <InlineAlert.Title>Size {size}</InlineAlert.Title>
          <InlineAlert.Description>
            Supporting description{" "}
            <ExternalLink href="https://www.easypost.com">
              External Link
            </ExternalLink>
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction onPress={action(size)}>
            Button
          </InlineAlert.PrimaryAction>
        </InlineAlert>
      ))}
    </Stack>
  ),
};

/**
 * `padding` is independent of `size`: 8px, 16px (default), or 24px.
 */
export const Padding: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      {(["sm", "md", "lg"] as const).map((padding) => (
        <InlineAlert key={padding} {...withoutDismiss(args)} padding={padding}>
          <InlineAlert.Title>Padding {padding}</InlineAlert.Title>
          <InlineAlert.Description>
            Supporting description
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction onPress={action(padding)}>
            Button
          </InlineAlert.PrimaryAction>
        </InlineAlert>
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
            <InlineAlert
              key={`${status}-${size}-${fillStyle}`}
              status={status}
              size={size}
              fillStyle={fillStyle}
            >
              <InlineAlert.Title>
                {status === "error" ? "Error Message" : "Message"}
              </InlineAlert.Title>
              <InlineAlert.Description>
                {status === "error"
                  ? "Supporting error description"
                  : "Supporting description"}{" "}
                <ExternalLink href="https://www.easypost.com">
                  External Link
                </ExternalLink>
              </InlineAlert.Description>
              <InlineAlert.PrimaryAction onPress={action("Button")}>
                Button
              </InlineAlert.PrimaryAction>
            </InlineAlert>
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
  render: (args: InlineAlertProps) => (
    <Stack>
      <InlineAlert {...withoutDismiss(args)} status="warning">
        <InlineAlert.Title>Your card expires soon</InlineAlert.Title>
        <InlineAlert.Description>
          Update it before March 1 to keep buying labels.
        </InlineAlert.Description>
        <InlineAlert.PrimaryAction href="#billing">
          Update card
        </InlineAlert.PrimaryAction>
      </InlineAlert>
    </Stack>
  ),
};

/**
 * At most two actions: the recommended one, and a lesser alternative beside
 * it.
 */
export const PrimaryAndSecondaryActions: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <InlineAlert key={status} {...withoutDismiss(args)} status={status}>
          <InlineAlert.Title>Carrier rates are changing</InlineAlert.Title>
          <InlineAlert.Description>
            USPS rates change on January 19. Review how this affects your
            shipping costs.
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction onPress={action("Review rates")}>
            Review rates
          </InlineAlert.PrimaryAction>
          <InlineAlert.SecondaryAction onPress={action("Learn more")}>
            Learn more
          </InlineAlert.SecondaryAction>
        </InlineAlert>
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
  render: (args: InlineAlertProps) => (
    <Stack>
      {SIZES.map((size) => (
        <InlineAlert
          key={size}
          {...withoutDismiss(args)}
          size={size}
          status="warning"
          onDismiss={action("onDismiss")}
        >
          <InlineAlert.Title>Editing is restricted</InlineAlert.Title>
          <InlineAlert.Description>
            You can&apos;t change these restrictions. They come from the{" "}
            <Link href="#restrictions">page restrictions</Link> or this
            space&apos;s{" "}
            <ExternalLink href="https://www.easypost.com/docs">
              permission settings
            </ExternalLink>
            .
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction onPress={action("Request edit access")}>
            Request edit access
          </InlineAlert.PrimaryAction>
          <InlineAlert.SecondaryAction href="#permissions">
            About permissions
          </InlineAlert.SecondaryAction>
        </InlineAlert>
      ))}
    </Stack>
  ),
};

/**
 * Links go straight into the description, plain `<a>` or your router's link.
 * The alert styles them.
 */
export const LinksInDescription: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <InlineAlert key={status} {...withoutDismiss(args)} status={status}>
          <InlineAlert.Title>{capitalize(status)} with links</InlineAlert.Title>
          <InlineAlert.Description>
            Read the <Link href="#guide">getting started guide</Link> or{" "}
            <ExternalLink href="https://www.easypost.com/docs">
              browse the API docs
            </ExternalLink>
            .
          </InlineAlert.Description>
        </InlineAlert>
      ))}
    </Stack>
  ),
};

/**
 * `onDismiss` adds a dismiss button. The alert doesn't hide itself—the
 * consumer unmounts it, and should move focus somewhere sensible when it does.
 */
export const Dismissible: Story = {
  render: (args: InlineAlertProps) => (
    <DismissibleStory {...withoutDismiss(args)} />
  ),
};

function DismissibleStory(args: InlineAlertProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  return (
    <Stack>
      {isDismissed ? (
        <Button size="sm" onPress={() => setIsDismissed(false)} autoFocus>
          Show alert again
        </Button>
      ) : (
        <InlineAlert
          {...withoutDismiss(args)}
          onDismiss={() => setIsDismissed(true)}
        >
          <InlineAlert.Title>Scheduled maintenance</InlineAlert.Title>
          <InlineAlert.Description>
            The dashboard will be unavailable Sunday from 2–4 AM PT.
          </InlineAlert.Description>
        </InlineAlert>
      )}
    </Stack>
  );
}

/**
 * Atlassian's alternative to the dismiss button: "Dismiss" as an ordinary
 * secondary action. Nothing special happens inside the alert—the action's
 * `onPress` unmounts it, the same as `onDismiss` would. It uses up the
 * secondary slot, so reach for it when the alert has one other action at
 * most.
 */
export const DismissAsAction: Story = {
  render: (args: InlineAlertProps) => <DismissAsActionStory {...args} />,
};

function DismissAsActionStory(args: InlineAlertProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  return (
    <Stack>
      {isDismissed ? (
        <Button size="sm" onPress={() => setIsDismissed(false)} autoFocus>
          Show alert again
        </Button>
      ) : (
        <InlineAlert {...withoutDismiss(args)} status="success">
          <InlineAlert.Title>Shipment created</InlineAlert.Title>
          <InlineAlert.Description>
            Label 9405 5112 9834 0012 8760 is ready to print.
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction href="#label">
            View label
          </InlineAlert.PrimaryAction>
          <InlineAlert.SecondaryAction onPress={() => setIsDismissed(true)}>
            Dismiss
          </InlineAlert.SecondaryAction>
        </InlineAlert>
      )}
    </Stack>
  );
}

/**
 * Dismissible with actions, at each size.
 */
export const DismissibleWithActions: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      {SIZES.map((size) => (
        <InlineAlert
          key={size}
          {...withoutDismiss(args)}
          size={size}
          status="warning"
          onDismiss={action("onDismiss")}
        >
          <InlineAlert.Title>Size {size}</InlineAlert.Title>
          <InlineAlert.Description>
            Supporting description
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction onPress={action("Primary")}>
            Button
          </InlineAlert.PrimaryAction>
          <InlineAlert.SecondaryAction onPress={action("Secondary")}>
            Learn more
          </InlineAlert.SecondaryAction>
        </InlineAlert>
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
  render: (args: InlineAlertProps) => (
    <Stack>
      {SIZES.map((size) => (
        <InlineAlert
          key={size}
          {...withoutDismiss(args)}
          size={size}
          onDismiss={action("onDismiss")}
        >
          <InlineAlert.Title visuallyHidden>
            Two-factor authentication
          </InlineAlert.Title>
          <InlineAlert.Description>
            EasyPost users are now required to enable two-factor authentication.
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction onPress={action("Enable")}>
            Enable
          </InlineAlert.PrimaryAction>
        </InlineAlert>
      ))}
    </Stack>
  ),
};

/**
 * Just the icon and a description: the lightest way to flag something. The
 * title is visually hidden, so each alert still has a name and a heading for
 * assistive technology.
 */
export const IconAndDescription: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      {[
        ["info", "Rates refresh nightly at 2 AM PT."],
        ["success", "Your carrier account is connected."],
        ["warning", "This address couldn't be verified."],
        ["error", "This label couldn't be voided."],
      ].map(([status, message]) => (
        <InlineAlert
          key={status}
          {...withoutDismiss(args)}
          status={status as InlineAlertStatus}
        >
          <InlineAlert.Title visuallyHidden>
            {capitalize(status)}
          </InlineAlert.Title>
          <InlineAlert.Description>{message}</InlineAlert.Description>
        </InlineAlert>
      ))}
    </Stack>
  ),
};

/**
 * `hideIcon` drops the status icon.
 */
export const HideIcon: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      {STATUSES.map((status) => (
        <InlineAlert
          key={status}
          {...withoutDismiss(args)}
          status={status}
          hideIcon
        >
          <InlineAlert.Title>
            {capitalize(status)} without an icon
          </InlineAlert.Title>
          <InlineAlert.Description>
            Supporting description
          </InlineAlert.Description>
        </InlineAlert>
      ))}
    </Stack>
  ),
};

/**
 * The spec's "simply information" style: a single line, with no icon, title,
 * or action.
 */
export const InformationOnly: Story = {
  render: (args: InlineAlertProps) => (
    <Stack width={916}>
      <InlineAlert {...withoutDismiss(args)} hideIcon>
        <InlineAlert.Title visuallyHidden>Tracking page</InlineAlert.Title>
        <InlineAlert.Description>
          Use the worksheet below to customize the branding of your tracking
          page.
        </InlineAlert.Description>
      </InlineAlert>
    </Stack>
  ),
};

/**
 * Long descriptions wrap within the text column, clear of the dismiss button,
 * and the actions follow underneath.
 */
export const LongContent: Story = {
  render: (args: InlineAlertProps) => (
    <VerticalStack gap="2">
      <InlineAlert
        {...withoutDismiss(args)}
        status="error"
        onDismiss={action("onDismiss")}
      >
        <InlineAlert.Title>Unable to process label</InlineAlert.Title>
        <InlineAlert.Description>
          We were unable to complete your label purchase due to insufficient
          funds in your wallet. Add funds to your account, then try the purchase
          again. Labels already purchased in this batch are not affected and are
          available on the shipments page.
        </InlineAlert.Description>
        <InlineAlert.PrimaryAction onPress={action("Add funds")}>
          Add funds
        </InlineAlert.PrimaryAction>
        <InlineAlert.SecondaryAction onPress={action("View shipments")}>
          View shipments
        </InlineAlert.SecondaryAction>
      </InlineAlert>
    </VerticalStack>
  ),
};

/**
 * `sm` is sized for modals, cards, and side panels.
 */
export const InConfinedSpace: Story = {
  render: (args: InlineAlertProps) => (
    <div style={{ maxWidth: 360 }}>
      <Card>
        <VerticalStack gap="2">
          <Text variant="subtitle1" as="h3">
            Payment method
          </Text>
          <InlineAlert {...withoutDismiss(args)} size="sm" status="error">
            <InlineAlert.Title>Card declined</InlineAlert.Title>
            <InlineAlert.Description>
              Your bank declined the last charge.
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction onPress={action("Update")}>
              Update
            </InlineAlert.PrimaryAction>
          </InlineAlert>
          <Text variant="body2">Visa ending in 4242</Text>
        </VerticalStack>
      </Card>
    </div>
  ),
};

/**
 * `autoFocus` moves focus to an alert the user can't afford to miss. Press the
 * button, then use a screen reader or Tab to see where focus lands.
 */
export const AutoFocus: Story = {
  render: (args: InlineAlertProps) => (
    <AutoFocusStory {...withoutDismiss(args)} />
  ),
};

function AutoFocusStory(args: InlineAlertProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  return (
    <Stack>
      <Button size="sm" onPress={() => setIsSubmitted(true)}>
        Submit shipment
      </Button>
      {isSubmitted && (
        <InlineAlert {...withoutDismiss(args)} status="error" autoFocus>
          <InlineAlert.Title>Shipment not created</InlineAlert.Title>
          <InlineAlert.Description>
            The destination address is missing a ZIP code.
          </InlineAlert.Description>
          <InlineAlert.PrimaryAction onPress={() => setIsSubmitted(false)}>
            Fix address
          </InlineAlert.PrimaryAction>
        </InlineAlert>
      )}
    </Stack>
  );
}

/**
 * The landmark is named by `<InlineAlert.Title />`. Use `aria-label` to name it
 * something else.
 */
export const AriaLabel: Story = {
  render: (args: InlineAlertProps) => (
    <Stack>
      <InlineAlert {...withoutDismiss(args)} aria-label="Account notice">
        <InlineAlert.Title>New billing dashboard</InlineAlert.Title>
        <InlineAlert.Description>
          Invoices and payment history now live under Billing.
        </InlineAlert.Description>
      </InlineAlert>
    </Stack>
  ),
};

/**
 * The web app's ACH mandate alert, rebuilt on `InlineAlert`.
 */
export const AchMandateExample: Story = {
  render: (args: InlineAlertProps) => (
    <AchMandateStory {...withoutDismiss(args)} />
  ),
};

function AchMandateStory(args: InlineAlertProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  if (isDismissed) {
    return (
      <Button size="sm" onPress={() => setIsDismissed(false)} autoFocus>
        Show alert again
      </Button>
    );
  }
  return (
    <InlineAlert
      {...withoutDismiss(args)}
      status="warning"
      size="lg"
      onDismiss={() => setIsDismissed(true)}
    >
      <InlineAlert.Title>Action needed</InlineAlert.Title>
      <InlineAlert.Description>
        One or more of your payment methods requires attention.
      </InlineAlert.Description>
      <InlineAlert.PrimaryAction href="#billing">
        Update payment method
      </InlineAlert.PrimaryAction>
    </InlineAlert>
  );
}

/**
 * Real messages from `easypost-web-app`, rebuilt with `InlineAlert`. Today
 * they're hand-built from flagged or tinted `Card`s, so the same tone looks
 * different from screen to screen. Rebuilt, they follow the same rules:
 *
 * - **Status follows meaning**, not the old styling: help text is `info` even
 *   where it was yellow, and a carrier error that hides rates is `warning`.
 * - **Size follows placement**: `md` on a page or in a section, `sm` inside a
 *   card, a narrow column, or a modal.
 * - **A title when there's a headline**; otherwise a visually hidden one.
 * - **References go in the description, next steps are actions**, labeled by
 *   where they lead rather than "Learn more".
 */
export const Patterns: Story = {
  render: () => <PatternsStory />,
  parameters: { controls: { disable: true } },
};

function Pattern({
  title,
  source,
  children,
  width = 640,
}: {
  title: string;
  source: string;
  children: ReactNode;
  width?: number;
}) {
  return (
    <VerticalStack gap="1">
      <Text as="h3" variant="subtitle1">
        {title}
      </Text>
      <Text variant="caption" color="neutral.600">
        Replaces {source}
      </Text>
      <div style={{ maxWidth: width }}>{children}</div>
    </VerticalStack>
  );
}

function PatternGroup({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <VerticalStack gap="3">
      <Text as="h2" variant="heading5">
        {heading}
      </Text>
      {children}
    </VerticalStack>
  );
}

function PatternsStory() {
  const [isCarrierErrorOpen, setIsCarrierErrorOpen] = useState(false);
  return (
    <VerticalStack gap="5">
      <PatternGroup heading="On a page (md)">
        <Pattern
          title="Couldn't load a page's data"
          source='Forge&apos;s error states, <Card variant="solid" background="negative.050"> (sub-accounts Layout, ChildUsersTable, and ~50 more)'
        >
          <InlineAlert status="error">
            <InlineAlert.Title as="h4">
              Couldn&apos;t load child accounts
            </InlineAlert.Title>
            <InlineAlert.Description>
              Try again, or contact{" "}
              <Link href="mailto:support@easypost.com">
                support@easypost.com
              </Link>{" "}
              if it keeps happening.
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction onPress={action("Try again")}>
              Try again
            </InlineAlert.PrimaryAction>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="A save failed"
          source='USPS claim values, <Card variant="flagged" status="danger"> with a Retry save button'
        >
          <InlineAlert status="error">
            <InlineAlert.Title as="h4">
              Claim values weren&apos;t saved
            </InlineAlert.Title>
            <InlineAlert.Description>
              The portal is temporarily unavailable. Your changes are still on
              this page.
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction onPress={action("Retry save")}>
              Retry save
            </InlineAlert.PrimaryAction>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="Errors to fix in an upload"
          source='USPS claim values&apos; CSV row errors, <Card variant="flagged" status="warning">'
        >
          <InlineAlert status="warning">
            <InlineAlert.Title as="h4">3 rows need fixes</InlineAlert.Title>
            <InlineAlert.Description>
              Row 4: Claim value must be a number. Row 9: Tracking code not
              found. Row 12: Claim value exceeds the insured amount. Correct the
              CSV and upload it again.
            </InlineAlert.Description>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="Imports stopped"
          source='Ship&apos;s ImportBlockedBanner, a <div role="alert"> of red text and icons'
        >
          <InlineAlert status="error">
            <InlineAlert.Title as="h4">
              Orders stopped importing from Shopify
            </InlineAlert.Title>
            <InlineAlert.Description>
              The store disconnected. Contact support with this code: SHP-4021.
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction onPress={action("Sync again")}>
              Sync again
            </InlineAlert.PrimaryAction>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="Test mode"
          source="Customer portal's CustomerPortalTestModeMessageCard and Ship's TestModeBanner"
        >
          <InlineAlert status="warning">
            <InlineAlert.Title as="h4">Test mode</InlineAlert.Title>
            <InlineAlert.Description>
              Labels can&apos;t be shipped, nothing is charged, and your store
              isn&apos;t notified.
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction onPress={action("Switch to production")}>
              Switch to production
            </InlineAlert.PrimaryAction>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="Context for a page"
          source='WalletCallout, <Card variant="solid" background="primary.050"> (Forge billing, customer portal wallet)'
        >
          <InlineAlert status="info">
            <InlineAlert.Title as="h4" visuallyHidden>
              About your wallet
            </InlineAlert.Title>
            <InlineAlert.Description>
              EasyPost funds label purchases from a wallet, so you can budget
              for shipping and get one simple statement instead of a charge per
              label.
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction
              href="https://support.easypost.com"
              target="_blank"
            >
              How the wallet works
            </InlineAlert.PrimaryAction>
          </InlineAlert>
        </Pattern>
      </PatternGroup>

      <PatternGroup heading="In a section (md)">
        <Pattern
          title="Caution before acting"
          source='Integration setup&apos;s "Try it out" card, <Card variant="flagged" status="warning">'
        >
          <Card>
            <InlineAlert status="warning">
              <InlineAlert.Title as="h4">
                Uses your live EasyPost account
              </InlineAlert.Title>
              <InlineAlert.Description>
                Buying labels charges your postage wallet, and other actions,
                like address verification, can incur charges. Keep confirmations
                on and check the details before approving.
              </InlineAlert.Description>
            </InlineAlert>
          </Card>
        </Pattern>

        <Pattern
          title="Pointing somewhere else"
          source='Account administration&apos;s helper card, <Card variant="flagged" status="neutral"> (and UpdateUserInfoForm)'
        >
          <InlineAlert status="info">
            <InlineAlert.Title as="h4" visuallyHidden>
              Personal account
            </InlineAlert.Title>
            <InlineAlert.Description>
              Looking for your personal account info? Manage it in your{" "}
              <Link href="#personal-account">personal EasyPost account</Link>.
            </InlineAlert.Description>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="Handle with care"
          source='API Keys settings, <Card variant="solid" background="negative.050"> with a bold lead-in. Red, but nothing has gone wrong, so it&apos;s a warning'
        >
          <InlineAlert status="warning">
            <InlineAlert.Title as="h4">
              Treat your API keys as passwords
            </InlineAlert.Title>
            <InlineAlert.Description>
              API keys give full read and write access to your account. Keep
              them out of public repositories, emails, and client-side code.
            </InlineAlert.Description>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="A feature to discover"
          source='API Keys settings&apos; ConnectAgentCard, <Card variant="solid" background="primary.050"> with a Browse Integrations button'
        >
          <InlineAlert status="info">
            <InlineAlert.Title as="h4">Connect an agent</InlineAlert.Title>
            <InlineAlert.Description>
              Compare rates and buy labels in Claude or ChatGPT. No API key
              needed.
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction href="#integrations">
              Browse integrations
            </InlineAlert.PrimaryAction>
          </InlineAlert>
        </Pattern>
      </PatternGroup>

      <PatternGroup heading="In a card, column, or modal (sm)">
        <Pattern
          title="Can't complete a purchase"
          source='Create label totals, <Card status="danger" variant="flagged">'
          width={320}
        >
          <InlineAlert status="error" size="sm">
            <InlineAlert.Title as="h4" visuallyHidden>
              Insufficient funds
            </InlineAlert.Title>
            <InlineAlert.Description>
              Your wallet doesn&apos;t have enough funds for this label.
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction href="#billing">
              Add funds in Billing
            </InlineAlert.PrimaryAction>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="A cost to know about"
          source='Create label totals&apos; convenience fee, <Card status="warning" variant="flagged">'
          width={320}
        >
          <InlineAlert status="warning" size="sm">
            <InlineAlert.Title as="h4" visuallyHidden>
              Convenience fee
            </InlineAlert.Title>
            <InlineAlert.Description>
              Credit cards are charged a 3% convenience fee.
            </InlineAlert.Description>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="Missing options, with details on demand"
          source="Create label's ErrorRateCard and the order drawer's CarrierMessagesCard"
          width={480}
        >
          <InlineAlert status="warning" size="sm">
            <InlineAlert.Title as="h4">
              Some rates aren&apos;t shown
            </InlineAlert.Title>
            <InlineAlert.Description>
              {isCarrierErrorOpen
                ? "UPS (account 1A2B3C) returned an error: the package weight exceeds what this service allows. Check the service and package details."
                : "1 carrier returned an error, so its options aren't listed."}
            </InlineAlert.Description>
            <InlineAlert.PrimaryAction
              onPress={() => setIsCarrierErrorOpen((isOpen) => !isOpen)}
            >
              {isCarrierErrorOpen ? "Hide details" : "View details"}
            </InlineAlert.PrimaryAction>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="Help text in a form"
          source="FlexRate's WeightRateAdjustmentInfoCard, styled as a warning"
          width={480}
        >
          <InlineAlert status="info" size="sm">
            <InlineAlert.Title as="h4">
              How weight adjustments work
            </InlineAlert.Title>
            <InlineAlert.Description>
              Define adjustments with thresholds or ranges. Package weights
              round up, so a 24.8 oz package is rated as 25 oz.
            </InlineAlert.Description>
          </InlineAlert>
        </Pattern>

        <Pattern
          title="An error in a modal"
          source='Schedule pickup modal&apos;s header, <Card status="danger" variant="flagged">'
          width={480}
        >
          <Card>
            <VerticalStack gap="2">
              <Text as="h3" variant="subtitle1">
                Schedule a pickup
              </Text>
              <InlineAlert status="error" size="sm">
                <InlineAlert.Title as="h4" visuallyHidden>
                  Address error
                </InlineAlert.Title>
                <InlineAlert.Description>
                  This pickup address couldn&apos;t be verified. Check the
                  street and ZIP code.
                </InlineAlert.Description>
              </InlineAlert>
              <Text variant="body2">Pickup window: Tomorrow, 9 AM–5 PM</Text>
            </VerticalStack>
          </Card>
        </Pattern>
      </PatternGroup>
    </VerticalStack>
  );
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Storybook fills every `on*` prop with an action handler, which would give
 * every story a dismiss button. Stories opt in to `onDismiss` explicitly.
 */
function withoutDismiss(args: InlineAlertProps): InlineAlertProps {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { onDismiss, ...rest } = args;
  return rest;
}
