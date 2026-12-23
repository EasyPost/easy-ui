import tokens from "@easypost/easy-ui-tokens/js/tokens";
import { tokenSafeKebabCase } from "../utilities/css";

/**
 * Chart color roles.
 *
 * Colors are picked by the job they do, not by taste:
 *
 * - `categorical.{1-6}` tell unordered series apart (carriers, services,
 *   warehouses). Slots are assigned in order and never cycled.
 * - `sequential.{1-5}` encode magnitude with one hue, light to dark.
 * - Status colors (`positive`, `negative`, `warning`, `alert`) carry polarity.
 *   They're reserved for good/bad data and never stand in for "series 4".
 * - `neutral` is a calm baseline for a single total, `muted` for context and
 *   "Other".
 */
export type ChartCategoricalColor = `categorical.${1 | 2 | 3 | 4 | 5 | 6}`;
export type ChartSequentialColor = `sequential.${1 | 2 | 3 | 4 | 5}`;
export type ChartStatusColor =
  "positive" | "negative" | "warning" | "alert" | "neutral" | "muted";

export type ChartColor =
  ChartCategoricalColor | ChartSequentialColor | ChartStatusColor;

/** Number of categorical slots. A seventh series folds into "Other". */
export const CHART_CATEGORICAL_COUNT = 6;

type TokenKey = keyof typeof tokens;

/**
 * Every chart role and the design token it defaults to. Each role is read
 * as `--ezui-c-chart-{role}` first, then the design token's CSS variable,
 * then the token's static value when CSS isn't available (tests, SSR).
 *
 * Keep in sync with `_chart-tokens.scss`.
 *
 * The categorical order was validated for color vision deficiency on a white
 * surface: worst adjacent CVD ΔE 11.4 (target ≥ 8), worst normal-vision ΔE
 * 23.6 (floor ≥ 15). Orange, green and yellow sit under 3:1 against white, so
 * series identity is always carried by a legend as well as color.
 */
const ROLE_TOKENS = {
  "categorical.1": "color.blue.400",
  "categorical.2": "color.orange.600",
  "categorical.3": "color.green.600",
  "categorical.4": "color.purple.400",
  "categorical.5": "color.yellow.600",
  "categorical.6": "color.red.600",
  "sequential.1": "theme.light.color.primary.100",
  "sequential.2": "theme.light.color.primary.200",
  "sequential.3": "theme.light.color.primary.400",
  "sequential.4": "theme.light.color.primary.600",
  "sequential.5": "theme.light.color.primary.800",
  positive: "theme.light.color.positive.700",
  negative: "theme.light.color.negative.500",
  warning: "theme.light.color.warning.500",
  alert: "theme.light.color.alert.500",
  neutral: "theme.light.color.primary.200",
  muted: "theme.light.color.neutral.300",
  // Chart chrome: everything that isn't data.
  surface: "theme.light.color.neutral.000",
  text: "theme.light.color.neutral.800",
  "text-subdued": "theme.light.color.neutral.600",
  axis: "theme.light.color.neutral.200",
  grid: "theme.light.color.neutral.100",
  "incomplete-fill": "theme.light.color.neutral.050",
  "font-family": "theme.light.font.family",
} as const satisfies Record<string, TokenKey>;

type ChartRole = keyof typeof ROLE_TOKENS;

const CHART_COLOR_ROLES = new Set<string>(
  Object.keys(ROLE_TOKENS).filter(
    (role) =>
      role.startsWith("categorical.") ||
      role.startsWith("sequential.") ||
      ["positive", "negative", "warning", "alert", "neutral", "muted"].includes(
        role,
      ),
  ),
);

export function isChartColor(value: string): value is ChartColor {
  return CHART_COLOR_ROLES.has(value);
}

function roleVariable(role: string) {
  return `--ezui-c-chart-${role.replace(/\./g, "-")}`;
}

// "theme.light.color.primary.100" is themed as --ezui-color-primary-100.
function tokenVariable(role: ChartRole) {
  const key = ROLE_TOKENS[role].replace(/^theme\.light\./, "");
  return `--ezui-${tokenSafeKebabCase(key)}`;
}

/**
 * CSS for a chart color, for HTML that sits beside a chart (legends, stat
 * tiles). Raw CSS colors pass through.
 */
export function getChartColorCss(color: ChartColor | string) {
  return isChartColor(color)
    ? `var(${roleVariable(color)}, var(${tokenVariable(color)}))`
    : color;
}

/** Categorical slot for the nth series, or `muted` past the last slot. */
export function getCategoricalColor(index: number): ChartColor {
  return index < CHART_CATEGORICAL_COUNT
    ? (`categorical.${index + 1}` as ChartCategoricalColor)
    : "muted";
}

/** Keep in sync with `dimmed-opacity` in `_chart-tokens.scss`. */
const DEFAULT_DIMMED_OPACITY = 0.2;

/** Chart colors resolved to concrete values, ready for the canvas. */
export type ChartTheme = {
  categorical: string[];
  sequential: string[];
  surface: string;
  text: string;
  textSubdued: string;
  axis: string;
  grid: string;
  incompleteFill: string;
  fontFamily: string;
  /** Canvas type sizes in pixels. */
  fontSize: { axis: number; annotation: number; valueLabel: number };
  /** Opacity of series that fade back while another is highlighted. */
  dimmedOpacity: number;
  /** Resolves a chart color role (or passes a raw CSS color through). */
  resolve: (color: ChartColor | string) => string;
};

/**
 * Reads the chart tokens off an element. Canvas can't resolve CSS
 * variables, so the chart resolves them once here. Because the values come
 * from CSS, a `--ezui-c-chart-*` override on any ancestor (or a theme that
 * changes the design tokens beneath them) restyles the chart too.
 */
export function readChartTheme(element: Element | null): ChartTheme {
  const computed =
    element && typeof window !== "undefined"
      ? window.getComputedStyle(element)
      : null;

  const read = (role: ChartRole) =>
    computed?.getPropertyValue(roleVariable(role)).trim() ||
    computed?.getPropertyValue(tokenVariable(role)).trim() ||
    String(tokens[ROLE_TOKENS[role]]);

  const rootSize = () =>
    typeof document !== "undefined"
      ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      : 16;
  // Canvas needs pixels; accept px or rem. Falls back through the type
  // style's design token, as the HTML roles do.
  const toPixels = (raw: string) => {
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return undefined;
    return raw.endsWith("rem") ? n * rootSize() : n;
  };
  const readSize = (name: string, style: "caption" | "caption2") => {
    const key = `font.style.${style}.size` as TokenKey;
    return (
      toPixels(computed?.getPropertyValue(roleVariable(name)).trim() ?? "") ??
      toPixels(
        computed?.getPropertyValue(`--ezui-font-style-${style}-size`).trim() ??
          "",
      ) ??
      (toPixels(String(tokens[key])) as number)
    );
  };
  const readNumber = (name: string, fallback: number) => {
    const n = parseFloat(
      computed?.getPropertyValue(roleVariable(name)).trim() ?? "",
    );
    return Number.isFinite(n) ? n : fallback;
  };

  const resolve = (color: ChartColor | string) =>
    isChartColor(color) ? read(color) : color;

  return {
    categorical: Array.from({ length: CHART_CATEGORICAL_COUNT }, (_, i) =>
      read(`categorical.${i + 1}` as ChartRole),
    ),
    sequential: Array.from({ length: 5 }, (_, i) =>
      read(`sequential.${i + 1}` as ChartRole),
    ),
    surface: read("surface"),
    text: read("text"),
    textSubdued: read("text-subdued"),
    axis: read("axis"),
    grid: read("grid"),
    incompleteFill: read("incomplete-fill"),
    fontFamily: read("font-family"),
    fontSize: {
      axis: readSize("axis-font-size", "caption"),
      annotation: readSize("annotation-font-size", "caption2"),
      valueLabel: readSize("value-label-font-size", "caption"),
    },
    dimmedOpacity: readNumber("dimmed-opacity", DEFAULT_DIMMED_OPACITY),
    resolve,
  };
}

/**
 * Applies an alpha to a hex color. Other color formats come back unchanged,
 * so callers should treat the alpha as best-effort.
 */
export function withAlpha(color: string, alpha: number) {
  const hex = color.trim().replace(/^#/, "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) {
    return color;
  }
  const a = Math.round(Math.min(Math.max(alpha, 0), 1) * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${full}${a}`;
}
