import type { ECharts } from "echarts/core";
import { useEffect } from "react";

/**
 * Brings one series (or, for single-series charts like a donut, one data
 * item) forward while the rest fade back.
 *
 * @private
 */
export function useSeriesHighlight(
  instance: ECharts | null,
  highlighted: string | null | undefined,
  options: { names: string[]; byDataName?: boolean },
) {
  const { names, byDataName = false } = options;
  const key = names.join("\u0000");

  useEffect(() => {
    if (!instance || instance.isDisposed()) return;
    const visible = key ? key.split("\u0000") : [];
    if (byDataName) {
      instance.dispatchAction({ type: "downplay", seriesIndex: 0 });
      if (highlighted && visible.includes(highlighted)) {
        instance.dispatchAction({
          type: "highlight",
          seriesIndex: 0,
          name: highlighted,
        });
      }
      return;
    }
    if (visible.length) {
      instance.dispatchAction({ type: "downplay", seriesName: visible });
    }
    if (highlighted && visible.includes(highlighted)) {
      instance.dispatchAction({ type: "highlight", seriesName: highlighted });
    }
  }, [instance, highlighted, key, byDataName]);
}
