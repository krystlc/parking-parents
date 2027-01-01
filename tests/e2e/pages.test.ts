import { readFileSync } from "node:fs";
import { expect, test } from "./test.ts";

test("marks the current page in the header", async ({ page }) => {
  await page.goto("/blog/");
  const current = page.getByRole("banner").locator("[aria-current]");
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText("Blog");
  await expect(current).toHaveAttribute("aria-current", "page");
});

test("lists the reports, newest first", async ({ page }) => {
  await page.goto("/blog/");
  await expect(page.getByRole("article").getByRole("heading")).toHaveText([
    "Is it Spring yet?",
    "Play-It-All at Highland Recreation Complex",
  ]);
});

test("gives the home page links", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Find a Park" })).toHaveAttribute("href", "/parks/");
  await expect(page.getByRole("link", { name: "See Latest Field Reports" })).toHaveAttribute("href", "/blog/");
});

test("shows a 404 page with the navigation", async ({ page }) => {
  const response = await page.goto("/parks/nope/");
  expect(response!.status()).toBe(404);
  const header = page.getByRole("banner");
  for (const href of ["/blog/", "/parks/", "/kit/"]) await expect(header.locator(`a[href="${href}"]`)).toBeVisible();
});

test("follows the color preference of the system", async ({ page }) => {
  const lightness = () =>
    page.evaluate(() => {
      const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const { backgroundColor, color } = getComputedStyle(document.body);
      return [backgroundColor, color].map((value) => {
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
        return red! + green! + blue! > 382 ? "light" : "dark";
      });
    });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/kit/");
  expect(await lightness()).toEqual(["dark", "light"]);
  await page.emulateMedia({ colorScheme: "light" });
  expect(await lightness()).toEqual(["light", "dark"]);
});

test.describe("park page", () => {
  test("shows the labels of a park with a report", async ({ page }) => {
    await page.goto("/parks/julian-b-lane-park/");
    const header = page.getByRole("main").locator("header");
    for (const text of ["Fenced", "Shaded", "Energetic", "Chill"]) await expect(header.getByText(text)).toBeVisible();
    await expect(page.getByText("1 Update", { exact: true })).toBeVisible();
  });

  test("shows a park without a report", async ({ page }) => {
    await page.goto("/parks/cross-creek-park/");
    await expect(page.getByRole("button", { name: "Save" })).toBeVisible();
    await expect(page.getByText("Current Vibe")).toHaveCount(0);
    await expect(page.getByText("0 Updates")).toBeVisible();
    await expect(page.getByText("No field reports yet. Be the first to share an update!")).toBeVisible();
  });

  test("lists the nearest parks", async ({ page }) => {
    await page.goto("/parks/branchton-park/");
    const links = page.locator("section", { hasText: "Nearby Plan B's" }).getByRole("link");
    await expect(links).toHaveText([
      /Cross Creek Park\s+3\.7 km away/,
      /Flatwoods Park\s+3\.8 km away/,
      /Julian B Lane Riverfront Park\s+27\.6 km away/,
    ]);
    await expect(links.first()).toHaveAttribute("href", "/parks/cross-creek-park/");
  });

  test("shows the field report", async ({ page }) => {
    await page.goto("/parks/highland-recreation-complex/");
    await page.getByRole("link", { name: "Read Full Report" }).click();
    await expect(page).toHaveURL("/parks/highland-recreation-complex/2026-02-15/");
    const main = page.getByRole("main");
    await expect(main.getByText("2026-02-15", { exact: true })).toBeVisible();
    await expect(main.getByText("Quiet", { exact: true })).toBeVisible();
    await expect(main.getByRole("cell", { name: "Restrooms" })).toBeVisible();
    await expect(main.getByRole("link", { name: /Back to/ })).toHaveAttribute(
      "href",
      "/parks/highland-recreation-complex/",
    );
  });
});

test.describe("report age in Tampa", () => {
  test.use({ timezoneId: "America/New_York" });
  const url = "/parks/highland-recreation-complex/";

  test("shows the alert for 7 days", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-02-22T23:00:00-05:00"));
    await page.goto(url);
    await expect(page.getByText("Recent Field Update")).toBeVisible();
    await expect(page.getByText("on 02/15/2026.")).toBeVisible();

    await page.clock.setFixedTime(new Date("2026-02-23T01:00:00-05:00"));
    await page.reload();
    await expect(page.getByText("(Reported 8 days)")).toBeVisible();
    await expect(page.getByText("Recent Field Update")).toBeHidden();
  });

  test("shows the date without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(url);
    await expect(page.getByText("(Reported 2026-02-15)")).toBeVisible();
    await expect(page.getByText("Recent Field Update")).toBeHidden();
    await context.close();
  });
});

test.describe("favorites", () => {
  const url = "/parks/branchton-park/";

  test("saves a park, also after a reload", async ({ page }) => {
    const save = page.getByRole("button", { name: "Save" });
    await page.goto(url);
    await expect(save).toHaveAttribute("aria-pressed", "false");
    await save.click();
    await page.reload();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await save.click();
    await page.reload();
    await expect(save).toHaveAttribute("aria-pressed", "false");
  });

  for (const [name, value, pressed] of [
    ["a favorite from the old site", '["parks/parks/branchton-park/index.md"]', "true"],
    ["damaged storage", "{damaged", "false"],
  ] as const) {
    test(`reads ${name}`, async ({ page }) => {
      await page.addInitScript((stored) => localStorage.setItem("park-scout-favorites", stored), value);
      await page.goto(url);
      await expect(page.getByRole("button", { name: "Save" })).toHaveAttribute("aria-pressed", pressed);
    });
  }
});

test("has one main title on each page", async ({ page }) => {
  const routes = readFileSync("tests/baseline/routes.txt", "utf8").split("\n");
  for (const path of [...routes.filter((route) => route.endsWith("/")), "/nope/"]) {
    await page.goto(path);
    await expect(page.locator("h1"), path).toHaveCount(1);
    await expect(page.locator("h1"), path).toHaveText(/\S/);
  }
});
