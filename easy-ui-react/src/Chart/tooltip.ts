import * as echarts from "echarts/core";

import styles from "./Chart.module.scss";

type AxisTooltipParam = {
  seriesName?: string;
  color?: unknown;
  axisValue?: number | string;
  value?: unknown;
};

type RenderTooltipOptions = {
  params: unknown;
  exclude?: string;
  reverse?: boolean;
  /** Formats the axis value at the top: a timestamp or a category. */
  formatTitle: (axisValue: number | string) => string;
  formatValue: (value: number) => string;
  footer?: string;
};

const encode = (value: string) => echarts.format.encodeHTML(value);

/**
 * Renders an axis tooltip: a title, then one row per series. ECharts takes the tooltip as an
 * HTML string, so every dynamic value is escaped before it's interpolated.
 */
export function renderTooltip({
  params,
  exclude,
  reverse,
  formatTitle,
  formatValue,
  footer,
}: RenderTooltipOptions) {
  const all = (Array.isArray(params) ? params : [params]) as AxisTooltipParam[];
  const items = all.filter((p) => p.seriesName !== exclude);
  if (!items.length) return "";
  if (reverse) items.reverse();

  const title = formatTitle(items[0].axisValue ?? "");
  const rows = items.map((item) => {
    const raw = Array.isArray(item.value) ? item.value[1] : item.value;
    const value =
      typeof raw === "number" && Number.isFinite(raw) ? formatValue(raw) : "—";
    const color = typeof item.color === "string" ? item.color : "transparent";
    return `<div class="${styles.tooltipRow}">
      <span class="${styles.tooltipDot}" style="background:${encode(color)}"></span>
      <span class="${styles.tooltipName}">${encode(item.seriesName ?? "")}</span>
      <span class="${styles.tooltipValue}">${encode(value)}</span>
    </div>`;
  });

  return `<div class="${styles.tooltip}">
    <div class="${styles.tooltipTitle}">${encode(title)}</div>
    ${rows.join("")}
    ${footer ? `<div class="${styles.tooltipFooter}">${encode(footer)}</div>` : ""}
  </div>`;
}

type ItemTooltipOptions = {
  title?: string;
  name: string;
  color?: string;
  value: string;
  detail?: string;
};

/** Renders a tooltip for a single mark, like a donut slice or heatmap cell. */
export function renderItemTooltip({
  title,
  name,
  color,
  value,
  detail,
}: ItemTooltipOptions) {
  return `<div class="${styles.tooltip}">
    ${title ? `<div class="${styles.tooltipTitle}">${encode(title)}</div>` : ""}
    <div class="${styles.tooltipRow}">
      ${color ? `<span class="${styles.tooltipDot}" style="background:${encode(color)}"></span>` : ""}
      <span class="${styles.tooltipName}">${encode(name)}</span>
      <span class="${styles.tooltipValue}">${encode(value)}</span>
    </div>
    ${detail ? `<div class="${styles.tooltipTitle}">${encode(detail)}</div>` : ""}
  </div>`;
}
