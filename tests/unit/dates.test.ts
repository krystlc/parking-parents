import { expect, it } from "vitest";
import { isRecent, reportAge, shortDate } from "../../src/lib/dates.ts";

// The time zone comes from `TZ`. `pnpm test` runs this file with two values.

it("gives the age at the time of the visit", () => {
  expect(reportAge("2026-02-22", new Date(2026, 4, 22))).toBe("3 months");
});

it("is recent for 7 days", () => {
  expect(isRecent("2026-02-15", new Date(2026, 1, 15))).toBe(true);
  expect(isRecent("2026-02-15", new Date(2026, 1, 22, 23, 59))).toBe(true);
  expect(isRecent("2026-02-15", new Date(2026, 1, 23, 0, 0))).toBe(false);
});

it("shows the date of the content file", () => {
  expect(shortDate("2026-02-15")).toBe("02/15/2026");
});
