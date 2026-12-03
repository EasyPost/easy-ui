import CheckCircleIcon from "@easypost/easy-ui-icons/CheckCircle";
import CloseIcon from "@easypost/easy-ui-icons/Close";
import ErrorIcon from "@easypost/easy-ui-icons/Error";
import InfoIcon from "@easypost/easy-ui-icons/Info";
import WarningIcon from "@easypost/easy-ui-icons/Warning";
import type { PressEvent } from "react-aria";
import React, {
  ReactElement,
  ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";
import { Icon } from "../Icon";
import { IconButton } from "../IconButton";
import { Link, LinkProps } from "../Link";
import { Text, TextProps } from "../Text";
import { UnstyledButton } from "../UnstyledButton";
import { IconSymbol } from "../types";
import { classNames, variationName } from "../utilities/css";
import { filterChildrenByDisplayName } from "../utilities/react";
import { InlineAlertContext, useInlineAlertContext } from "./context";
import styles from "./InlineAlert.module.scss";

export type InlineAlertStatus = "info" | "success" | "warning" | "error";
export type InlineAlertSize = "sm" | "md" | "lg";
export type InlineAlertPadding = "sm" | "md" | "lg";
export type InlineAlertFillStyle = "border" | "subtleFill";

export type InlineAlertProps = {
  /**
   * The tone of the message. Sets the colors and the icon.
   * @default "info"
   */
  status?: InlineAlertStatus;
  /**
   * Scales the text, icon, and buttons together. `lg` is for the top of a
   * page, `md` for inside a page, and `sm` for confined spaces like modals and
   * cards.
   * @default "md"
   */
  size?: InlineAlertSize;
  /**
   * Space between the alert's edge and its content: 8px, 16px, or 24px.
   * Independent of `size`.
   * @default "md"
   */
  padding?: InlineAlertPadding;
  /**
   * `subtleFill` is a tinted fill with no outline. `border` pairs a lighter
   * tint with an outline in the status color, for an alert that needs a
   * crisper edge, like one on a tinted or busy background.
   * @default "subtleFill"
   */
  fillStyle?: InlineAlertFillStyle;
  /**
   * Hides the status icon.
   * @default false
   */
  hideIcon?: boolean;
  /**
   * Called when the user presses the dismiss button. Providing it renders the
   * button. The alert doesn't hide itself—unmount it in response.
   */
  onDismiss?: () => void;
  /**
   * Moves focus to the alert when it first renders. Use it for an alert the
   * user can't afford to miss, like one that blocks them from continuing.
   * @default false
   */
  autoFocus?: boolean;
  /**
   * Overrides the landmark's accessible name, which otherwise comes from
   * `<InlineAlert.Title />`.
   */
  "aria-label"?: string;
  /**
   * `<InlineAlert.Title />`, `<InlineAlert.Description />`, and up to one each of
   * `<InlineAlert.PrimaryAction />` and `<InlineAlert.SecondaryAction />`.
   */
  children: ReactNode;
};

export type InlineAlertTitleProps = Omit<TextProps, "id" | "color">;
export type InlineAlertDescriptionProps = Omit<TextProps, "color">;
export type InlineAlertActionProps = Pick<
  LinkProps,
  "target" | "rel" | "newWindowLabel" | "download" | "routerOptions"
> & {
  /** The action's label. */
  children: ReactNode;
  /**
   * Where the action goes. Renders a `Link`, announced as a link. The
   * link-only props—`target`, `rel`, and the rest—apply only with `href`.
   */
  href?: string;
  /**
   * Runs when the action is pressed. Without `href`, renders a button that
   * looks like a link, for an action that stays on the page, like "Dismiss".
   */
  onPress?: (e: PressEvent) => void;
};

const STATUS_ICONS: Record<InlineAlertStatus, IconSymbol> = {
  info: InfoIcon,
  success: CheckCircleIcon,
  warning: WarningIcon,
  error: ErrorIcon,
};

const ICON_SIZES = { sm: "xs", md: "md", lg: "lg" } as const;
const TITLE_VARIANTS = {
  sm: "subtitle2",
  md: "subtitle1",
  lg: "heading5",
} as const;
const DESCRIPTION_VARIANTS = {
  sm: "caption",
  md: "body2",
  lg: "body1",
} as const;

const TITLE_DISPLAY_NAME = "InlineAlert.Title";
const DESCRIPTION_DISPLAY_NAME = "InlineAlert.Description";
const PRIMARY_ACTION_DISPLAY_NAME = "InlineAlert.PrimaryAction";
const SECONDARY_ACTION_DISPLAY_NAME = "InlineAlert.SecondaryAction";

/**
 * An `<InlineAlert />` is a persistent, in-page message about something the user
 * should know or act on: a payment method that needs attention, a carrier
 * outage, a setting that changed.
 *
 * @remarks
 * InlineAlerts stay put until the condition behind them changes or the user
 * dismisses them. For a brief acknowledgment of something the user just did,
 * use a `Notification` toast instead. For a marketing offer, like a pricing
 * promotion, use `Banner`; pointing people to a feature in the product is an
 * `info` alert.
 *
 * Give every alert an `<InlineAlert.Title />`. It names the alert's landmark
 * region and places it in the page's heading outline. When the description says
 * everything, hide the title visually with `visuallyHidden`. An `aria-label`
 * alone names the landmark too, but leaves the alert out of the heading
 * outline.
 *
 * @example
 * ```tsx
 * <InlineAlert status="warning" onDismiss={() => setIsDismissed(true)}>
 *   <InlineAlert.Title>Action needed</InlineAlert.Title>
 *   <InlineAlert.Description>
 *     One or more of your payment methods requires attention.
 *   </InlineAlert.Description>
 *   <InlineAlert.PrimaryAction href="/account/billing">
 *     Update payment method
 *   </InlineAlert.PrimaryAction>
 * </InlineAlert>
 * ```
 */
export function InlineAlert(props: InlineAlertProps) {
  const {
    status = "info",
    size = "md",
    padding = "md",
    fillStyle = "subtleFill",
    hideIcon = false,
    onDismiss,
    autoFocus = false,
    "aria-label": ariaLabel,
    children,
  } = props;

  const titleId = useId();
  const ref = useRef<HTMLElement>(null);

  const [title] = filterChildrenByDisplayName(children, TITLE_DISPLAY_NAME);
  const [description] = filterChildrenByDisplayName(
    children,
    DESCRIPTION_DISPLAY_NAME,
  );
  const [primaryAction] = filterChildrenByDisplayName(
    children,
    PRIMARY_ACTION_DISPLAY_NAME,
  );
  const [secondaryAction] = filterChildrenByDisplayName(
    children,
    SECONDARY_ACTION_DISPLAY_NAME,
  );

  const hasTitle = Boolean(title);
  // No title on screen—hidden, or absent altogether—means the description is
  // the first line, so the icon and dismiss button center on it instead.
  const hasVisibleTitle =
    hasTitle &&
    !(title as ReactElement<InlineAlertTitleProps>).props.visuallyHidden;

  // Without a title or `aria-label`, the section has no accessible name, so
  // it isn't exposed as a landmark at all.
  const hasName = hasTitle || Boolean(ariaLabel);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !hasName) {
      console.warn(
        "InlineAlert: include an <InlineAlert.Title /> or an `aria-label`. Without either, assistive technology can't find the alert. Use `visuallyHidden` to hide a title visually.",
      );
    }
  }, [hasName]);

  // First render only, so a parent re-render doesn't yank focus back.
  const shouldAutoFocusRef = useRef(autoFocus);
  useEffect(() => {
    if (shouldAutoFocusRef.current) {
      ref.current?.focus();
    }
  }, []);

  const context = useMemo(() => ({ size, titleId }), [size, titleId]);

  // The icon and dismiss button sit in their own columns, each centered on the
  // first line of text—the title's, or the description's when it's hidden.
  const icon = hideIcon ? null : (
    <span
      className={classNames(styles.firstLine, styles.statusIcon)}
      aria-hidden="true"
    >
      <Icon symbol={STATUS_ICONS[status]} size={ICON_SIZES[size]} />
    </span>
  );

  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <InlineAlertContext.Provider value={context}>
      <section
        ref={ref}
        className={classNames(
          styles.InlineAlert,
          styles[variationName("status", status)],
          styles[variationName("size", size)],
          styles[variationName("padding", padding)],
          styles[variationName("fillStyle", fillStyle)],
          !hasVisibleTitle && styles.titleHidden,
        )}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel || !title ? undefined : titleId}
        tabIndex={autoFocus ? -1 : undefined}
      >
        {icon}
        <div className={styles.body}>
          {title}
          {description}
          {hasActions && (
            <div className={styles.actions}>
              {primaryAction}
              {primaryAction && secondaryAction && (
                <span className={styles.actionSeparator} aria-hidden="true">
                  ·
                </span>
              )}
              {secondaryAction}
            </div>
          )}
        </div>
        {onDismiss && (
          <div className={styles.firstLine}>
            <IconButton
              icon={CloseIcon}
              accessibilityLabel="Dismiss alert"
              variant="ghost"
              color="support"
              size="xs"
              onPress={onDismiss}
            />
          </div>
        )}
      </section>
    </InlineAlertContext.Provider>
  );
}

/**
 * The alert's heading. Required—it names the alert's landmark region. Hide
 * it with `visuallyHidden` when the description stands on its own.
 */
function InlineAlertTitle(props: InlineAlertTitleProps) {
  const { size, titleId } = useInlineAlertContext(TITLE_DISPLAY_NAME);
  return (
    <Text as="h2" variant={TITLE_VARIANTS[size]} {...props} id={titleId} />
  );
}
InlineAlertTitle.displayName = TITLE_DISPLAY_NAME;

/**
 * Supporting text under the title. Put links in it with `<Link />`.
 */
function InlineAlertDescription(props: InlineAlertDescriptionProps) {
  const { size } = useInlineAlertContext(DESCRIPTION_DISPLAY_NAME);
  // Temporary, until EZUI-59 revisits the small type tokens: `caption` is the
  // only style at weight 300, which reads thin here, so `sm` sets regular
  // weight. The wrapper carries a looser line height; see the stylesheet.
  return (
    <div className={styles.description}>
      <Text
        as="p"
        variant={DESCRIPTION_VARIANTS[size]}
        weight={size === "sm" ? "normal" : undefined}
        {...props}
      />
    </div>
  );
}
InlineAlertDescription.displayName = DESCRIPTION_DISPLAY_NAME;

/**
 * The recommended action. Navigates with `href`, or runs a handler with
 * `onPress`.
 */
function InlineAlertPrimaryAction(props: InlineAlertActionProps) {
  return <InlineAlertAction {...props} rank="primary" />;
}
InlineAlertPrimaryAction.displayName = PRIMARY_ACTION_DISPLAY_NAME;

/**
 * A lesser alternative to the primary action, like "Learn more". Only use it
 * alongside an `<InlineAlert.PrimaryAction />`.
 */
function InlineAlertSecondaryAction(props: InlineAlertActionProps) {
  return <InlineAlertAction {...props} rank="secondary" />;
}
InlineAlertSecondaryAction.displayName = SECONDARY_ACTION_DISPLAY_NAME;

/**
 * Actions look like links, the same as links in the description, so an alert
 * never competes with the page's own primary button. Order carries the
 * ranking. An action with `href` is a real `Link`; one with only `onPress` is
 * a button styled like one, since it doesn't navigate.
 */
function InlineAlertAction({
  rank,
  children,
  href,
  onPress,
  ...linkProps
}: InlineAlertActionProps & { rank: "primary" | "secondary" }) {
  useInlineAlertContext(
    rank === "primary"
      ? PRIMARY_ACTION_DISPLAY_NAME
      : SECONDARY_ACTION_DISPLAY_NAME,
  );
  if (href) {
    return (
      <Link {...linkProps} href={href} onPress={onPress} isStandalone>
        {children}
      </Link>
    );
  }
  return (
    <UnstyledButton className={styles.actionButton} onPress={onPress}>
      {children}
    </UnstyledButton>
  );
}

InlineAlert.Title = InlineAlertTitle;
InlineAlert.Description = InlineAlertDescription;
InlineAlert.PrimaryAction = InlineAlertPrimaryAction;
InlineAlert.SecondaryAction = InlineAlertSecondaryAction;

InlineAlert.displayName = "InlineAlert";
