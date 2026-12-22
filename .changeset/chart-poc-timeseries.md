---
"@easypost/easy-ui": minor
---

feat(Chart): add `Chart`, `TimeseriesChart` and `ChartLegend`, built on Apache ECharts

- `echarts@^6` is a new optional peer dependency. Install it only if you render charts.
- Chart colors are `--ezui-c-chart-*` component tokens, read at runtime, so themes restyle charts too.
- `useChartLegend()` lets a legend highlight and hide series on a chart.
