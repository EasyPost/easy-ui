---
"@easypost/easy-ui": minor
---

feat(Chart): add a chart set built on Apache ECharts

- `TimeseriesChart`, `BarChart`, `DonutChart` and `Heatmap` draw on canvas through `Chart`, a low-level ECharts wrapper.
- `StatTile`, `Sparkline`, `ProportionBar` and `InlineBar` are plain HTML and SVG, cheap enough to render in table cells.
- `ChartLegend` and `useChartLegend()` let a legend highlight and hide series. `foldSlices()` and `foldSeries()` fold the tail into "Other".
- `echarts@^6` is a new optional peer dependency. Install it only if you use the canvas charts.
- Chart colors and type are `--ezui-c-chart-*` component tokens read at runtime. Set them on any ancestor to restyle the charts inside it.
- Canvas charts skip animation under `prefers-reduced-motion`, and every chart renders on the server.
