import { describe, expect, it } from "vitest";
import { parkSchema, reportSchema } from "../../src/lib/schemas.ts";

const park = {
  title: "Test Park",
  description: "A park with a description that is long enough for the rule.",
  address: { street: "1 Test St" },
  coordinates: [28, -82],
  terrain: ["paved"],
};
const report = { title: "Test report", description: "Short.", date: "2026-02-15", vibe: ["Quiet"] };

const errorPaths = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((issue) => issue.path[0]);

describe("park rules", () => {
  it("rejects a description that is too short", () => {
    expect(errorPaths(parkSchema.safeParse({ ...park, description: "Nice." }))).toEqual(["description"]);
  });

  it("rejects an unknown terrain", () => {
    expect(errorPaths(parkSchema.safeParse({ ...park, terrain: ["lava"] }))).toEqual(["terrain"]);
  });

  it.each([
    ["title", { title: "Park" }],
    ["title", { title: "P".repeat(61) }],
    ["description", { description: "d".repeat(161) }],
    ["address", { address: { street: "1 Test St", state: "Florida" } }],
    ["address", { address: {} }],
    ["coordinates", { coordinates: [28] }],
    ["parking", { parking: "valet" }],
    ["ageGroup", { ageGroup: ["adult"] }],
    ["featuredImage", { featuredImage: "photo.jpg" }],
  ])("rejects an incorrect %s", (field, change) => {
    expect(errorPaths(parkSchema.safeParse({ ...park, ...change }))).toEqual([field]);
  });

  it("gives the default values", () => {
    const data = parkSchema.parse(park);
    expect(data.address).toMatchObject({ city: "Tampa", state: "FL" });
    expect(data).toMatchObject({ fenced: false, strollerFriendly: true });
  });

  it("does not invent a parking or age group value", () => {
    const data = parkSchema.parse(park);
    expect(data.parking).toBeUndefined();
    expect(data.ageGroup).toBeUndefined();
  });

  it("changes a zip number to text", () => {
    expect(parkSchema.parse({ ...park, address: { street: "x", zip: 33592 } }).address.zip).toBe("33592");
  });
});

describe("report rules", () => {
  it.each(["20260215", "2026-02-15", new Date("2026-02-15")])("accepts the date %s", (date) => {
    expect(reportSchema.parse({ ...report, date }).date).toBe("2026-02-15");
  });

  it.each(["2026-02-30", "20260230", "Feb 15", "2026-2-15"])("rejects the date %s", (date) => {
    expect(errorPaths(reportSchema.safeParse({ ...report, date }))).toEqual(["date"]);
  });

  it.each([
    ["title", { title: "Hey" }],
    ["title", { title: "t".repeat(71) }],
    ["description", { description: "d".repeat(161) }],
    ["vibe", { vibe: [] }],
  ])("rejects an incorrect %s", (field, change) => {
    expect(errorPaths(reportSchema.safeParse({ ...report, ...change }))).toEqual([field]);
  });

  it("uses Pops as the default author", () => {
    expect(reportSchema.parse(report).author).toBe("Pops");
  });
});
