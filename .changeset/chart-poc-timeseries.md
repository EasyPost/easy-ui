---
"@easypost/easy-ui": minor
---

feat(Chart): add a chart set built on Apache ECharts

- `TimeseriesChart`, `BarChart`, `DonutChart`, `Heatmap`, `Histogram` and `ChoroplethMap` draw on canvas through `Chart`, a low-level ECharts wrapper. Maps take GeoJSON from the app; Easy UI ships no geometry.
- `StatTile`, `Sparkline`, `ProportionBar` and `InlineBar` are plain HTML and SVG, cheap enough to render in table cells.
- `ChartLegend` and `useChartLegend()` let a legend highlight and hide series. `foldSlices()` and `foldSeries()` fold the tail into "Other".
- `echarts@^6` is a new optional peer dependency. Install it only if you use the canvas charts.
- Chart colors and type are `--ezui-c-chart-*` component tokens read at runtime. Set them on any ancestor to restyle the charts inside it.
- Canvas charts skip animation under `prefers-reduced-motion`, and every chart renders on the server.
- Canvas charts render their data as a visually hidden `ChartDataTable` for screen readers, and `showDataTable` shows it in place of the chart.
- Every chart takes `error` and `onRetry` for a failed load, and `onPress` for drill-down. Charts with the same `group` share a crosshair and tooltip.
- `TimeseriesChart` series take `comparison: true` for a dashed prior-period or target line, and `ChartLegend.Item` takes `swatch="dashed"` to match.
