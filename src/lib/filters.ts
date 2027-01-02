import { z } from "zod";
import type { Coordinates } from "./geo.ts";
import type { TerrainType } from "./terrain.ts";

/** The park data that the map page needs. */
export interface MapPark {
  slug: string;
  title: string;
  description: string;
  street: string;
  city: string;
  fenced: boolean;
  shade: boolean;
  restrooms: boolean;
  terrain: TerrainType[];
  coordinates: Coordinates;
}

export interface Area {
  south: number;
  west: number;
  north: number;
  east: number;
}

/** The filters for a fact that a park has or does not have. `name` is the key in the query string. */
export const FLAGS = [
  { label: "Fully Fenced-In", name: "f", fact: "fenced" },
  { label: "Shaded Play Area", name: "s", fact: "shade" },
  { label: "Restrooms", name: "r", fact: "restrooms" },
] as const;

/** The surfaces that have a control. The filter permits no other surface, so it cannot hide parks without a control. */
export const SURFACES = [
  { label: "Paved Paths (Stroller friendly)", value: "paved" },
  { label: "Rubber Flooring", value: "rubber" },
  { label: "Wood Chips", value: "woodchips" },
] as const satisfies { label: string; value: TerrainType }[];

const flag = z
  .literal("true")
  .transform(() => true)
  .catch(false);

/** The keys are the names in the query string. An incorrect value is the same as no value. */
const filterSchema = z.object({
  q: z.string(), // Text in the name or street
  c: z.string().catch(""), // City
  f: flag, // Fenced
  s: flag, // Shade
  r: flag, // Restrooms
  t: z.enum(SURFACES.map(({ value }) => value)).optional().catch(undefined), // Surface
});

export type ParkFilters = z.infer<typeof filterSchema>;

export const DEFAULT_FILTERS: ParkFilters = { q: "", c: "", f: false, s: false, r: false, t: undefined };

/** The search text without white space at its ends, and with one space between its words. The home page does the same. */
const searchText = (text: string) => text.trim().replace(/\s+/g, " ");

/** The content decides which cities are correct values. */
export function parseFilters(query: string, cities: readonly string[]): ParkFilters {
  const params = new URLSearchParams(query);
  const city = params.get("c");
  // `get` gives the first value when a name is there more than one time
  return filterSchema.parse({
    q: searchText(params.get("q") ?? ""),
    c: cities.find((name) => name === city),
    f: params.get("f"),
    s: params.get("s"),
    r: params.get("r"),
    t: params.get("t"),
  });
}

/** The query string with only the active filters, or an empty text. */
export function filterQuery(filters: ParkFilters): string {
  const params = new URLSearchParams();
  const text = searchText(filters.q);
  if (text) params.set("q", text);
  if (filters.c) params.set("c", filters.c);
  for (const { name } of FLAGS) if (filters[name]) params.set(name, "true");
  if (filters.t) params.set("t", filters.t);
  const query = params.toString();
  return query && `?${query}`;
}

/** The names of the active filters, in the sequence of the home page. */
export const filterNames = ({ q, c, t, ...flags }: ParkFilters): string[] => [
  ...(c ? [c] : []),
  ...FLAGS.filter(({ name }) => flags[name]).map(({ label }) => label),
  ...SURFACES.filter(({ value }) => value === t).map(({ label }) => label),
  ...(searchText(q) ? [`Search: ${searchText(q)}`] : []),
];

export function matchesFilters(park: MapPark, filters: ParkFilters): boolean {
  const text = searchText(filters.q).toLowerCase();
  return (
    (!text || park.title.toLowerCase().includes(text) || park.street.toLowerCase().includes(text)) &&
    (!filters.c || park.city === filters.c) &&
    FLAGS.every(({ name, fact }) => !filters[name] || park[fact]) &&
    (!filters.t || park.terrain.includes(filters.t))
  );
}

/** A park on the edge is in the area. */
export function isInArea([latitude, longitude]: Coordinates, area: Area): boolean {
  return (
    latitude >= area.south && latitude <= area.north && longitude >= area.west && longitude <= area.east
  );
}
