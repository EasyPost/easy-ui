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
  formatTimestamp: (timestamp: number) => string;
  formatValue: (value: number) => string;
  footer?: string;
};

const encode = (value: string) => echarts.format.encodeHTML(value);

/**
 * Renders an axis tooltip for a time series. ECharts takes the tooltip as an
 * HTML string, so every dynamic value is escaped before it's interpolated.
 */
export function renderTooltip({
  params,
  exclude,
  reverse,
  formatTimestamp,
  formatValue,
  footer,
}: RenderTooltipOptions) {
  const all = (Array.isArray(params) ? params : [params]) as AxisTooltipParam[];
  const items = all.filter((p) => p.seriesName !== exclude);
  if (!items.length) return "";
  if (reverse) items.reverse();

  const timestamp = Number(items[0].axisValue);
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
    <div class="${styles.tooltipTitle}">${encode(formatTimestamp(timestamp))}</div>
    ${rows.join("")}
    ${footer ? `<div class="${styles.tooltipFooter}">${encode(footer)}</div>` : ""}
  </div>`;
}
