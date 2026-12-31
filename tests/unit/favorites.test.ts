import { beforeEach, expect, it } from "vitest";
import { FAVORITES_KEY, favoriteId, readFavorites, toggleFavorite } from "../../src/lib/favorites.ts";

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => void values.set(key, value),
};
const isSaved = (slug: string) => readFavorites(storage).includes(favoriteId(slug));

beforeEach(() => values.clear());

it("reads a favorite from the old site", () => {
  values.set("park-scout-favorites", '["parks/parks/branchton-park/index.md"]');
  expect(isSaved("branchton-park")).toBe(true);
  expect(isSaved("flatwoods-park")).toBe(false);
});

it("saves and removes a park, and keeps the others", () => {
  toggleFavorite(storage, "flatwoods-park");
  expect(toggleFavorite(storage, "branchton-park")).toBe(true);
  expect(isSaved("branchton-park")).toBe(true);
  expect(toggleFavorite(storage, "branchton-park")).toBe(false);
  expect(values.get(FAVORITES_KEY)).toBe('["parks/parks/flatwoods-park/index.md"]');
});

it.each(["{", "null", '{"a":1}', '"text"', "5"])("accepts the damaged value %s", (value) => {
  values.set(FAVORITES_KEY, value);
  expect(readFavorites(storage)).toEqual([]);
  expect(toggleFavorite(storage, "branchton-park")).toBe(true);
});
