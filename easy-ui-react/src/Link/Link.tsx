import OpenInNewIcon from "@easypost/easy-ui-icons/OpenInNew";
import React, { HTMLAttributeAnchorTarget, ReactNode, forwardRef } from "react";
import {
  AriaLinkOptions,
  mergeProps,
  useFocusRing,
  useHover,
  useLink,
  useObjectRef,
} from "react-aria";
import { Text } from "../Text";
import { classNames, variationName } from "../utilities/css";
import { RouterLinkProps } from "../utilities/router";
import styles from "./Link.module.scss";

export type LinkVariant = "primary" | "secondary" | "inverse";

export const DEFAULT_NEW_WINDOW_LABEL = "(opens in a new tab)";

export type LinkProps = RouterLinkProps &
  Pick<
    AriaLinkOptions,
    | "onPress"
    | "onPressStart"
    | "onPressEnd"
    | "onFocus"
    | "onBlur"
    | "autoFocus"
    | "aria-label"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-current"
  > & {
    /** The link's text. */
    children: ReactNode;
    /**
     * Where the link goes. Required: a link navigates. For an action that
     * doesn't change the URL, use a `Button`. Routes through the `navigate`
     * function given to `<Provider />` when there is one.
     */
    href: string;
    /**
     * `primary` for most links. `secondary` takes the surrounding text's color
     * and turns link-colored on hover, for links whose context already makes
     * them clearly interactive. `inverse` is for dark or bold backgrounds.
     * @default "primary"
     */
    variant?: LinkVariant;
    /**
     * Whether the link stands on its own rather than sitting in a sentence. An
     * inline link (the default) inherits the surrounding text's font; a
     * standalone link is medium weight.
     * @default false
     */
    isStandalone?: boolean;
    /**
     * Hides the underline until hover or focus. Only applies with
     * `isStandalone`—a link inside running text is always underlined, so it
     * doesn't rely on color alone.
     * @default false
     */
    isQuiet?: boolean;
    /**
     * Where to open the link. `_blank` adds an external-link icon and a
     * visually hidden warning, and defaults `rel` to `noopener noreferrer`.
     */
    target?: HTMLAttributeAnchorTarget;
    /** The relationship between this page and the linked one. */
    rel?: string;
    /**
     * The visually hidden text announced after a link that opens in a new
     * tab. Override it to localize.
     * @default "(opens in a new tab)"
     */
    newWindowLabel?: string;
  };

/**
 * A `<Link />` takes the user to another page, place on a page, or file.
 *
 * @remarks
 * Use a link to navigate. To do something on the page—submit a form, open a
 * modal—use a `Button`, which assistive technology announces differently.
 *
 * Links are inline by default: they take the surrounding text's font and are
 * always underlined, so they don't rely on color alone. Set `isStandalone` for
 * a link on its own line, like one under a card, and `isQuiet` to drop its
 * underline until hover or focus where context already makes it clearly a
 * link.
 *
 * A link with `target="_blank"` shows an external-link icon and tells screen
 * reader users that it opens a new tab. Open new tabs sparingly: only when
 * following the link would cost the user their place, or it leaves the app.
 *
 * @example
 * ```tsx
 * <Text>
 *   Read the <Link href="/docs/getting-started">getting started guide</Link>.
 * </Text>
 * ```
 *
 * @example
 * _Standalone and quiet:_
 * ```tsx
 * <Link href="/shipments" isStandalone isQuiet>
 *   View all shipments
 * </Link>
 * ```
 *
 * @example
 * _Opens in a new tab:_
 * ```tsx
 * <Link href="https://www.easypost.com/docs" target="_blank">
 *   API documentation
 * </Link>
 * ```
 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>((props, inRef) => {
  const {
    children,
    href,
    variant = "primary",
    isStandalone = false,
    isQuiet = false,
    target,
    rel,
    newWindowLabel = DEFAULT_NEW_WINDOW_LABEL,
    download,
    hrefLang,
    ping,
    referrerPolicy,
    routerOptions,
    ...ariaProps
  } = props;

  const ref = useObjectRef(inRef);
  const opensNewWindow = target === "_blank";

  // `useLink` forwards the anchor attributes itself, resolving `href` through
  // the provider's `useHref` and routing clicks through its `navigate`.
  const { linkProps, isPressed } = useLink(
    {
      ...ariaProps,
      href,
      target,
      rel: rel ?? (opensNewWindow ? "noopener noreferrer" : undefined),
      download,
      hrefLang,
      ping,
      referrerPolicy,
      routerOptions,
      elementType: "a",
    },
    ref,
  );
  const { hoverProps, isHovered } = useHover({});
  const { focusProps, isFocusVisible } = useFocusRing();

  return (
    <a
      {...mergeProps(linkProps, hoverProps, focusProps)}
      ref={ref}
      className={classNames(
        styles.Link,
        styles[variationName("variant", variant)],
        isStandalone && styles.standalone,
        isStandalone && isQuiet && styles.quiet,
      )}
      data-hovered={isHovered || undefined}
      data-pressed={isPressed || undefined}
      data-focus-visible={isFocusVisible || undefined}
    >
      {children}
      {opensNewWindow && (
        <>
          {/* The word joiner keeps the icon on the last word's line; hiding
              both keeps it out of the accessible name. */}
          <span aria-hidden="true">
            {"⁠"}
            <OpenInNewIcon className={styles.newWindowIcon} focusable="false" />
          </span>
          <Text visuallyHidden>{` ${newWindowLabel}`}</Text>
        </>
      )}
    </a>
  );
});

Link.displayName = "Link";
