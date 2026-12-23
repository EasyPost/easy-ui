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

/**
 * The 30 days before `labelsPurchased`, with timestamps shifted onto the
 * current period so the two line up.
 */
export const labelsPurchasedPrior: TimeseriesSeries = {
  name: "Prior 30 days",
  comparison: true,
  data: buildPoints({
    seed: 47,
    base: 8600,
    count: 30,
    step: DAY,
    end: TODAY,
    weekendDip: 0.5,
    trend: 0.1,
  }),
};

/** Days in transit for 2,000 shipments: mostly 2–4, with a long tail. */
export const transitDays: number[] = (() => {
  const rand = random(53);
  return Array.from({ length: 2000 }, () => {
    // A rough log-normal: the sum of uniforms is near normal.
    const normal = (rand() + rand() + rand() + rand() - 2) * 1.2;
    return Math.round(Math.exp(1.1 + normal * 0.42) * 10) / 10;
  });
})();

export function percentile(values: number[], p: number) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}

const STATE_WEIGHTS: Record<string, number> = {
  California: 18.4,
  Texas: 13,
  Florida: 10.9,
  "New York": 10.2,
  Pennsylvania: 6.1,
  Illinois: 6.4,
  Ohio: 5.6,
  Georgia: 5.5,
  "North Carolina": 5.3,
  Michigan: 4.6,
  "New Jersey": 4.8,
  Virginia: 4.3,
  Washington: 4.4,
  Arizona: 3.9,
  Massachusetts: 3.6,
  Tennessee: 3.5,
  Indiana: 3.2,
  Missouri: 2.9,
  Maryland: 3,
  Wisconsin: 2.7,
  Colorado: 3.1,
  Minnesota: 2.7,
  "South Carolina": 2.6,
  Alabama: 2.1,
  Louisiana: 1.9,
  Kentucky: 1.9,
  Oregon: 2.2,
  Oklahoma: 1.6,
  Connecticut: 1.5,
  Utah: 1.9,
  Iowa: 1.3,
  Nevada: 1.7,
  Arkansas: 1.1,
  Mississippi: 0.9,
  Kansas: 1.1,
  "New Mexico": 0.8,
  Nebraska: 0.8,
  Idaho: 0.9,
  "West Virginia": 0.6,
  Hawaii: 0.6,
  "New Hampshire": 0.6,
  Maine: 0.5,
  Montana: 0.4,
  "Rhode Island": 0.4,
  Delaware: 0.4,
  "South Dakota": 0.3,
  "North Dakota": 0.3,
  Alaska: 0.3,
  Vermont: 0.2,
  Wyoming: 0.2,
  "District of Columbia": 0.3,
};

/** Shipments by US state. Names match `us-atlas`. */
export const stateShipments = Object.entries(STATE_WEIGHTS).map(
  ([name, weight]) => ({ name, value: Math.round(weight * 1000) }),
);

/** Shipments by destination country. Names match `world-atlas`. */
export const countryShipments = [
  { name: "United States of America", value: 182400 },
  { name: "Canada", value: 21500 },
  { name: "United Kingdom", value: 9900 },
  { name: "Australia", value: 6400 },
  { name: "Germany", value: 6000 },
  { name: "Mexico", value: 4300 },
  { name: "Japan", value: 2900 },
  { name: "Netherlands", value: 2100 },
  { name: "France", value: 1900 },
  { name: "South Korea", value: 1200 },
  { name: "Brazil", value: 900 },
  { name: "India", value: 800 },
  { name: "Spain", value: 700 },
  { name: "Italy", value: 650 },
  { name: "Sweden", value: 400 },
  { name: "New Zealand", value: 380 },
  { name: "Ireland", value: 350 },
  { name: "Singapore", value: 300 },
];
