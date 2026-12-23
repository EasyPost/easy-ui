// Story-only geometry. Easy UI ships no map data; apps bring their own.
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import usStates from "us-atlas/states-albers-10m.json";
import worldCountries from "world-atlas/countries-110m.json";
import type { ChoroplethGeoJSON } from "./ChoroplethMap";

function toGeoJson(topology: unknown, object: string) {
  const t = topology as Topology<Record<string, GeometryCollection>>;
  return feature(t, t.objects[object]) as unknown as ChoroplethGeoJSON;
}

/** US states, pre-projected with Alaska and Hawaii inset (draw `projected`). */
export const usStatesGeoJson: ChoroplethGeoJSON = toGeoJson(usStates, "states");

type Ring = [number, number][];

/**
 * Pins the far-east tips of rings that wrap past 180° (Russia, Fiji) to the
 * edge, so a flat projection doesn't draw them across the whole map.
 */
function clampRing(ring: Ring): Ring {
  const wraps =
    ring.some(([lon]) => lon > 170) && ring.some(([lon]) => lon < -170);
  return wraps ? ring.map(([lon, lat]) => [lon < 0 ? 180 : lon, lat]) : ring;
}

function clampGeometry(geometry: unknown) {
  const g = geometry as { type: string; coordinates: unknown };
  if (g.type === "Polygon") {
    return { ...g, coordinates: (g.coordinates as Ring[]).map(clampRing) };
  }
  if (g.type === "MultiPolygon") {
    return {
      ...g,
      coordinates: (g.coordinates as Ring[][]).map((p) => p.map(clampRing)),
    };
  }
  return g;
}

/** World countries in longitude and latitude, without Antarctica. */
export const worldGeoJson: ChoroplethGeoJSON = (() => {
  const geo = toGeoJson(worldCountries, "countries");
  return {
    ...geo,
    features: geo.features
      .filter((f) => f.properties?.name !== "Antarctica")
      .map((f) => ({ ...f, geometry: clampGeometry(f.geometry) })),
  };
})();
