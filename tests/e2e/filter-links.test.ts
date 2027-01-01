import type { Page } from "@playwright/test";
import { expect, test } from "./test.ts";

const cards = (page: Page) => page.getByRole("region", { name: "Find Your Perfect Park" }).getByRole("article");
const pins = (page: Page) => page.locator("img.leaflet-marker-icon");
/** The newsletter form of the home page also has an element with this role. */
const status = (page: Page) => page.getByRole("status").filter({ hasText: "parks" });
const city = (page: Page) => page.getByRole("combobox", { name: "City" });
/** The label takes the click, because the input in it is only for the keyboard and for screen readers. */
const choose = (page: Page, label: string) => page.locator("[data-park-filter] label", { hasText: label }).click();
const hrefs = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((all) => all.map((link) => link.getAttribute("href")!));

test.describe("the two pages", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  for (const [query, count] of [
    ["", 5],
    ["?c=Tampa", 3],
    ["?c=Tampa&r=true", 2],
    ["?f=true&s=true", 4],
    ["?r=true&t=paved", 4],
    ["?t=rubber", 0],
    ["?q=HIGHLAND", 1],
    ["?q=park&c=Tampa&f=true", 2],
  ] as const) {
    test(`give the same parks for "${query}"`, async ({ page }) => {
      await page.goto(`/${query}`);
      await expect(status(page)).toHaveText(`${count} of 5 parks`);
      const names = await cards(page).getByRole("heading").allTextContents();
      expect(names).toHaveLength(count);

      await page.goto(`/parks/${query}`);
      await expect(status(page)).toHaveText(`${count} of 5 parks`);
      await expect(pins(page)).toHaveCount(count);
      await expect(page.locator(".custom-cluster-icon")).toHaveCount(0);
      const alts = await pins(page).evaluateAll((all) => all.map((image) => (image as HTMLImageElement).alt));
      expect(alts.sort()).toEqual(names.sort());
    });
  }

  test("ignore the same incorrect values", async ({ page }) => {
    for (const path of ["/", "/parks/"]) {
      await page.goto(`${path}?c=Lutz&f=1&t=grass`);
      await expect(status(page)).toHaveText("5 of 5 parks");
      await expect(page).toHaveURL(path);
      await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
    }
  });
});

test.describe("links", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("from the home page to the map have the filters, and no other link has them", async ({ page }) => {
    await page.goto("/");
    const before = await hrefs(page, "a[href]");
    await choose(page, "Tampa");
    await choose(page, "Restrooms");
    for (const link of [
      page.getByRole("banner").getByRole("link", { name: "Parks", exact: true }),
      page.getByRole("link", { name: "Find a Park" }),
      page.getByRole("link", { name: "Open the map" }),
      page.getByRole("contentinfo").getByRole("link", { name: "Parks", exact: true }),
    ]) {
      await expect(link).toHaveAttribute("href", "/parks/?c=Tampa&r=true");
    }
    expect(await hrefs(page, "a[href]")).toEqual(
      before.map((href) => (href === "/parks/" ? "/parks/?c=Tampa&r=true" : href)),
    );
  });

  test("open the map with the filters in a new tab", async ({ page, context }) => {
    await page.goto("/");
    await choose(page, "Tampa");
    const opened = context.waitForEvent("page");
    await page.getByRole("link", { name: "Open the map" }).click({ modifiers: ["ControlOrMeta"] });
    const tab = await opened;
    await expect(status(tab)).toHaveText("3 of 5 parks");
    await expect(city(tab)).toHaveValue("Tampa");
  });

  test("from the map to the home page have the filters", async ({ page }) => {
    await page.goto("/parks/?c=Tampa");
    await page.getByRole("radio", { name: "Paved Paths" }).check();
    await page.getByRole("banner").getByRole("link", { name: "Parking Parents" }).click();
    await expect(page).toHaveURL("/?c=Tampa&t=paved");
    await expect(page.getByRole("radio", { name: "Tampa" })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: "Paved Paths (Stroller friendly)" })).toBeChecked();
  });

  test("from the map to other pages and other sites do not change", async ({ page }) => {
    await page.goto("/parks/");
    await expect(pins(page)).toHaveCount(5);
    const before = await hrefs(page, "a[href]");
    expect(before.filter((href) => href.startsWith("https://"))).toHaveLength(2);
    await page.getByRole("checkbox", { name: "Restrooms" }).check();
    await expect(page).toHaveURL("/parks/?r=true");
    expect(await hrefs(page, "a[href]")).toEqual(before.map((href) => (href === "/" ? "/?r=true" : href)));
  });

  test("keep the filters of each page for Back and Forward", async ({ page }) => {
    await page.goto("/");
    await choose(page, "Tampa");
    await page.getByRole("link", { name: "Open the map" }).click();
    await page.getByRole("checkbox", { name: "Restrooms" }).check();
    await expect(status(page)).toHaveText("2 of 5 parks");
    await page.goBack();
    await expect(page).toHaveURL("/?c=Tampa");
    await expect(status(page)).toHaveText("3 of 5 parks");
    await expect(page.getByRole("radio", { name: "Tampa" })).toBeChecked();
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
    await page.goForward();
    await expect(status(page)).toHaveText("2 of 5 parks");
    await expect(city(page)).toHaveValue("Tampa");
    await expect(page.getByRole("checkbox", { name: "Restrooms" })).toBeChecked();
  });
});

test("has a canonical link without filters", async ({ request }) => {
  for (const path of ["/", "/parks/"]) {
    const html = await (await request.get(`${path}?c=Tampa`)).text();
    expect(html.match(/<link rel="canonical"[^>]*>/)?.[0]).toContain(`href="https://parkingparents.com${path}"`);
  }
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("?c=");
});
