import Supercluster from "supercluster";
import type { MapPark } from "./filters.ts";

export interface ParkPoint {
  slug: string;
  title: string;
}

/** GeoJSON has the longitude first. The content files have the latitude first. */
export function toFeature({ slug, title, coordinates: [latitude, longitude] }: MapPark) {
  return {
    type: "Feature" as const,
    properties: { slug, title },
    geometry: { type: "Point" as const, coordinates: [longitude, latitude] },
  };
}

export function createClusterIndex(parks: readonly MapPark[]) {
  return new Supercluster<ParkPoint, ParkPoint>({ radius: 60, maxZoom: 16 }).load(
    parks.map(toFeature),
  );
}
