import { z } from "zod";
import type { Coordinates } from "./geo.ts";
import { TERRAIN_TYPES, type TerrainType } from "./terrain.ts";

/** The park data that the map page needs. */
export interface MapPark {
  slug: string;
  title: string;
  description: string;
  street: string;
  fenced: boolean;
  shade: boolean;
  terrain: TerrainType[];
  coordinates: Coordinates;
}

export interface Area {
  south: number;
  west: number;
  north: number;
  east: number;
}

const flag = z
  .literal("true")
  .transform(() => true)
  .catch(false);

/** The keys are the names in the query string. An incorrect value is the same as no value. */
const filterSchema = z.object({
  q: z.string().catch(""), // Text in the name or street
  f: flag, // Fenced
  s: flag, // Shade
  t: z.enum(TERRAIN_TYPES).optional().catch(undefined), // Surface
});

export type ParkFilters = z.infer<typeof filterSchema>;

export const DEFAULT_FILTERS: ParkFilters = { q: "", f: false, s: false, t: undefined };

export function parseFilters(query: string): ParkFilters {
  const params = new URLSearchParams(query);
  // `get` gives the first value when a name is there more than one time
  return filterSchema.parse({
    q: params.get("q"),
    f: params.get("f"),
    s: params.get("s"),
    t: params.get("t"),
  });
}

/** The query string with only the active filters, or an empty text. */
export function filterQuery(filters: ParkFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.f) params.set("f", "true");
  if (filters.s) params.set("s", "true");
  if (filters.t) params.set("t", filters.t);
  const query = params.toString();
  return query && `?${query}`;
}

export function matchesFilters(park: MapPark, filters: ParkFilters): boolean {
  const text = filters.q.toLowerCase();
  return (
    (!text || park.title.toLowerCase().includes(text) || park.street.toLowerCase().includes(text)) &&
    (!filters.f || park.fenced) &&
    (!filters.s || park.shade) &&
    (!filters.t || park.terrain.includes(filters.t))
  );
}

/** A park on the edge is in the area. */
export function isInArea([latitude, longitude]: Coordinates, area: Area): boolean {
  return (
    latitude >= area.south && latitude <= area.north && longitude >= area.west && longitude <= area.east
  );
}
