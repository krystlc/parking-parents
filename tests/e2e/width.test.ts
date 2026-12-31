import { readFileSync } from "node:fs";
import { expect, test } from "./test.ts";

const routes = readFileSync("tests/baseline/routes.txt", "utf8").split("\n");
const pages = [...routes.filter((route) => route.endsWith("/")), "/nope/"];

for (const width of [320, 390]) {
  test(`has no page that is wider than a screen of ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of pages) {
      await page.goto(path);
      // The report age and the Save button come from scripts
      await page.waitForLoadState("networkidle");
      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect.soft(pageWidth, path).toBeLessThanOrEqual(width);
    }
  });
}
