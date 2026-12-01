import BookmarkHeartIcon from "@easypost/easy-ui-icons/BookmarkHeart";
import CheckCircleIcon from "@easypost/easy-ui-icons/CheckCircle";
import CloseIcon from "@easypost/easy-ui-icons/Close";
import EmergencyHomeIcon from "@easypost/easy-ui-icons/EmergencyHome";
import ErrorIcon from "@easypost/easy-ui-icons/Error";
import React, {
  ReactElement,
  ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";
import { Button, ButtonProps } from "../Button";
import { Icon } from "../Icon";
import { IconButton } from "../IconButton";
import { Text, TextProps } from "../Text";
import { IconSymbol } from "../types";
import { classNames, variationName } from "../utilities/css";
import { filterChildrenByDisplayName } from "../utilities/react";
import { BannerContext, useBannerContext } from "./context";
import styles from "./Banner.module.scss";

export type BannerStatus = "info" | "success" | "warning" | "error";
export type BannerSize = "sm" | "md" | "lg";
export type BannerPadding = "sm" | "md" | "lg";
export type BannerFillStyle = "border" | "subtleFill";

export type BannerProps = {
  /**
   * The tone of the message. Sets the colors and the icon.
   * @default "info"
   */
  status?: BannerStatus;
  /**
   * Scales the text, icon, and buttons together. `lg` is for the top of a
   * page, `md` for inside a page, and `sm` for confined spaces like modals and
   * cards.
   * @default "md"
   */
  size?: BannerSize;
  /**
   * Space between the banner's edge and its content: 8px, 16px, or 24px.
   * Independent of `size`.
   * @default "md"
   */
  padding?: BannerPadding;
  /**
   * `border` draws an outline in the status color around the tinted fill;
   * `subtleFill` drops the outline and keeps the fill.
   * @default "border"
   */
  fillStyle?: BannerFillStyle;
  /**
   * Hides the status icon.
   * @default false
   */
  hideIcon?: boolean;
  /**
   * Called when the user presses the dismiss button. Providing it renders the
   * button. The banner doesn't hide itself—unmount it in response.
   */
  onDismiss?: () => void;
  /**
   * Moves focus to the banner when it first renders. Use it for a banner the
   * user can't afford to miss, like one that blocks them from continuing.
   * @default false
   */
  autoFocus?: boolean;
  /**
   * Overrides the landmark's accessible name, which otherwise comes from
   * `<Banner.Title />`.
   */
  "aria-label"?: string;
  /**
   * `<Banner.Title />`, `<Banner.Description />`, and up to one each of
   * `<Banner.PrimaryAction />` and `<Banner.SecondaryAction />`.
   */
  children: ReactNode;
};

export type BannerTitleProps = Omit<TextProps, "id" | "color">;
export type BannerDescriptionProps = Omit<TextProps, "color">;
export type BannerActionProps = Omit<ButtonProps, "variant" | "size">;

const STATUS_ICONS: Record<BannerStatus, IconSymbol> = {
  info: BookmarkHeartIcon,
  success: CheckCircleIcon,
  warning: EmergencyHomeIcon,
  error: ErrorIcon,
};

const ICON_SIZES = { sm: "xs", md: "md", lg: "lg" } as const;
const BUTTON_SIZES = { sm: "sm", md: "sm", lg: "md" } as const;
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

const TITLE_DISPLAY_NAME = "Banner.Title";
const DESCRIPTION_DISPLAY_NAME = "Banner.Description";
const PRIMARY_ACTION_DISPLAY_NAME = "Banner.PrimaryAction";
const SECONDARY_ACTION_DISPLAY_NAME = "Banner.SecondaryAction";

/**
 * A `<Banner />` is a persistent, in-page message about something the user
 * should know or act on: a payment method that needs attention, a carrier
 * outage, a setting that changed.
 *
 * @remarks
 * Banners stay put until the condition behind them changes or the user
 * dismisses them. For a brief acknowledgment of something the user just did,
 * use a `Notification` toast instead. For promotional messaging, use
 * `MarketingBanner`.
 *
 * Every banner needs a `<Banner.Title />`. It names the banner's landmark
 * region and places it in the page's heading outline. When the description says
 * everything, hide the title visually with `visuallyHidden`.
 *
 * @example
 * ```tsx
 * <Banner status="warning" onDismiss={() => setIsDismissed(true)}>
 *   <Banner.Title>Action needed</Banner.Title>
 *   <Banner.Description>
 *     One or more of your payment methods requires attention.
 *   </Banner.Description>
 *   <Banner.PrimaryAction href="/account/billing">
 *     Update payment method
 *   </Banner.PrimaryAction>
 * </Banner>
 * ```
 */
export function Banner(props: BannerProps) {
  const {
    status = "info",
    size = "md",
    padding = "md",
    fillStyle = "border",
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

  const isTitleHidden = Boolean(
    (title as ReactElement<BannerTitleProps> | undefined)?.props.visuallyHidden,
  );

  const hasTitle = Boolean(title);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !hasTitle) {
      console.warn(
        "Banner: include a <Banner.Title />. It names the banner for assistive technology. Use `visuallyHidden` to hide it visually.",
      );
    }
  }, [hasTitle]);

  // First render only, so a parent re-render doesn't yank focus back.
  const shouldAutoFocusRef = useRef(autoFocus);
  useEffect(() => {
    if (shouldAutoFocusRef.current) {
      ref.current?.focus();
    }
  }, []);

  const context = useMemo(() => ({ size, titleId }), [size, titleId]);

  const icon = hideIcon ? null : (
    <span className={styles.icon} aria-hidden="true">
      <Icon symbol={STATUS_ICONS[status]} size={ICON_SIZES[size]} />
    </span>
  );

  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <BannerContext.Provider value={context}>
      <section
        ref={ref}
        className={classNames(
          styles.Banner,
          styles[variationName("status", status)],
          styles[variationName("size", size)],
          styles[variationName("padding", padding)],
          styles[variationName("fillStyle", fillStyle)],
          isTitleHidden && styles.titleHidden,
        )}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel || !title ? undefined : titleId}
        tabIndex={autoFocus ? -1 : undefined}
      >
        <div className={styles.main}>
          <div className={styles.content}>
            {isTitleHidden ? (
              title
            ) : (
              <div className={styles.titleRow}>
                {icon}
                {title}
              </div>
            )}
            {description && (
              <div className={styles.descriptionRow}>
                {isTitleHidden && icon}
                {description}
              </div>
            )}
          </div>
          {hasActions && (
            <div className={styles.actions}>
              {secondaryAction}
              {primaryAction}
            </div>
          )}
        </div>
        {onDismiss && (
          <div className={styles.dismiss}>
            <IconButton
              icon={CloseIcon}
              accessibilityLabel="Dismiss banner"
              variant="ghost"
              color="support"
              size="sm"
              onPress={onDismiss}
            />
          </div>
        )}
      </section>
    </BannerContext.Provider>
  );
}

/**
 * The banner's heading. Required—it names the banner's landmark region. Hide
 * it with `visuallyHidden` when the description stands on its own.
 */
function BannerTitle(props: BannerTitleProps) {
  const { size, titleId } = useBannerContext(TITLE_DISPLAY_NAME);
  return (
    <Text as="h2" variant={TITLE_VARIANTS[size]} {...props} id={titleId} />
  );
}
BannerTitle.displayName = TITLE_DISPLAY_NAME;

/**
 * Supporting text under the title. Links inside it pick up banner link
 * styles, so pass your router's link or a plain `<a>`.
 */
function BannerDescription(props: BannerDescriptionProps) {
  const { size } = useBannerContext(DESCRIPTION_DISPLAY_NAME);
  return <Text as="p" variant={DESCRIPTION_VARIANTS[size]} {...props} />;
}
BannerDescription.displayName = DESCRIPTION_DISPLAY_NAME;

/**
 * The recommended action. Navigates with `href`, or runs a handler with
 * `onPress`.
 */
function BannerPrimaryAction(props: BannerActionProps) {
  const { size } = useBannerContext(PRIMARY_ACTION_DISPLAY_NAME);
  return (
    <Button
      color="support"
      {...props}
      variant="outlined"
      size={BUTTON_SIZES[size]}
    />
  );
}
BannerPrimaryAction.displayName = PRIMARY_ACTION_DISPLAY_NAME;

/**
 * A lesser alternative to the primary action, like "Learn more". Only use it
 * alongside a `<Banner.PrimaryAction />`.
 */
function BannerSecondaryAction(props: BannerActionProps) {
  const { size } = useBannerContext(SECONDARY_ACTION_DISPLAY_NAME);
  return (
    <Button
      color="primary"
      {...props}
      variant="text"
      size={BUTTON_SIZES[size]}
    />
  );
}
BannerSecondaryAction.displayName = SECONDARY_ACTION_DISPLAY_NAME;

Banner.Title = BannerTitle;
Banner.Description = BannerDescription;
Banner.PrimaryAction = BannerPrimaryAction;
Banner.SecondaryAction = BannerSecondaryAction;

Banner.displayName = "Banner";
