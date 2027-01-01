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

test("shows the full breadcrumb of a report on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/parks/highland-recreation-complex/2026-02-15/");
  await page.evaluate(() => document.fonts.ready);
  const links = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link");
  const cut = await links.evaluateAll((all) =>
    all.filter((link) => link.scrollWidth > link.clientWidth).map((link) => link.textContent!.trim()),
  );
  await expect(links).toHaveCount(3);
  expect(cut).toEqual([]);
});

for (const width of [320, 768]) {
  test(`keeps the distance of a park on one line, away from the name, at ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of pages.filter((route) => /^\/parks\/[^/]+\/$/.test(route))) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const badges = await page.getByText("km away").evaluateAll((all) =>
        all.map((badge) => {
          const name = document.createRange();
          name.selectNodeContents(badge.closest("a")!.firstElementChild!.firstChild!);
          const { left, top, bottom } = badge.getBoundingClientRect();
          const beside = [...name.getClientRects()].filter((line) => line.bottom > top && line.top < bottom);
          const text = document.createRange();
          text.selectNodeContents(badge);
          return {
            lines: new Set([...text.getClientRects()].map((line) => Math.round(line.top))).size,
            space: Math.min(...beside.map((line) => left - line.right)),
          };
        }),
      );
      expect(badges, path).toHaveLength(3);
      for (const { lines, space } of badges) {
        expect.soft(lines, path).toBe(1);
        expect.soft(space, path).toBeGreaterThanOrEqual(16);
      }
    }
  });
}

for (const width of [320, 390, 768, 1024, 1440]) {
  for (const text of ["100%", "200%"]) {
    test(`has no page that is wider than ${width} pixels with a text size of ${text}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const path of pages) {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        await page.addStyleTag({ content: `html { font-size: ${text} }` });
        // On the map page, the body hides its overflow
        const pageWidth = await page.evaluate(() =>
          Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
        );
        expect.soft(pageWidth, path).toBeLessThanOrEqual(width);
      }
    });
  }
}

for (const width of [320, 1024]) {
  test(`shows the full city names with large text at ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    await page.evaluate(() => document.fonts.ready);
    const labels = page.getByRole("group", { name: "City" }).locator("label");
    await expect(labels).toHaveCount(4);
    for (const label of await labels.all()) {
      // The selected city also has a check mark
      await label.click();
      const hidden = await label.evaluate((element) => element.scrollWidth - element.clientWidth);
      expect.soft(hidden, (await label.textContent())!.trim()).toBeLessThanOrEqual(0);
    }
  });
}
