import type { Page } from "@playwright/test";
import { parks } from "./content.ts";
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
const filterButton = (page: Page) => page.getByRole("button", { name: /^Filter/ });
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
  test.use({ viewport: { width: 1000, height: 720 } });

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
  test.use({ viewport: { width: 1000, height: 720 } });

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
    await page.setViewportSize({ width: 1000, height: 900 });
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
    await page.setViewportSize({ width: 1000, height: 900 });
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

    await page.mouse.click(950, 450);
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
    await page.setViewportSize({ width: 1000, height: 800 });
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

const HIGHLAND = "Highland Recreation Complex";
const pin = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const previewOf = (page: Page, name: string) => page.getByRole("dialog", { name });
const status = (page: Page) => page.getByRole("status");
const filterRail = (page: Page) => page.getByRole("region", { name: "Find Your Perfect Park" });
const boxOf = async (element: ReturnType<Page["locator"]>) => (await element.boundingBox())!;
type Box = Awaited<ReturnType<typeof boxOf>>;
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const largeText = (page: Page) => page.addStyleTag({ content: "html { font-size: 200% }" });

test.describe("filters in the rail", () => {
  for (const [width, part] of [
    [1024, 3],
    [1280, 4],
  ] as const) {
    test(`are always visible at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/parks/");
      const rail = filterRail(page);
      await expect(rail.getByLabel("Search")).toBeInViewport();
      for (const name of ["Fully Fenced-In", "Shaded Play Area"]) {
        await expect(rail.getByRole("checkbox", { name })).toBeInViewport();
      }
      for (const name of ["Paved Paths", "Rubber Flooring", "Wood Chips"]) {
        await expect(rail.getByRole("radio", { name })).toBeInViewport();
      }
      await expect(filterButton(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Apply" })).toHaveCount(0);
      await expect(page.getByRole("dialog")).toHaveCount(0);

      const map = await boxOf(page.locator(".leaflet-container"));
      expect(Math.abs(map.x - width / part)).toBeLessThanOrEqual(2);
      expect(map).toMatchObject({ y: 0, height: 800 });
      for (const element of [page.getByRole("banner"), rail]) {
        const box = await boxOf(element);
        expect(box.x).toBe(0);
        expect(Math.abs(box.width - map.x)).toBeLessThanOrEqual(1);
      }
      // `display: contents` must not remove the landmark
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText("Find a Park");
    });
  }

  test("are reachable with Tab on a low screen", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 480 });
    await page.goto("/parks/");
    const clear = page.getByRole("button", { name: "Clear All Filters" });
    await filterRail(page).getByLabel("Search").focus();
    for (let step = 0; step < 6; step++) await page.keyboard.press("Tab");
    await expect(clear).toBeFocused();
    await expect(clear).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => [scrollY, document.body.scrollTop])).toEqual([0, 0]);
  });

  test("move to the sheet on a smaller window", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/parks/?f=true");
    const fenced = page.getByRole("checkbox", { name: "Fully Fenced-In" });
    await expect(fenced).toBeChecked();
    await page.setViewportSize({ width: 800, height: 800 });
    await expect(fenced).toHaveCount(0);
    await filterButton(page).click();
    await expect(fenced).toBeChecked();
  });

  test("change the count immediately", async ({ page }) => {
    await page.goto("/parks/");
    await expect(status(page)).toHaveText("5 of 5 parks");
    await page.getByRole("checkbox", { name: "Shaded Play Area" }).check();
    await expect(status(page)).toHaveText("4 of 5 parks");
    await expect(markers(page)).toHaveCount(4);
    await page.getByRole("button", { name: "Clear All Filters" }).click();
    await expect(status(page)).toHaveText("5 of 5 parks");
  });
});

for (const text of ["100%", "200%"]) {
  test(`shows the count next to the map controls at 320 pixels with a text size of ${text}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/parks/");
    if (text === "200%") await largeText(page);
    const boxes = [
      await boxOf(status(page)),
      await boxOf(filterButton(page)),
      await boxOf(page.getByRole("button", { name: "Zoom in" })),
      await boxOf(page.getByRole("button", { name: "Zoom out" })),
    ];
    for (const box of boxes) expect(box.x + box.width).toBeLessThanOrEqual(320);
    for (const control of boxes.slice(1)) expect(overlap(boxes[0]!, control)).toBe(false);
    for (const control of boxes.slice(2)) expect(overlap(boxes[1]!, control)).toBe(false);
  });
}

test.describe("pins", () => {
  test("show the selected park", async ({ page }) => {
    await page.goto("/parks/");
    await expect(parkMarkers(page)).toHaveCount(5);
    const sources = () =>
      parkMarkers(page).evaluateAll((all) =>
        Object.fromEntries((all as HTMLImageElement[]).map(({ alt, src }) => [alt, src])),
      );
    const before = await sources();
    expect(new Set(Object.values(before)).size).toBe(1);
    await pin(page, HIGHLAND).click();
    await expect.poll(async () => (await sources())[HIGHLAND]).not.toBe(before[HIGHLAND]);
    const { [HIGHLAND]: _selected, ...others } = await sources();
    for (const [name, src] of Object.entries(others)) expect(src, name).toBe(before[name]);
    // The ring is only for the keyboard
    await expect(previewOf(page, HIGHLAND)).toBeFocused();
    await expect(previewOf(page, HIGHLAND)).toHaveCSS("outline-style", "none");
    await page.keyboard.press("Escape");
    await expect.poll(sources).toEqual(before);
  });

  for (const key of ["Enter", "Space"]) {
    test(`open a park with ${key}`, async ({ page }) => {
      await page.goto("/parks/");
      await pin(page, HIGHLAND).press(key);
      await expect(previewOf(page, HIGHLAND)).toBeVisible();
      // The key must not also press the close button, which gets the focus
      await page.waitForTimeout(300);
      await expect(previewOf(page, HIGHLAND)).toBeFocused();
      await expect(previewOf(page, HIGHLAND)).toHaveCSS("outline-color", "rgb(157, 60, 94)");
      await expect(previewOf(page, HIGHLAND)).toHaveCSS("outline-style", "solid");
      await page.keyboard.press("Escape");
      await expect(pin(page, HIGHLAND)).toBeFocused();
    });
  }

  test("divide a cluster with Enter", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/parks/");
    await expect(clusters(page)).toHaveText("3");
    await clusters(page).press("Enter");
    await expect(clusters(page).filter({ hasText: "3" })).toHaveCount(0);
    await expect.poll(() => parkCount(page)).toBe(3);
    await expect(page.locator(".leaflet-container")).toBeFocused();
  });
});

test.describe("floating preview", () => {
  test.use({ viewport: { width: 1280, height: 800 }, contextOptions: { reducedMotion: "reduce" } });

  test("is at the bottom left of the map", async ({ page }) => {
    await page.goto("/parks/");
    await expect(parkMarkers(page)).toHaveCount(5);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await pin(page, HIGHLAND).click();
    const preview = await boxOf(previewOf(page, HIGHLAND));
    const map = await boxOf(page.locator(".leaflet-container"));
    expect(Math.abs(preview.x - map.x - 24)).toBeLessThanOrEqual(1);
    expect(Math.abs(map.y + map.height - preview.y - preview.height - 24)).toBeLessThanOrEqual(1);
    expect(overlap(preview, await boxOf(filterRail(page)))).toBe(false);
    const attribution = page.getByRole("link", { name: "OpenStreetMap" });
    await expect(attribution).toBeInViewport({ ratio: 1 });
    expect(overlap(preview, await boxOf(attribution))).toBe(false);
  });

  test("stays open during a filter change, and shows a different park after a click on its pin", async ({ page }) => {
    await page.goto("/parks/");
    await pin(page, HIGHLAND).click();
    await expect(previewOf(page, HIGHLAND)).toBeVisible();
    await page.getByRole("checkbox", { name: "Fully Fenced-In" }).check();
    await expect(status(page)).toHaveText("4 of 5 parks");
    await expect(previewOf(page, HIGHLAND)).toBeVisible();
    await pin(page, "Branchton Park").click();
    await expect(previewOf(page, "Branchton Park")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(previewOf(page, "Branchton Park")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(pin(page, "Branchton Park")).toBeFocused();
  });

  test("closes with the close button and returns the focus", async ({ page }) => {
    await page.goto("/parks/");
    await pin(page, HIGHLAND).click();
    await previewOf(page, HIGHLAND).getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(pin(page, HIGHLAND)).toBeFocused();
  });

  test("gives the focus to the map when a filter removed the pin", async ({ page }) => {
    await page.goto("/parks/");
    await pin(page, "Flatwoods Park").click();
    await page.getByRole("checkbox", { name: "Fully Fenced-In" }).check();
    await expect(pin(page, "Flatwoods Park")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator(".leaflet-container")).toBeFocused();
  });

  test("does not move with reduced motion", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 600 });
    await page.goto("/parks/");
    // An animation of the map gives the map pane this class
    await page.locator(".leaflet-map-pane").evaluate((pane) => {
      new MutationObserver(() => {
        if (pane.classList.contains("leaflet-pan-anim")) document.documentElement.dataset.moved = "true";
      }).observe(pane, { attributes: true });
    });
    const top = (await boxOf(pin(page, HIGHLAND))).y;
    await pin(page, HIGHLAND).click();
    const preview = previewOf(page, HIGHLAND);
    expect(await preview.evaluate((element) => element.getAnimations().length)).toBe(0);
    await expect.poll(async () => (await boxOf(pin(page, HIGHLAND))).y).toBeLessThan(top);
    await expect(page.locator("html[data-moved]")).toHaveCount(0);
  });
});

test.describe("selected pin", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const [width, height, text] of [
    [320, 568, "100%"],
    [390, 800, "100%"],
    [768, 1024, "100%"],
    [1024, 768, "100%"],
    [1440, 900, "100%"],
    // The preview becomes lower, and its content scrolls
    [390, 300, "100%"],
    [1280, 320, "100%"],
    [320, 568, "200%"],
    [390, 800, "200%"],
    [600, 800, "200%"],
    [640, 800, "200%"],
    [768, 1024, "200%"],
    [1024, 400, "200%"],
    [1280, 320, "200%"],
  ] as const) {
    test(`is not below the preview or a map control at ${width} x ${height} pixels with a text size of ${text}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/parks/");
      await expect(parkMarkers(page).first()).toBeVisible();
      const names = await parkMarkers(page).evaluateAll((all) => all.map((image) => (image as HTMLImageElement).alt));
      expect(names.length).toBeGreaterThan(1);
      for (const name of names) {
        // Each park starts from the same view
        await page.goto("/parks/");
        await expect(pin(page, name)).toBeVisible();
        await page.addStyleTag({ content: `html { font-size: ${text} }` });
        // Large text makes the map lower, and can put the pin below the edge
        await pin(page, name).press("Enter");
        const preview = previewOf(page, name);
        await expect(preview).toBeVisible();
        // A modal sheet hides the page from a screen reader, so a role does not find the pin
        const image = page.locator(`img[alt="${name}"]`);
        const covers = [preview, page.locator("[data-map-bar] > *"), page.locator(".leaflet-control")];
        await expect(async () => {
          const box = await boxOf(image);
          const map = await boxOf(page.locator(".leaflet-container"));
          expect(box.x).toBeGreaterThanOrEqual(map.x);
          expect(box.y).toBeGreaterThanOrEqual(map.y);
          expect(box.x + box.width).toBeLessThanOrEqual(map.x + map.width);
          expect(box.y + box.height).toBeLessThanOrEqual(map.y + map.height);
          for (const cover of covers) {
            for (const part of await cover.all()) expect(overlap(box, await boxOf(part)), name).toBe(false);
          }
        }).toPass({ timeout: 3000 });
        const link = preview.getByRole("link", { name: "View Full Details & Updates" });
        await link.focus();
        await expect(link).toBeInViewport();
      }
    });
  }
});

test("closes the filter panel with the second of two fast clicks on a low screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto("/parks/");
  await filterButton(page).dblclick();
  await expect(filterPanel(page)).toBeHidden();
  await expect(filterButton(page)).toBeFocused();

  const button = await boxOf(filterButton(page));
  await filterButton(page).click();
  expect((await boxOf(filterPanel(page))).y).toBeGreaterThanOrEqual(button.y + button.height);
});

test("keeps each word of a park name on one line with large text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/parks/");
  await largeText(page);
  await pin(page, HIGHLAND).click();
  const lines = await previewOf(page, HIGHLAND)
    .getByRole("heading")
    .evaluate(async (title) => {
      await document.fonts.ready;
      const text = title.firstChild as Text;
      return [...text.data.matchAll(/\S+/g)].map(({ 0: word, index }) => {
        const range = document.createRange();
        range.setStart(text, index);
        range.setEnd(text, index + word.length);
        return `${word} ${new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size}`;
      });
    });
  expect(lines).toEqual(["Highland 1", "Recreation 1", "Complex 1"]);
});

test.describe("window that becomes smaller or larger than 1024 pixels", () => {
  const resize = (page: Page, width: number) => page.setViewportSize({ width, height: 800 });
  const focusIsIn = (page: Page, selector: string) =>
    page.evaluate((parent) => document.activeElement!.closest(parent) !== null, selector);

  test("keeps the focus in the preview", async ({ page }) => {
    await resize(page, 1100);
    await page.goto("/parks/");
    await pin(page, HIGHLAND).click();
    await expect(previewOf(page, HIGHLAND)).toBeVisible();
    for (const width of [1000, 1100]) {
      await resize(page, width);
      await expect.poll(() => focusIsIn(page, "[role=dialog]")).toBe(true);
      // The return of the focus to the pin comes later than the change
      await page.waitForTimeout(300);
      expect(await focusIsIn(page, "[role=dialog]")).toBe(true);
      await page.keyboard.press("Tab");
      expect(await focusIsIn(page, "[role=dialog]")).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(pin(page, HIGHLAND)).toBeFocused();
  });

  test("moves the focus from the filter sheet to the same field of the rail, during typing", async ({ page }) => {
    await resize(page, 1000);
    await page.goto("/parks/");
    await filterButton(page).click();
    await page.getByLabel("Search").pressSequentially("hland");
    await page.keyboard.press("Home");
    await page.keyboard.type("hi");
    await resize(page, 1100);
    await expect(filterRail(page).getByLabel("Search")).toBeFocused();
    await page.keyboard.type("g");
    await expect(page.getByLabel("Search")).toHaveValue("highland");
    await expect(page).toHaveURL("/parks/?q=highland");

    await page.getByRole("checkbox", { name: "Shaded Play Area" }).focus();
    await resize(page, 1000);
    await expect(filterButton(page)).toBeFocused();
    await filterButton(page).press("Enter");
    await page.getByRole("checkbox", { name: "Shaded Play Area" }).focus();
    await resize(page, 1100);
    await expect(filterRail(page).getByRole("checkbox", { name: "Shaded Play Area" })).toBeFocused();
  });

  test("moves the focus between the search field of the rail and the Filter button", async ({ page }) => {
    await resize(page, 1100);
    await page.goto("/parks/");
    await page.getByLabel("Search").fill("park");
    await resize(page, 1000);
    await expect(filterButton(page)).toBeFocused();
    await resize(page, 1100);
    await expect(page.getByLabel("Search")).toBeFocused();
    await expect(page.getByLabel("Search")).toHaveValue("park");
  });

  test("keeps the preview open when a person types in the rail search during the change", async ({ page }) => {
    await resize(page, 1100);
    await page.goto("/parks/");
    await pin(page, HIGHLAND).click();
    await page.getByLabel("Search").pressSequentially("highland");
    await resize(page, 1000);
    await expect(previewOf(page, HIGHLAND)).toBeFocused();
    await page.keyboard.press("Space");
    await page.keyboard.type("rec");
    await page.keyboard.press("Enter");
    await expect(previewOf(page, HIGHLAND)).toBeFocused();
  });
});

for (const [width, height] of [
  [1024, 768],
  [1280, 800],
] as const) {
  test(`keeps the selected pin in the free part of the map after a zoom at ${width} x ${height} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/parks/");
    await expect(parkMarkers(page).first()).toBeVisible();
    const names = await parkMarkers(page).evaluateAll((all) => all.map((image) => (image as HTMLImageElement).alt));
    expect(names.length).toBeGreaterThan(1);
    for (const title of names) {
      await page.goto("/parks/");
      await pin(page, title).press("Enter");
      await expect(previewOf(page, title)).toBeVisible();
      for (const button of ["Zoom in", "Zoom in", "Zoom out"]) {
        await page.getByRole("button", { name: button }).click();
        await page.waitForTimeout(400); // The animation of the zoom
        await expect(pin(page, title)).toBeVisible();
        const box = await boxOf(pin(page, title));
        const map = await boxOf(page.locator(".leaflet-container"));
        expect(overlap(box, await boxOf(previewOf(page, title))), `${title}: ${button}`).toBe(false);
        expect(box.x).toBeGreaterThanOrEqual(map.x);
        expect(box.y).toBeGreaterThanOrEqual(map.y);
        expect(box.x + box.width).toBeLessThanOrEqual(map.x + map.width);
        expect(box.y + box.height).toBeLessThanOrEqual(map.y + map.height);
      }
      await previewOf(page, title).press("Escape");
      await expect(pin(page, title)).toBeFocused();
    }
  });
}

test("gives the focus to the map after a click on a cluster", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/parks/");
  await clusters(page).click();
  await expect(clusters(page).filter({ hasText: "3" })).toHaveCount(0);
  await expect(page.locator(".leaflet-container")).toBeFocused();
});

for (const [width, height] of [
  [1280, 320],
  [1024, 400],
] as const) {
  test(`gives the filters half of a screen of ${width} x ${height} pixels with large text`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/parks/");
    await largeText(page);
    expect((await boxOf(filterRail(page))).height).toBeGreaterThanOrEqual(height / 2);
    const kit = page.getByRole("banner").getByRole("link", { name: "the Kit" });
    await kit.focus();
    await expect(kit).toBeInViewport({ ratio: 1 });
  });
}

test("shows the facts of each park in its preview", async ({ page }) => {
  await page.goto("/parks/");
  for (const { title, fenced, shade } of parks) {
    await pin(page, title).press("Enter");
    const preview = previewOf(page, title);
    await expect(preview).toBeVisible();
    await expect(preview.getByText("Fenced", { exact: true }), title).toHaveCount(fenced ? 1 : 0);
    await expect(preview.getByText("Shaded", { exact: true }), title).toHaveCount(shade ? 1 : 0);
  }
});

test("asks OpenStreetMap for the tile of each park", async ({ page }) => {
  const tiles: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (url.startsWith("http") && !url.startsWith("http://localhost")) tiles.push(url);
  });
  await page.goto("/parks/");
  await expect(parkMarkers(page)).toHaveCount(parks.length);
  await expect.poll(() => tiles.length).toBeGreaterThan(0);
  const address = /^https:\/\/[abc]\.tile\.openstreetmap\.org\/(\d+)\/(\d+)\/(\d+)\.png$/;
  for (const tile of tiles) expect(tile).toMatch(address);
  const zoom = Number(tiles[0]!.match(address)![1]);
  for (const { title, latitude, longitude } of parks) {
    // The tile numbers of the OpenStreetMap documentation
    const radians = (latitude * Math.PI) / 180;
    const x = Math.floor(((longitude + 180) / 360) * 2 ** zoom);
    const y = Math.floor(((1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2) * 2 ** zoom);
    await expect.poll(() => tiles.some((tile) => tile.endsWith(`/${zoom}/${x}/${y}.png`)), title).toBe(true);
  }
});

test.describe("city and restrooms", () => {
  const city = (page: Page) => page.getByRole("combobox", { name: "City" });
  const restrooms = (page: Page) => page.getByRole("checkbox", { name: "Restrooms" });

  for (const width of [1024, 1280]) {
    test(`are in the rail at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/parks/");
      await expect(city(page)).toBeInViewport();
      await expect(restrooms(page)).toBeInViewport();
      expect(await city(page).getByRole("option").allTextContents()).toEqual(["All cities", "Largo", "Tampa", "Thonotosassa"]);
      await city(page).selectOption("Tampa");
      await restrooms(page).check();
      await expect(status(page)).toHaveText("2 of 5 parks");
      await expect(page).toHaveURL("/parks/?c=Tampa&r=true");
      for (const name of ["Flatwoods Park", "Julian B Lane Riverfront Park"]) await expect(pin(page, name)).toBeVisible();
      await page.getByRole("button", { name: "Clear All Filters" }).click();
      await expect(city(page)).toHaveValue("");
      await expect(restrooms(page)).not.toBeChecked();
      await expect(page).toHaveURL("/parks/");
    });
  }

  test("show a focus ring", async ({ page }) => {
    await page.goto("/parks/");
    await page.getByLabel("Search").focus();
    await page.keyboard.press("Tab");
    await expect(city(page)).toBeFocused();
    await expect(city(page)).toHaveCSS("outline-width", "2px");
    await expect(city(page)).toHaveCSS("outline-style", "solid");
    await page.getByRole("button", { name: "Clear All Filters" }).focus();
    await page.keyboard.press("Tab");
    const share = page.getByRole("button", { name: "Share this list" });
    await expect(share).toBeFocused();
    await expect(share).toHaveCSS("outline-width", "2px");
    await expect(share).toHaveCSS("outline-style", "solid");
  });

  test("are in the number on the Filter button", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/parks/?c=Tampa&r=true");
    await expect(filterButton(page)).toHaveAccessibleName("Filter (2)");
    await filterButton(page).click();
    await page.getByRole("button", { name: "Clear All Filters" }).click();
    await page.keyboard.press("Escape");
    await expect(filterButton(page)).toHaveAccessibleName("Filter");
  });

  test("ignore incorrect values, and read a link of the map from before these filters", async ({ page }) => {
    await page.goto("/parks/?f=1&t=lava&q=a&q=b&c=Lutz");
    await expect(page.getByLabel("Search")).toHaveValue("a");
    await expect(city(page)).toHaveValue("");
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
    await expect(page).toHaveURL("/parks/?q=a");

    await page.goto("/parks/?q=park&f=true&s=true&t=paved");
    await expect(page.getByLabel("Search")).toHaveValue("park");
    for (const name of ["Fully Fenced-In", "Shaded Play Area"]) await expect(page.getByRole("checkbox", { name })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Paved Paths" })).toBeChecked();
    await expect(city(page)).toHaveValue("");
    await expect(restrooms(page)).not.toBeChecked();
  });

  test("keep the focus of the city when the window becomes larger than 1024 pixels", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.goto("/parks/?c=Tampa");
    await filterButton(page).click();
    await filterPanel(page).getByLabel("City").focus();
    await page.setViewportSize({ width: 1100, height: 800 });
    await expect(filterRail(page).getByLabel("City")).toBeFocused();
    await expect(filterRail(page).getByLabel("City")).toHaveValue("Tampa");
  });
});

for (const text of ["100%", "200%"]) {
  test(`shows the number of filters next to the map controls at 320 pixels with a text size of ${text}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/parks/?c=Tampa&r=true");
    if (text === "200%") await largeText(page);
    const button = await boxOf(filterButton(page));
    expect(button.x + button.width).toBeLessThanOrEqual(320);
    for (const other of [status(page), page.getByRole("button", { name: "Zoom in" }), page.getByRole("button", { name: "Zoom out" })]) {
      expect(overlap(button, await boxOf(other))).toBe(false);
    }
  });
}
