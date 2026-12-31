import { describe, expect, it } from "vitest";
import { DEFAULT_FILTERS, filterQuery, isInArea, matchesFilters, parseFilters } from "../../src/lib/filters.ts";
import { parks } from "./baseline-parks.ts";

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
});

describe("filters in the URL", () => {
  it("reads an old link", () => {
    expect(parseFilters("?q=&f=true&s=false&r=false&sw=false&st=false")).toEqual({ ...DEFAULT_FILTERS, f: true });
  });

  it("ignores incorrect values and uses the first text", () => {
    expect(parseFilters("f=1&t=lava&q=a&q=b")).toEqual({ ...DEFAULT_FILTERS, q: "a" });
  });

  it("writes only active filters", () => {
    expect(filterQuery(DEFAULT_FILTERS)).toBe("");
    expect(filterQuery({ ...DEFAULT_FILTERS, t: "paved" })).toBe("?t=paved");
  });

  it("reads the values that it writes", () => {
    const filters = { q: "a & b=c", f: true, s: true, t: "woodchips" } as const;
    expect(parseFilters(filterQuery(filters))).toEqual(filters);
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
