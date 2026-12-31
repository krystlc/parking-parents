import { expect, it } from "vitest";
import { createClusterIndex, toFeature } from "../../src/lib/clusters.ts";
import { parks } from "./baseline-parks.ts";

it.each([
  [5, [5]],
  [8, [3, 1, 1]],
  [12, [1, 1, 1, 1, 1]],
])("gives the baseline clusters at zoom %i", (zoom, expected) => {
  const counts = createClusterIndex(parks)
    .getClusters([-84, 27, -81, 29], zoom)
    .map(({ properties }) => ("point_count" in properties ? properties.point_count : 1));
  expect(counts.sort((a, b) => b - a)).toEqual(expected);
});

it("puts the longitude before the latitude", () => {
  expect(toFeature(parks[0]!).geometry.coordinates).toEqual([-82.2853778, 28.1422896]);
});
