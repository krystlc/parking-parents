import { expect, it } from "vitest";
import { nearbyParks } from "../../src/lib/geo.ts";
import { parks } from "./baseline-parks.ts";

const entries = parks.map(({ slug, coordinates }) => ({ id: slug, data: { coordinates } }));

it.each([
  ["branchton-park", "cross-creek-park 3.7, flatwoods-park 3.8, julian-b-lane-park 27.6"],
  ["cross-creek-park", "branchton-park 3.7, flatwoods-park 4.9, julian-b-lane-park 26.9"],
  ["flatwoods-park", "branchton-park 3.8, cross-creek-park 4.9, julian-b-lane-park 23.9"],
  ["highland-recreation-complex", "julian-b-lane-park 30.2, flatwoods-park 50.7, cross-creek-park 51.7"],
  ["julian-b-lane-park", "flatwoods-park 23.9, cross-creek-park 26.9, branchton-park 27.6"],
])("gives the baseline distances for %s", (slug, expected) => {
  const current = entries.find((entry) => entry.id === slug)!;
  const nearby = nearbyParks(current, entries).map(({ park, distance }) => `${park.id} ${distance.toFixed(1)}`);
  expect(nearby.join(", ")).toBe(expected);
});
