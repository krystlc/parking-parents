import type { Page } from "@playwright/test";
import { parks } from "./content.ts";
import { expect, test } from "./test.ts";

const PARKS = [
  ["Julian B Lane Riverfront Park", "/parks/julian-b-lane-park/"],
  ["Highland Recreation Complex", "/parks/highland-recreation-complex/"],
  ["Branchton Park", "/parks/branchton-park/"],
  ["Cross Creek Park", "/parks/cross-creek-park/"],
  ["Flatwoods Park", "/parks/flatwoods-park/"],
] as const;
const ALL = PARKS.map(([name]) => name);

const rail = (page: Page) => page.getByRole("region", { name: "Filters and counts" });
const grid = (page: Page) => page.getByRole("region", { name: "Find Your Perfect Park" });
const cards = (page: Page) => grid(page).getByRole("article");
const card = (page: Page, name: string) => cards(page).filter({ has: page.getByRole("heading", { name }) });
const visibleParks = (page: Page) => cards(page).getByRole("heading").allTextContents();
const status = (page: Page) => rail(page).getByRole("status");

/** The label takes the click, because the input in it is only for the keyboard and for screen readers. */
const choose = (page: Page, label: string) => rail(page).locator("label", { hasText: label }).click();

test.describe("rail", () => {
  for (const [width, part] of [
    [1024, 3],
    [1280, 4],
    [1440, 4],
  ] as const) {
    test(`is at the left of the home page at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const main = (await page.getByRole("main").boundingBox())!;
      expect(Math.abs(main.x - width / part)).toBeLessThanOrEqual(2);
      expect(main.y).toBe(0);
      let bottom = 0;
      for (const element of [page.getByRole("banner"), rail(page), page.getByRole("contentinfo")]) {
        const box = (await element.boundingBox())!;
        expect(box.x).toBe(0);
        expect(Math.abs(box.width - main.x)).toBeLessThanOrEqual(1);
        // The color of the rail has no hole
        expect(Math.abs(box.y - bottom)).toBeLessThanOrEqual(1);
        bottom = box.y + box.height;
      }
      expect(Math.abs(bottom - main.height)).toBeLessThanOrEqual(1);
    });
  }

  for (const width of [390, 768]) {
    test(`is above and below the content of the home page at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      let bottom = 0;
      for (const element of [page.getByRole("banner"), rail(page), page.getByRole("main"), page.getByRole("contentinfo")]) {
        const box = (await element.boundingBox())!;
        expect(box).toMatchObject({ x: 0, width });
        expect(box.y).toBeGreaterThanOrEqual(bottom - 1);
        bottom = box.y + box.height;
      }
    });
  }

  test("is not on the Kit page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/kit/");
    const header = (await page.getByRole("banner").boundingBox())!;
    expect(header.width).toBe(1440);
    expect((await page.getByRole("main").boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
  });
});

test("has the brand name as the first link of the header", async ({ page }) => {
  await page.goto("/kit/");
  const brand = page.getByRole("banner").getByRole("link").first();
  await expect(brand).toHaveAccessibleName(/^Parking Parents.*home$/);
  await expect(brand).toHaveAttribute("href", "/");
});

test("keeps the text of the hero", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByRole("main").locator("div", { has: page.getByRole("heading", { level: 1 }) }).last();
  await expect(hero.getByRole("heading")).toHaveText('Park trips without the "Are there restrooms?" panic.');
  await expect(hero.getByRole("paragraph")).toHaveText(
    "We're logging every fenced-in playground, stroller-friendly path, and clean changing table in Tampa, so you can actually enjoy the fresh air.",
  );
});

test("counts the parks, restrooms, reports and cities", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner").getByText("5 parks", { exact: true })).toBeVisible();
  for (const [label, count] of [
    ["Parks with restrooms", "4"],
    ["Field reports", "2"],
    ["Cities", "3"],
  ] as const) {
    const pair = rail(page).locator("dl > div").filter({ hasText: label });
    await expect(pair.getByRole("definition")).toHaveText(count);
  }
});

test.describe("blocks", () => {
  test("shows the park of the newest report", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-02-25T12:00:00-05:00"));
    await page.goto("/");
    const block = page.getByRole("article").filter({ hasText: "Newest field report" });
    for (const text of ["Energetic", "Chill", "4 days"]) await expect(block.getByText(text, { exact: true })).toBeVisible();
    const link = block.getByRole("link");
    await expect(link).toHaveText("Julian B Lane Riverfront Park");
    await expect(link).toHaveAttribute("href", "/parks/julian-b-lane-park/");
  });

  test("lists all parks, with the newest report first", async ({ page }) => {
    await page.goto("/");
    expect(await visibleParks(page)).toEqual(ALL);
    for (const [name, href] of PARKS) {
      await expect(card(page, name).getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }
  });

  test("opens a park with a click on any part of its card", async ({ page }) => {
    await page.goto("/");
    await card(page, "Flatwoods Park").click({ position: { x: 20, y: 100 } });
    await expect(page).toHaveURL("/parks/flatwoods-park/");
  });

  test("shows only the labels that the content has", async ({ page }) => {
    await page.goto("/");
    const label = (name: string, text: string) => card(page, name).getByText(text, { exact: true });
    for (const text of ["Free parking", "Fenced", "Shaded", "Restrooms"]) {
      await expect(label("Highland Recreation Complex", text)).toBeVisible();
    }
    for (const text of ["No shade", "Restrooms"]) await expect(label("Flatwoods Park", text)).toBeVisible();
    for (const text of ["Free parking", "Fenced"]) await expect(label("Flatwoods Park", text)).toHaveCount(0);
  });

  test("links to the latest articles", async ({ page }) => {
    await page.goto("/");
    const links = page.getByRole("region", { name: "Latest field reports" }).getByRole("link");
    expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")))).toEqual([
      "/blog/",
      "/parks/julian-b-lane-park/2026-02-22/",
      "/parks/highland-recreation-complex/2026-02-15/",
      "/kit/",
    ]);
  });
});

test.describe("filter", () => {
  test("shows the parks of a city that have all must-haves", async ({ page }) => {
    await page.goto("/");
    await expect(status(page)).toHaveText("5 of 5 parks");
    await choose(page, "Tampa");
    await expect(status(page)).toHaveText("3 of 5 parks");
    await expect(cards(page)).toHaveCount(3);
    await choose(page, "Restrooms");
    await expect(status(page)).toHaveText("2 of 5 parks");
    expect(await visibleParks(page)).toEqual(["Julian B Lane Riverfront Park", "Flatwoods Park"]);
    await choose(page, "Shaded Play Area");
    expect(await visibleParks(page)).toEqual(["Julian B Lane Riverfront Park"]);
    await expect(page).toHaveURL("/?c=Tampa&s=true&r=true");
  });

  test("shows no card when no park matches", async ({ page }) => {
    await page.goto("/");
    await choose(page, "Thonotosassa");
    expect(await visibleParks(page)).toEqual(["Branchton Park"]);
    await card(page, "Branchton Park").evaluate((element) => (element.dataset.city = "Lutz"));
    await rail(page).getByRole("radio", { name: "Thonotosassa" }).dispatchEvent("change");
    await expect(status(page)).toHaveText("0 of 5 parks");
    await expect(cards(page)).toHaveCount(0);
  });

  test("works with the keyboard", async ({ page }) => {
    await page.goto("/");
    const expectRing = async (input: ReturnType<Page["getByRole"]>) => {
      await expect(input).toBeFocused();
      const label = rail(page).locator("label", { has: input });
      await expect(label).toHaveCSS("outline-color", "rgb(157, 60, 94)");
      await expect(label).toHaveCSS("outline-width", "2px");
      await expect(label).toHaveCSS("outline-style", "solid");
    };
    await page.getByRole("banner").getByRole("link", { name: "the Kit" }).focus();
    await page.keyboard.press("Tab");
    await expectRing(page.getByRole("radio", { name: "All" }));
    await page.keyboard.press("ArrowDown");
    await expectRing(page.getByRole("radio", { name: "Largo" }));
    expect(await visibleParks(page)).toEqual(["Highland Recreation Complex"]);
    await page.keyboard.press("ArrowDown");
    await expectRing(page.getByRole("radio", { name: "Tampa" }));
    await expect(cards(page)).toHaveCount(3);
    for (const name of ["Fully Fenced-In", "Shaded Play Area", "Restrooms"]) {
      await page.keyboard.press("Tab");
      await expectRing(page.getByRole("checkbox", { name }));
    }
    await page.keyboard.press("Space");
    await expect(page.getByRole("checkbox", { name: "Restrooms" })).toBeChecked();
    await expect(cards(page)).toHaveCount(2);
  });

  test("is not on the page without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(cards(page)).toHaveCount(5);
    for (const name of ALL) await expect(card(page, name)).toBeVisible();
    await expect(page.getByRole("group", { name: "City" })).toHaveCount(0);
    await expect(page.getByText("5 of 5 parks")).toBeHidden();
    await expect(page.getByText("Parks with restrooms")).toBeVisible();
    await context.close();
  });
});

test("applies the filter that the browser restores after Back", async ({ page }) => {
  await page.goto("/");
  await choose(page, "Tampa");
  await choose(page, "Restrooms");
  await expect(cards(page)).toHaveCount(2);
  await page.goto("/kit/");
  await page.goBack();
  await expect(page.getByRole("radio", { name: "Tampa" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Restrooms" })).toBeChecked();
  await expect(status(page)).toHaveText("2 of 5 parks");
  await expect(cards(page)).toHaveCount(2);
});

test("shows all parks and their facts on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(cards(page)).toHaveCount(parks.length);
  for (const { title, fenced, shade, restrooms, freeParking } of parks) {
    await expect(card(page, title)).toBeVisible();
    for (const [label, isShown] of [
      ["Fenced", fenced],
      ["Shaded", shade],
      ["No shade", !shade],
      ["Restrooms", restrooms],
      ["Free parking", freeParking],
    ] as const) {
      await expect(card(page, title).getByText(label, { exact: true }), `${title}: ${label}`).toHaveCount(isShown ? 1 : 0);
    }
  }
});

test.describe("filters in the address", () => {
  const chip = (page: Page, name: string | RegExp) => rail(page).getByRole("checkbox", { name });
  const SURFACE = /Paved|Rubber|Wood/;

  test("writes each change to the address without a new history entry, and reads it after a reload", async ({ page }) => {
    await page.goto("/");
    const entries = await page.evaluate(() => history.length);
    await choose(page, "Tampa");
    await choose(page, "Restrooms");
    await expect(page).toHaveURL("/?c=Tampa&r=true");
    expect(await page.evaluate(() => history.length)).toBe(entries);

    await page.reload();
    await expect(page.getByRole("radio", { name: "Tampa" })).toBeChecked();
    await expect(chip(page, "Restrooms")).toBeChecked();
    await expect(status(page)).toHaveText("2 of 5 parks");

    await choose(page, "All");
    await choose(page, "Restrooms");
    await expect(page).toHaveURL("/");
  });

  test("removes unknown keys and incorrect values", async ({ page }) => {
    await page.goto("/?c=Tampa&utm_source=x");
    await expect(page).toHaveURL("/?c=Tampa");
    await page.goto("/?c=Lutz&f=1&t=grass");
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("radio", { name: "All" })).toBeChecked();
    await expect(rail(page).getByRole("checkbox", { checked: true })).toHaveCount(0);
  });

  test("uses the address when the browser restores different inputs", async ({ page }) => {
    await page.goto("/?c=Tampa");
    await chip(page, "Shaded Play Area").evaluate((input: HTMLInputElement) => {
      input.checked = true;
      dispatchEvent(new PageTransitionEvent("pageshow"));
    });
    await expect(chip(page, "Shaded Play Area")).not.toBeChecked();
    await expect(page).toHaveURL("/?c=Tampa");
    await expect(status(page)).toHaveText("3 of 5 parks");
  });

  test("compares the full name of the city", async ({ page }) => {
    await page.goto("/?c=Tampa");
    await card(page, "Cross Creek Park").evaluate((element) => (element.dataset.city = "Tampa Heights"));
    await rail(page).getByRole("radio", { name: "Tampa" }).dispatchEvent("change");
    await expect(status(page)).toHaveText("2 of 5 parks");
    await expect(card(page, "Cross Creek Park")).toHaveCount(0);
  });

  test("shows a surface from the map as a chip, and switches it off with the keyboard", async ({ page }) => {
    await page.goto("/?t=rubber");
    await expect(status(page)).toHaveText("0 of 5 parks");
    const rubber = chip(page, "Rubber Flooring");
    await expect(rubber).toBeChecked();
    await expect(rail(page).getByText("Rubber Flooring")).toBeVisible();
    await expect(chip(page, SURFACE)).toHaveCount(1);

    await chip(page, "Restrooms").focus();
    await page.keyboard.press("Tab");
    await expect(rubber).toBeFocused();
    const label = rail(page).locator("label", { has: page.getByRole("checkbox", { name: "Rubber Flooring" }) });
    await expect(label).toHaveCSS("outline-width", "2px");
    await expect(label).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Space");
    await expect(cards(page)).toHaveCount(5);
    await expect(page).toHaveURL("/");
    await expect(rubber).toBeFocused();
    await expect(rubber).not.toBeChecked();

    await page.keyboard.press("Tab");
    const share = page.getByRole("button", { name: "Share this list" });
    await expect(share).toBeFocused();
    await expect(share).toHaveCSS("outline-width", "2px");
    await expect(share).toHaveCSS("outline-style", "solid");

    await page.reload();
    await expect(chip(page, SURFACE)).toHaveCount(0);
  });

  test("shows a search text from the map as text", async ({ page }) => {
    await page.goto("/?q=%3Cimg%20src%3Dx%3E");
    const search = chip(page, /^Search/);
    await expect(search).toBeChecked();
    await expect(search).toHaveAccessibleName("Search: <img src=x>");
    await expect(rail(page).getByText("Search: <img src=x>", { exact: true })).toBeVisible();
    await expect(rail(page).locator("img")).toHaveCount(0);
    await choose(page, "Search:");
    await expect(page).toHaveURL("/");
    await expect(cards(page)).toHaveCount(5);
  });

  test("has no chip for a surface or a search text without a filter from the map", async ({ page }) => {
    await page.goto("/");
    await expect(rail(page).getByRole("checkbox")).toHaveCount(3);
    await expect(chip(page, SURFACE)).toHaveCount(0);
    await expect(chip(page, /^Search/)).toHaveCount(0);
  });

  test("shows all parks without JavaScript, also with a filter in the address", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/?c=Tampa");
    await expect(cards(page)).toHaveCount(5);
    await expect(page.getByRole("group", { name: "City" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Share this list" })).toHaveCount(0);
    const links = page.locator('a[href^="/parks/?"], a[href="/parks/"]');
    expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")))).toEqual(
      Array(4).fill("/parks/"),
    );
    await context.close();
  });
});
