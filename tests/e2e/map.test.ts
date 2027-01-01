import type { Page } from "@playwright/test";
import { expect, test } from "./test.ts";

const PARKS = [
  "Branchton Park",
  "Cross Creek Park",
  "Flatwoods Park",
  "Highland Recreation Complex",
  "Julian B Lane Riverfront Park",
];
const markers = (page: Page) => page.locator(".leaflet-marker-icon");
const parkMarkers = (page: Page) => page.locator("img.leaflet-marker-icon");
const clusters = (page: Page) => page.locator(".custom-cluster-icon");
const filterButton = (page: Page) => page.getByRole("button", { name: "Filter", exact: true });
const filterPanel = (page: Page) => page.getByRole("dialog", { name: "Find Your Perfect Park" });

/** The sum of the park markers and the numbers in the clusters. */
async function parkCount(page: Page) {
  const numbers = await clusters(page).allTextContents();
  return (await parkMarkers(page).count()) + numbers.reduce((sum, text) => sum + Number(text), 0);
}

test.describe("map", () => {
  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 390, height: 800 },
  ]) {
    test(`shows all parks at the start at ${viewport.width} pixels`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/parks/");
      await expect.poll(() => parkCount(page)).toBe(5);
      await expect(page.getByText("The map needs JavaScript.")).toHaveCount(0);
      for (const marker of await markers(page).all()) await expect(marker).toBeInViewport();
      await expect(page.getByRole("link", { name: "OpenStreetMap" })).toBeInViewport();
    });
  }

  test("shows the marker images", async ({ page }) => {
    await page.goto("/parks/");
    for (const name of PARKS) await expect(page.getByRole("button", { name })).toBeVisible();
    const widths = await parkMarkers(page).evaluateAll((images) =>
      images.map((image) => (image as HTMLImageElement).naturalWidth),
    );
    expect(widths).toEqual([25, 25, 25, 25, 25]);
  });

  test("fits the start view to the filters in the URL", async ({ page }) => {
    await page.goto("/parks/?q=highland");
    await expect(parkMarkers(page)).toHaveCount(1);
    await expect(parkMarkers(page)).toBeInViewport();
  });

  test("divides a cluster", async ({ page }) => {
    await page.goto("/parks/");
    await expect(markers(page)).toHaveCount(5);
    const zoomOut = page.getByRole("button", { name: "Zoom out" });
    while ((await clusters(page).count()) === 0) {
      await zoomOut.click();
      await page.waitForTimeout(400);
    }
    const before = await clusters(page).first().textContent();
    await clusters(page).first().click();
    await expect.poll(() => parkMarkers(page).count()).toBeGreaterThan(1);
    await expect(clusters(page).filter({ hasText: before! })).toHaveCount(0);
  });

  test("searches as the map moves", async ({ page }) => {
    await page.goto("/parks/");
    await expect(markers(page)).toHaveCount(5);
    await page.locator(".leaflet-container").focus();
    for (let step = 0; step < 12; step++) {
      await page.keyboard.press("ArrowUp");
      await page.waitForTimeout(300);
    }
    await expect(markers(page)).toHaveCount(0);
  });

  test("tells a visitor without JavaScript why there is no map", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/parks/");
    await expect(page.getByText("The map needs JavaScript.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Blog" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toHaveCount(0);
    await context.close();
  });
});

test.describe("filters", () => {
  test("keeps the surface filter after a reload, and clears it", async ({ page }) => {
    await page.goto("/parks/");
    const entries = await page.evaluate(() => history.length);
    await filterButton(page).click();
    const paved = page.getByRole("radio", { name: "Paved Paths" });
    await paved.check();
    await expect(page).toHaveURL("/parks/?t=paved");
    expect(await page.evaluate(() => history.length)).toBe(entries);

    await page.reload();
    await filterButton(page).click();
    await expect(paved).toBeChecked();

    await page.getByLabel("Search").fill("park");
    await page.getByRole("checkbox", { name: "Fully Fenced-In" }).check();
    await expect(page).toHaveURL("/parks/?q=park&f=true&t=paved");
    await page.getByRole("button", { name: "Clear All Filters" }).click();
    await expect(page).toHaveURL("/parks/");
    await expect(paved).not.toBeChecked();
    await expect(page.getByLabel("Search")).toHaveValue("");
    await expect(page.getByRole("checkbox", { name: "Fully Fenced-In" })).not.toBeChecked();
  });

  test("changes the markers", async ({ page }) => {
    await page.goto("/parks/");
    await expect(markers(page)).toHaveCount(5);
    await filterButton(page).click();
    await page.getByRole("checkbox", { name: "Shaded Play Area" }).check();
    await expect(markers(page)).toHaveCount(4);
    await page.getByRole("radio", { name: "Rubber Flooring" }).check();
    await expect(markers(page)).toHaveCount(0);
  });

  test("reads an old link", async ({ page }) => {
    await page.goto("/parks/?q=&f=true&s=false&r=false&sw=false&st=false");
    await filterButton(page).click();
    await expect(page.getByRole("checkbox", { name: "Fully Fenced-In" })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: "Shaded Play Area" })).not.toBeChecked();
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  });

  test("ignores incorrect values", async ({ page }) => {
    await page.goto("/parks/?f=1&t=lava&q=a&q=b");
    await filterButton(page).click();
    await expect(page.getByLabel("Search")).toHaveValue("a");
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  });
});

test.describe("panels", () => {
  test("closes the filter panel and returns the focus", async ({ page }) => {
    await page.goto("/parks/");
    await filterButton(page).press("Enter");
    await expect(filterPanel(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(filterPanel(page)).toBeHidden();
    await expect(filterButton(page)).toBeFocused();

    for (const name of ["Close", "Apply"]) {
      await filterButton(page).click();
      await filterPanel(page).getByRole("button", { name }).click();
      await expect(filterPanel(page)).toBeHidden();
    }
  });

  test("opens from the left on a wide screen and from the bottom on a small screen", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/parks/");
    await filterButton(page).click();
    expect(await filterPanel(page).boundingBox()).toMatchObject({ x: 0, y: 0, height: 900 });

    await page.setViewportSize({ width: 390, height: 800 });
    const box = (await filterPanel(page).boundingBox())!;
    expect(box).toMatchObject({ x: 0, width: 390 });
    expect(box.y).toBeGreaterThan(0);
    expect(box.y + box.height).toBe(800);
  });

  test("opens a park from the map", async ({ page }) => {
    await page.goto("/parks/");
    await page.getByRole("button", { name: "Highland Recreation Complex" }).click();
    const preview = page.getByRole("dialog", { name: "Highland Recreation Complex" });
    for (const text of ["400 Highland Ave", "Fenced", "Shaded", "paved", "Family-oriented recreational center"]) {
      await expect(preview.getByText(text)).toBeVisible();
    }
    await preview.getByRole("link", { name: "View Full Details & Updates" }).click();
    await expect(page).toHaveURL("/parks/highland-recreation-complex/");
  });

  for (const way of ["Escape", "the close button"]) {
    test(`returns the focus to the marker after ${way}`, async ({ page }) => {
      await page.goto("/parks/");
      const marker = page.getByRole("button", { name: "Highland Recreation Complex" });
      await marker.click();
      const preview = page.getByRole("dialog", { name: "Highland Recreation Complex" });
      await expect(preview).toBeVisible();
      if (way === "Escape") await page.keyboard.press("Escape");
      else await preview.getByRole("button", { name: "Close" }).click();
      await expect(preview).toBeHidden();
      await expect(marker).toBeFocused();
    });
  }

  test("opens the filter panel above the map controls, and closes it with a click outside", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/parks/");
    const zoomIn = (await page.getByRole("button", { name: "Zoom in" }).boundingBox())!;
    await filterButton(page).click();
    await expect(filterPanel(page)).toBeVisible();
    await filterPanel(page).evaluate((panel) => Promise.all(panel.getAnimations().map(({ finished }) => finished)));
    const isInPanel = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.closest("[role=dialog]") != null,
      [zoomIn.x + zoomIn.width / 2, zoomIn.y + zoomIn.height / 2],
    );
    expect(isInPanel).toBe(true);

    await page.mouse.click(1200, 450);
    await expect(filterPanel(page)).toBeHidden();
  });

  test("closes the filter panel with the second of two fast clicks", async ({ page }) => {
    await page.goto("/parks/");
    await filterButton(page).dblclick();
    await expect(filterPanel(page)).toBeHidden();
    await expect(filterButton(page)).toBeFocused();
  });

  test("has round corners only on the free sides", async ({ page }) => {
    await page.goto("/parks/");
    await filterButton(page).click();
    await page.setViewportSize({ width: 390, height: 800 });
    await expect(filterPanel(page)).toHaveCSS("border-radius", "28px 28px 0px 0px");
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(filterPanel(page)).toHaveCSS("border-radius", "0px 28px 28px 0px");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Highland Recreation Complex" }).click();
    await expect(page.getByRole("dialog", { name: "Highland Recreation Complex" })).toHaveCSS(
      "border-radius",
      "28px 0px 0px 28px",
    );
  });

  test("shows all of the park preview on a small phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/parks/");
    await page.getByRole("button", { name: "Highland Recreation Complex" }).click();
    const preview = page.getByRole("dialog", { name: "Highland Recreation Complex" });
    await expect(preview).toBeVisible();
    expect(await preview.evaluate((panel) => panel.scrollHeight - panel.clientHeight)).toBe(0);
  });

  /** How much of the content is at the right of the panel, where nobody can see it. */
  const hiddenWidth = (panel: ReturnType<typeof filterPanel>) =>
    panel.evaluate((element) => element.scrollWidth - element.clientWidth);

  test("keeps the close button in the preview of a park with a very long word", async ({ page }) => {
    const name = "Wolfeschlegelsteinhausenbergerdorff Park";
    await page.route("**/parks/", async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replaceAll("Highland Recreation Complex", name) });
    });
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/parks/");
    await page.getByRole("button", { name }).click();
    const preview = page.getByRole("dialog", { name });
    await expect(preview.getByRole("button", { name: "Close" })).toBeInViewport({ ratio: 1 });
    expect(await hiddenWidth(preview)).toBe(0);
  });

  for (const width of [320, 390]) {
    test(`has no cut content with large text at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/parks/");
      await page.addStyleTag({ content: "html { font-size: 200% }" });
      await filterButton(page).click();
      expect(await hiddenWidth(filterPanel(page))).toBe(0);
      const apply = filterPanel(page).getByRole("button", { name: "Apply" });
      await apply.scrollIntoViewIfNeeded();
      await expect(apply).toBeInViewport({ ratio: 1 });
      await apply.click();
      await page.getByRole("button", { name: "Highland Recreation Complex" }).click();
      expect(await hiddenWidth(page.getByRole("dialog", { name: "Highland Recreation Complex" }))).toBe(0);
    });
  }
});
