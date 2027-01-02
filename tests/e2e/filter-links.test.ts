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
    ["?q=Bruce+B", 1], // Only in the street of Flatwoods Park
    ["?q=++Cross+%0A++Creek%09", 1],
    ["?q=+%0A+", 5],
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

  test("write the search text without white space at its ends", async ({ page }) => {
    for (const path of ["/", "/parks/"]) {
      await page.goto(`${path}?q=++Cross+%0A++Creek%09`);
      await expect(page).toHaveURL(`${path}?q=Cross+Creek`);
      await page.goto(`${path}?q=+%0A+`);
      await expect(page).toHaveURL(path);
      await expect(page.getByRole("button", { name: "Share this list" })).toHaveAttribute("data-share", "Parks");
      await expect(page.getByRole("checkbox", { name: /^Search/ })).toHaveCount(0);
    }
  });

  test("keep a space in the field while a person types", async ({ page }) => {
    await page.goto("/parks/");
    const search = page.getByLabel("Search");
    await search.pressSequentially(" ");
    await expect(search).toHaveValue(" ");
    await expect(status(page)).toHaveText("5 of 5 parks");
    await expect(page).toHaveURL("/parks/");
    await search.pressSequentially("cross ");
    await expect(search).toHaveValue(" cross ");
    await expect(status(page)).toHaveText("1 of 5 parks");
    await search.pressSequentially(" creek");
    await expect(search).toHaveValue(" cross  creek");
    await expect(status(page)).toHaveText("1 of 5 parks");
    await expect(page).toHaveURL("/parks/?q=cross+creek");
  });

  test("store nothing", async ({ page }) => {
    const storage = () => page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]);
    await page.goto("/");
    await choose(page, "Tampa");
    await page.getByRole("button", { name: "Share this list" }).click();
    expect(await storage()).toEqual([0, 0, ""]);
    await page.goto("/parks/");
    await city(page).selectOption("Tampa");
    await page.getByRole("button", { name: "Share this list" }).click();
    expect(await storage()).toEqual([0, 0, ""]);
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

test.describe("share button", () => {
  const QUERY = "?c=Tampa&r=true";
  /** The element stays, and its name changes. */
  const button = (page: Page) => page.locator("button[data-share]");

  /** Replaces the two functions of the browser, and records their data and each text of the button. */
  const replace = (page: Page, share: "none" | "done" | "AbortError" | "DataError" | "open", copy: "done" | "rejected" | "pending") =>
    page.addInitScript(
      ([share, copy]) => {
        const log = { shared: [] as ShareData[], copied: [] as string[], texts: [] as string[] };
        Object.assign(window, { log });
        const shareFunction = async (data: ShareData) => {
          log.shared.push(data);
          if (share === "open") {
            // The sheet of the first click stays open
            if (log.shared.length > 1) throw new DOMException("", "InvalidStateError");
            await new Promise(() => {});
          }
          if (share !== "done") throw new DOMException("", share);
        };
        Object.defineProperty(navigator, "share", { value: share === "none" ? undefined : shareFunction });
        const writeText = async (text: string) => {
          log.copied.push(text);
          if (copy === "rejected") throw new DOMException("", "NotAllowedError");
          if (copy === "pending") await new Promise(() => {});
        };
        Object.defineProperty(navigator, "clipboard", { value: { writeText } });
        addEventListener("DOMContentLoaded", () =>
          new MutationObserver(() => {
            const text = document.querySelector("button[data-share]")?.textContent?.trim();
            if (text && text !== log.texts.at(-1)) log.texts.push(text);
          }).observe(document, { childList: true, characterData: true, subtree: true }),
        );
      },
      [share, copy] as const,
    );
  const log = (page: Page) =>
    page.evaluate(() => (window as unknown as { log: { shared: ShareData[]; copied: string[]; texts: string[] } }).log);

  for (const [path, width] of [
    ["/", 1280],
    ["/parks/", 1280],
    ["/parks/", 390],
  ] as const) {
    test(`copies the address of ${path} at ${width} pixels`, async ({ page, context, baseURL }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: undefined }));
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path + QUERY);
      if (width === 390) await page.getByRole("button", { name: /^Filter/ }).click();
      await expect(button(page)).toHaveAccessibleName("Share this list");
      await button(page).click();
      await expect(button(page).locator("[aria-live=polite]")).toHaveText("Link copied");
      await expect(button(page)).toBeFocused();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(baseURL + path + QUERY);
      await expect(button(page)).toHaveText("Share this list");
    });

    test(`opens the share sheet of the device from ${path} at ${width} pixels`, async ({ page, baseURL }) => {
      await replace(page, "done", "done");
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path + QUERY);
      if (width === 390) await page.getByRole("button", { name: /^Filter/ }).click();
      await button(page).click();
      const { shared, copied } = await log(page);
      expect(shared).toEqual([{ title: await page.title(), text: "Parks · Tampa · Restrooms", url: baseURL + path + QUERY }]);
      expect(copied).toEqual([]);
      await expect(button(page)).toHaveText("Share this list");
    });
  }

  test("shows the result for 3 seconds after the last click", async ({ page }) => {
    await replace(page, "none", "done");
    await page.clock.install();
    await page.goto("/");
    await page.clock.pauseAt(Date.now() + 60_000);
    await button(page).click();
    await expect(button(page)).toHaveText("Link copied");
    await page.clock.runFor(2000);
    await button(page).click();
    await expect.poll(async () => (await log(page)).copied).toHaveLength(2);
    await page.clock.runFor(2900);
    await expect(button(page)).toHaveText("Link copied");
    await page.clock.runFor(100);
    await expect(button(page)).toHaveText("Share this list");
  });

  test("does nothing when a person closes the share sheet", async ({ page }) => {
    await replace(page, "AbortError", "done");
    await page.goto("/");
    await button(page).click();
    await page.waitForTimeout(300);
    const { shared, copied, texts } = await log(page);
    expect(shared).toHaveLength(1);
    expect(copied).toEqual([]);
    expect(texts).not.toContain("Link copied");
    await expect(button(page)).toHaveText("Share this list");
  });

  test("does nothing on a second click while the share sheet is open", async ({ page }) => {
    await replace(page, "open", "done");
    await page.goto("/");
    await button(page).click();
    await button(page).click();
    await page.waitForTimeout(300);
    const { copied, texts } = await log(page);
    expect(copied).toEqual([]);
    expect(texts).not.toContain("Link copied");
    await expect(button(page)).toHaveText("Share this list");
  });

  test("copies the link when the share sheet has an error", async ({ page, baseURL }) => {
    await replace(page, "DataError", "done");
    await page.goto("/");
    await button(page).click();
    await expect(button(page)).toHaveText("Link copied");
    expect((await log(page)).copied).toEqual([`${baseURL}/`]);
  });

  test("tells a person to copy the link when the browser rejects the copy", async ({ page }) => {
    await replace(page, "none", "rejected");
    await page.goto("/");
    await button(page).click();
    await expect(button(page)).toHaveText("Copy the link from the address bar");
    expect((await log(page)).texts).not.toContain("Link copied");
  });

  test("does not announce a copy that is not complete", async ({ page }) => {
    await replace(page, "none", "pending");
    await page.goto("/");
    await button(page).click();
    await expect.poll(async () => (await log(page)).copied).toHaveLength(1);
    await page.waitForTimeout(300);
    await expect(button(page)).toHaveText("Share this list");
  });
});

test("has a canonical link without filters", async ({ request }) => {
  for (const path of ["/", "/parks/"]) {
    const html = await (await request.get(`${path}?c=Tampa`)).text();
    expect(html.match(/<link rel="canonical"[^>]*>/)?.[0]).toContain(`href="https://parkingparents.com${path}"`);
  }
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("?c=");
});
