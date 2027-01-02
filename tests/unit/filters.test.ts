import { describe, expect, it } from "vitest";
import { DEFAULT_FILTERS, filterNames, filterQuery, isInArea, matchesFilters, parseFilters } from "../../src/lib/filters.ts";
import { parks } from "./baseline-parks.ts";

const CITIES = ["Largo", "Tampa", "Thonotosassa"];

const find = (change: Partial<typeof DEFAULT_FILTERS>) =>
  parks.filter((park) => matchesFilters(park, { ...DEFAULT_FILTERS, ...change })).map((park) => park.slug);

describe("filters", () => {
  it("gives all parks without an active filter", () => {
    expect(find({})).toHaveLength(5);
  });

  it.each(["highland", "HIGHLAND", "400 highland"])("finds the text %s in the name or street", (q) => {
    expect(find({ q })).toEqual(["highland-recreation-complex"]);
  });

  it("uses all active filters", () => {
    const result = find({ f: true, s: true });
    expect(result).toHaveLength(4);
    expect(result).not.toContain("flatwoods-park");
    expect(find({ f: true, q: "flatwoods" })).toEqual([]);
  });

  it("filters by surface", () => {
    expect(find({ t: "rubber" })).toEqual([]);
    expect(find({ t: "paved" })).toHaveLength(5);
  });

  it.each(["  highland ", "highland \n recreation", "\thighland  recreation\n"])("ignores the extra white space of %j", (q) => {
    expect(find({ q })).toEqual(["highland-recreation-complex"]);
  });

  it("has no filter with only spaces", () => {
    const filters = { ...DEFAULT_FILTERS, q: " \n " };
    expect(find(filters)).toHaveLength(5);
    expect(filterQuery(filters)).toBe("");
    expect(filterNames(filters)).toEqual([]);
    expect(parseFilters("q=+%0A+", CITIES)).toEqual(DEFAULT_FILTERS);
  });

  it("filters by city", () => {
    expect(find({ c: "Tampa" })).toEqual(["cross-creek-park", "flatwoods-park", "julian-b-lane-park"]);
    const near = parks.map((park) => ({ ...park, city: "Tampa Heights" }));
    expect(near.filter((park) => matchesFilters(park, { ...DEFAULT_FILTERS, c: "Tampa" }))).toEqual([]);
  });

  it("filters by restrooms", () => {
    expect(find({ r: true })).not.toContain("cross-creek-park");
    expect(find({ r: true })).toHaveLength(4);
    expect(find({ c: "Tampa", r: true })).toEqual(["flatwoods-park", "julian-b-lane-park"]);
  });

  it("names the active filters", () => {
    expect(filterNames(DEFAULT_FILTERS)).toEqual([]);
    expect(filterNames({ q: "park", c: "Tampa", f: true, s: false, r: true, t: "rubber" })).toEqual([
      "Tampa",
      "Fully Fenced-In",
      "Restrooms",
      "Rubber Flooring",
      "Search: park",
    ]);
  });
});

describe("filters in the URL", () => {
  it("reads an old link", () => {
    expect(parseFilters("?q=&f=true&s=false&r=false&sw=false&st=false", CITIES)).toEqual({ ...DEFAULT_FILTERS, f: true });
  });

  it("ignores incorrect values and uses the first text", () => {
    expect(parseFilters("f=1&t=lava&q=a&q=b", CITIES)).toEqual({ ...DEFAULT_FILTERS, q: "a" });
  });

  it.each(["c=Lutz", "c=tampa", "c=Tampa+Heights", "c=", "t=grass", "r=1"])("ignores %s", (query) => {
    expect(parseFilters(query, CITIES)).toEqual(DEFAULT_FILTERS);
  });

  it("reads the city and the restrooms", () => {
    expect(parseFilters("?c=Tampa&r=true", CITIES)).toEqual({ ...DEFAULT_FILTERS, c: "Tampa", r: true });
  });

  it("writes only active filters", () => {
    expect(filterQuery(DEFAULT_FILTERS)).toBe("");
    expect(filterQuery({ ...DEFAULT_FILTERS, t: "paved" })).toBe("?t=paved");
  });

  it("reads the values that it writes", () => {
    const filters = { q: "a & b=c", c: "Tampa", f: true, s: true, r: true, t: "woodchips" } as const;
    expect(parseFilters(filterQuery(filters), CITIES)).toEqual(filters);
  });
});

describe("area", () => {
  const area = { south: 28.0, west: -82.4, north: 28.2, east: -82.2 };

  it("gives the parks in the area", () => {
    expect(parks.filter((park) => isInArea(park.coordinates, area)).map((park) => park.slug)).toEqual([
      "branchton-park",
      "cross-creek-park",
      "flatwoods-park",
    ]);
  });

  it("includes the edge", () => {
    expect(isInArea([28.0, -82.4], area)).toBe(true);
    expect(isInArea([28.2, -82.2], area)).toBe(true);
    expect(isInArea([27.9999, -82.4], area)).toBe(false);
  });
});
