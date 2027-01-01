import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./test.ts";

const routes = readFileSync("tests/baseline/routes.txt", "utf8").split("\n");
const pages = [...routes.filter((route) => route.endsWith("/")), "/nope/"];
const REPORT = "/parks/highland-recreation-complex/2026-02-15/";

/** The elements with a low contrast. The colors of the map tiles are not known, so the map is not in the check. */
async function lowContrast(page: Page) {
  const { violations, passes } = await new AxeBuilder({ page })
    .withRules(["color-contrast"])
    .exclude(".leaflet-container")
    .analyze();
  expect(passes, "the rule found text").toHaveLength(1);
  return violations.flatMap(({ nodes }) => nodes.map(({ html, failureSummary }) => `${html}\n${failureSummary}`));
}

const openFilter = (page: Page) => page.getByRole("button", { name: "Filter", exact: true }).click();

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`contrast in ${colorScheme} mode`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: "reduce" } });

    test("is sufficient on all pages", async ({ page }) => {
      // In this week the alert with a recent report is visible
      await page.clock.setFixedTime(new Date("2026-02-20T12:00:00-05:00"));
      for (const path of pages) {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        expect.soft(await lowContrast(page), path).toEqual([]);
      }
    });

    test("is sufficient in the open sheets", async ({ page }) => {
      await page.goto("/parks/");
      await openFilter(page);
      await expect(page.getByRole("dialog", { name: "Find Your Perfect Park" })).toBeVisible();
      expect.soft(await lowContrast(page), "filter panel").toEqual([]);
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Highland Recreation Complex" }).click();
      await expect(page.getByRole("dialog", { name: "Highland Recreation Complex" })).toBeVisible();
      expect.soft(await lowContrast(page), "park preview").toEqual([]);
    });
  });
}

test("uses the surface color of each mode", async ({ page }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/kit/");
  expect(await background()).toBe("rgb(255, 248, 248)");
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await background()).toBe("rgb(26, 17, 19)");
});

test("loads the fonts of the guide", async ({ page }) => {
  const loaded = new Set<string>();
  for (const path of ["/", "/parks/highland-recreation-complex/"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts]
        .filter(({ status }) => status === "loaded")
        .map(({ family, weight, style }) => `${family.replaceAll('"', "")} ${weight} ${style}`);
    });
    for (const font of fonts) loaded.add(font);
  }
  expect([...loaded].sort()).toEqual([
    "Cormorant 600 italic",
    "Cormorant 600 normal",
    "Lato 400 normal",
    "Lato 700 normal",
    "Source Code Pro 500 normal",
  ]);
});

test("uses the fonts of the guide", async ({ page }) => {
  await page.goto(REPORT);
  const main = page.getByRole("main");
  for (const [element, font] of [
    [main.getByRole("heading", { level: 1 }), "Cormorant"],
    [page.locator("body"), "Lato"],
    [main.locator("time"), "Source Code Pro"],
  ] as const) {
    const family = await element.evaluate((node) => getComputedStyle(node).fontFamily);
    expect(family.split(",")[0]!.replaceAll('"', "")).toBe(font);
  }
});

test("sends no request to a different host", async ({ page }) => {
  const hosts = new Set<string>();
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && !url.hostname.endsWith(".tile.openstreetmap.org")) hosts.add(url.host);
  });
  for (const path of pages) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
  }
  expect([...hosts]).toEqual(["localhost:4321"]);
});

test("moves the filter panel only when the visitor permits motion", async ({ page }) => {
  const panel = page.getByRole("dialog", { name: "Find Your Perfect Park" });
  const animations = () => panel.evaluate((element) => element.getAnimations().length);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/parks/");
  await openFilter(page);
  expect(await animations()).toBe(0);

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openFilter(page);
  expect(await animations()).toBe(1);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`has a focus ring with two colors on the map in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/parks/");
    for (const control of [
      page.getByRole("button", { name: "Filter", exact: true }),
      page.locator(".custom-cluster-icon").first(),
      page.getByRole("button", { name: "Highland Recreation Complex" }),
      page.getByRole("button", { name: "Zoom in" }),
    ]) {
      await control.focus();
      await expect(control).toHaveCSS("outline-color", "rgb(95, 8, 47)");
      await expect(control).toHaveCSS("box-shadow", "rgb(234, 242, 215) 0px 0px 0px 2px");
    }
  });
}

test("shows the focus ring above the mark of the current page", async ({ page }) => {
  await page.goto("/parks/");
  const blog = page.getByRole("banner").getByRole("link", { name: "Blog" });
  const box = (await blog.boundingBox())!;
  const pixel = (x: number) =>
    page.screenshot({ clip: { x, y: Math.round(box.y + box.height / 2), width: 1, height: 1 } });
  const isRingOnBothSides = async () =>
    (await pixel(Math.round(box.x) - 3)).equals(await pixel(Math.round(box.x + box.width) + 2));
  expect(await isRingOnBothSides(), "without the focus").toBe(false);
  await blog.focus();
  await expect.poll(isRingOnBothSides).toBe(true);
});

test("gives a card with a link a shadow only on hover", async ({ page }) => {
  await page.goto("/blog/");
  const card = page.getByRole("article").first();
  await expect(card).toHaveCSS("box-shadow", "none");
  await card.hover();
  await expect(card).not.toHaveCSS("box-shadow", "none");
});
