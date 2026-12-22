import type { TimeseriesPoint, TimeseriesSeries } from "./TimeseriesChart";

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;

// A fixed "now" keeps stories and Chromatic snapshots stable.
export const NOW = Date.UTC(2026, 11, 22, 15, 0, 0);
export const TODAY = Date.UTC(2026, 11, 22);

/** Small seeded PRNG so sample data is the same on every render. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type BuildOptions = {
  seed: number;
  count: number;
  step: number;
  end?: number;
  base: number;
  /** Relative noise, 0–1. */
  noise?: number;
  /** Relative weekly dip on weekends for daily data, 0–1. */
  weekendDip?: number;
  /** Relative daily wave for hourly data, 0–1. */
  dailyWave?: number;
  trend?: number;
  round?: boolean;
};

export function buildPoints({
  seed,
  count,
  step,
  end = NOW,
  base,
  noise = 0.12,
  weekendDip = 0,
  dailyWave = 0,
  trend = 0,
  round = true,
}: BuildOptions): TimeseriesPoint[] {
  const rand = random(seed);
  const start = end - (count - 1) * step;
  return Array.from({ length: count }, (_, i) => {
    const t = start + i * step;
    const date = new Date(t);
    const weekend = [0, 6].includes(date.getUTCDay()) ? 1 - weekendDip : 1;
    const wave =
      1 + dailyWave * Math.sin(((date.getUTCHours() - 9) / 24) * Math.PI * 2);
    const drift = 1 + trend * (i / count);
    const jitter = 1 + (rand() - 0.5) * 2 * noise;
    const value = base * weekend * wave * drift * jitter;
    return [t, round ? Math.round(value) : Math.round(value * 10) / 10];
  });
}

export const carrierVolume: TimeseriesSeries[] = [
  { name: "USPS", base: 4200, seed: 3 },
  { name: "UPS", base: 2600, seed: 7 },
  { name: "FedEx", base: 1900, seed: 11 },
  { name: "DHL Express", base: 900, seed: 13 },
  { name: "Canada Post", base: 450, seed: 17 },
].map(({ name, base, seed }) => ({
  name,
  data: buildPoints({
    seed,
    base,
    count: 21,
    step: DAY,
    end: TODAY,
    weekendDip: 0.55,
    trend: 0.15,
  }),
}));

export const apiRequests: TimeseriesSeries[] = [
  { name: "Shipments", base: 1800, seed: 5 },
  { name: "Trackers", base: 1100, seed: 9 },
  { name: "Addresses", base: 650, seed: 21 },
].map(({ name, base, seed }) => ({
  name,
  data: buildPoints({
    seed,
    base,
    count: 48,
    step: HOUR,
    dailyWave: 0.45,
    noise: 0.08,
  }),
}));

export const latency: TimeseriesSeries[] = [
  { name: "p50", base: 180, seed: 31, color: "categorical.1" },
  { name: "p95", base: 520, seed: 37, color: "categorical.2" },
  { name: "p99", base: 760, seed: 41, color: "categorical.4" },
].map(({ name, base, seed, color }) => ({
  name,
  color,
  data: buildPoints({
    seed,
    base,
    count: 72,
    step: HOUR,
    dailyWave: 0.25,
    noise: 0.18,
  }),
}));

export const labelsPurchased: TimeseriesSeries[] = [
  {
    name: "Labels purchased",
    color: "categorical.1",
    data: buildPoints({
      seed: 43,
      base: 9800,
      count: 30,
      step: DAY,
      end: TODAY,
      weekendDip: 0.5,
      trend: 0.2,
    }),
  },
];

/** Today's point is partial: the day isn't over yet. */
export const labelsPurchasedPartial: TimeseriesSeries[] = labelsPurchased.map(
  (series) => ({
    ...series,
    data: series.data.map(([t, v], i, all) =>
      i === all.length - 1 && v !== null ? [t, Math.round(v * 0.55)] : [t, v],
    ),
  }),
);

export const trackingStatus: TimeseriesSeries[] = [
  { name: "Delivered", base: 6200, seed: 51, color: "positive" },
  { name: "In transit", base: 3100, seed: 53, color: "neutral" },
  { name: "Delayed", base: 420, seed: 57, color: "warning" },
  { name: "Exception", base: 160, seed: 59, color: "negative" },
].map(({ name, base, seed, color }) => ({
  name,
  color,
  data: buildPoints({
    seed,
    base,
    count: 14,
    step: DAY,
    end: TODAY,
    weekendDip: 0.4,
  }),
}));

export function sumSeries(series: TimeseriesSeries) {
  return series.data.reduce((total, [, v]) => total + (v ?? 0), 0);
}

export function lastValue(series: TimeseriesSeries) {
  return series.data[series.data.length - 1]?.[1] ?? 0;
}
