import type { Page } from "@playwright/test";
import { expect, test } from "./test.ts";

const pins = (page: Page) => page.locator("img.leaflet-marker-icon");
const clusters = (page: Page) => page.locator(".custom-cluster-icon");
const pin = (page: Page, name: string) => page.locator(`img[alt="${name}"]`);
const status = (page: Page) => page.getByRole("status");
const city = (page: Page) => page.getByRole("combobox", { name: "City" });
const filterButton = (page: Page) => page.getByRole("button", { name: /^Filter/ });
const boxOf = async (element: ReturnType<Page["locator"]>) => (await element.boundingBox())!;

/** Makes a change in the rail, or in the sheet of a small screen. Then it closes the sheet. */
async function change(page: Page, action: () => Promise<unknown>) {
  const isSmall = page.viewportSize()!.width < 1024;
  if (isSmall) await filterButton(page).click();
  await action();
  if (!isSmall) return;
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

/** All matching parks have a pin, or are in the number of a cluster. Each of them is in the map and below no control. */
async function expectAllVisible(page: Page, count: number) {
  await expect(async () => {
    const numbers = await clusters(page).allTextContents();
    expect((await pins(page).count()) + numbers.reduce((sum, text) => sum + Number(text), 0)).toBe(count);
    const map = await boxOf(page.locator(".leaflet-container"));
    const covers = page.locator("[data-map-bar] > *, .leaflet-control-zoom, .leaflet-control-attribution, [role=dialog]");
    const boxes = await Promise.all((await covers.all()).map(boxOf));
    for (const marker of await page.locator(".leaflet-marker-icon").all()) {
      const box = await boxOf(marker);
      expect(box.x).toBeGreaterThanOrEqual(map.x);
      expect(box.y).toBeGreaterThanOrEqual(map.y);
      expect(box.x + box.width).toBeLessThanOrEqual(map.x + map.width);
      expect(box.y + box.height).toBeLessThanOrEqual(map.y + map.height);
      for (const cover of boxes) {
        const isCovered =
          box.x < cover.x + cover.width && cover.x < box.x + box.width &&
          box.y < cover.y + cover.height && cover.y < box.y + box.height;
        expect(isCovered).toBe(false);
      }
    }
  }).toPass({ timeout: 4000 });
}

/** Records each move of the map from now. */
const watch = (page: Page) =>
  page.evaluate(() => {
    const log = { moved: false, animated: false };
    Object.assign(window, { moves: log });
    const pane = document.querySelector(".leaflet-map-pane")!;
    const place = () => `${pane.getAttribute("style")} ${document.querySelector(".leaflet-proxy")!.getAttribute("style")}`;
    const start = place();
    new MutationObserver(() => {
      if (place() !== start) log.moved = true;
      if (/leaflet-(pan|zoom)-anim/.test(pane.className)) log.animated = true;
    }).observe(pane, { attributes: true, subtree: true });
  });
const moves = (page: Page) =>
  page.evaluate(() => (window as unknown as { moves: { moved: boolean; animated: boolean } }).moves);

async function dragAway(page: Page) {
  const map = await boxOf(page.locator(".leaflet-container"));
  const [x, y] = [map.x + map.width / 2, map.y + map.height - 60];
  for (let step = 0; (await page.locator(".leaflet-marker-icon").count()) > 0 && step < 8; step++) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, map.y + 20, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(400);
  }
  await expect(page.locator(".leaflet-marker-icon")).toHaveCount(0);
}

const COUNTS = { Tampa: 3, Largo: 1, Thonotosassa: 1, "All cities": 5 } as const;
type City = keyof typeof COUNTS;
const CITIES = Object.keys(COUNTS) as City[];

for (const width of [390, 1280]) {
  test.describe(`map after a filter change at ${width} pixels`, () => {
    test.use({ viewport: { width, height: 844 } });

    for (const from of CITIES) {
      for (const to of CITIES.filter((name) => name !== from)) {
        test(`shows the parks from ${from} to ${to}`, async ({ page }) => {
          await page.goto(from === "All cities" ? "/parks/" : `/parks/?c=${from}`);
          await expectAllVisible(page, COUNTS[from]);
          await change(page, () => city(page).selectOption({ label: to }));
          await expect(status(page)).toHaveText(`${COUNTS[to]} of 5 parks`);
          await expectAllVisible(page, COUNTS[to]);
        });
      }
    }

    test("shows all parks after a search is clear", async ({ page }) => {
      await page.goto("/parks/?q=highland");
      await expectAllVisible(page, 1);
      await change(page, () => page.getByLabel("Search").fill(""));
      await expectAllVisible(page, 5);
    });

    test("shows the parks of each letter of a fast search", async ({ page }) => {
      await page.goto("/parks/?c=Thonotosassa");
      await change(page, async () => {
        await city(page).selectOption("");
        await page.getByLabel("Search").pressSequentially("highland", { delay: 30 });
        for (let step = 0; step < 8; step++) await page.keyboard.press("Backspace");
        await page.keyboard.type("branch", { delay: 60 });
      });
      await expect(status(page)).toHaveText("1 of 5 parks");
      await expectAllVisible(page, 1);
      await change(page, () => page.getByRole("button", { name: "Clear All Filters" }).click());
      await expectAllVisible(page, 5);
    });

    test("does not move when all matching parks are in view, and when no park matches", async ({ page }) => {
      await page.goto("/parks/");
      await expectAllVisible(page, 5);
      await watch(page);
      await change(page, () => city(page).selectOption("Tampa"));
      await expect(status(page)).toHaveText("3 of 5 parks");
      await change(page, () => page.getByRole("radio", { name: "Rubber Flooring" }).check());
      await expect(status(page)).toHaveText("0 of 5 parks");
      await page.waitForTimeout(500);
      expect((await moves(page)).moved).toBe(false);
    });

    test("stays where the visitor moves it, until the next filter change", async ({ page }) => {
      await page.goto("/parks/");
      await expectAllVisible(page, 5);
      await dragAway(page);
      await page.getByRole("button", { name: "Zoom in" }).click();
      await page.waitForTimeout(800);
      await expect(page.locator(".leaflet-marker-icon")).toHaveCount(0);
      await change(page, () => page.getByRole("checkbox", { name: "Restrooms" }).check());
      await expectAllVisible(page, 4);
    });

    test("does not move after a space in the search", async ({ page }) => {
      await page.goto("/parks/?q=park");
      await expectAllVisible(page, 4);
      await dragAway(page);
      // The map continues to move after a fast drag
      await expect(page.locator(".leaflet-map-pane")).not.toHaveClass(/leaflet-pan-anim/);
      await page.waitForTimeout(100);
      await watch(page);
      await page.waitForTimeout(300);
      expect((await moves(page)).moved).toBe(false);
      await change(page, async () => {
        await page.getByLabel("Search").press("End");
        await page.keyboard.type(" ");
        await expect(page.getByLabel("Search")).toHaveValue("park ");
      });
      await page.waitForTimeout(500);
      await expect(page.locator(".leaflet-marker-icon")).toHaveCount(0);
      expect((await moves(page)).moved).toBe(false);
      await change(page, () => page.getByRole("checkbox", { name: "Restrooms" }).check());
      await expectAllVisible(page, 3);
    });

    for (const edge of ["right", "bottom"] as const) {
      test(`shows the parks that are off the ${edge} edge`, async ({ page }) => {
        await page.goto("/parks/");
        await expectAllVisible(page, 5);
        const map = await boxOf(page.locator(".leaflet-container"));
        // Free of pins and controls
        const [x, y] = [map.x + 20, map.y + 130];
        const [endX, endY] = edge === "right" ? [map.x + map.width - 10, y] : [x, map.y + map.height - 30];
        for (let step = 0; (await page.locator(".leaflet-marker-icon").count()) > 0 && step < 4; step++) {
          await page.mouse.move(x, y);
          await page.mouse.down();
          await page.mouse.move(endX, endY, { steps: 5 });
          await page.waitForTimeout(200); // Without it, the map continues to move after the drag
          await page.mouse.up();
          await page.waitForTimeout(100);
        }
        await expect(page.locator(".leaflet-marker-icon")).toHaveCount(0);
        await change(page, () => page.getByRole("checkbox", { name: "Restrooms" }).check());
        await expectAllVisible(page, 4);
      });
    }

    test("does not animate with reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/parks/?c=Tampa");
      await expectAllVisible(page, 3);
      await watch(page);
      await change(page, () => city(page).selectOption(""));
      await expectAllVisible(page, 5);
      await page.waitForTimeout(300);
      expect(await moves(page)).toEqual({ moved: true, animated: false });
    });

    test("has the space and the zoom of the first view", async ({ page }) => {
      const places = async () => {
        await expectAllVisible(page, 3);
        await page.waitForTimeout(300);
        const all = await pins(page).evaluateAll((images) =>
          images.map((image) => {
            const { x, y } = image.getBoundingClientRect();
            return [(image as HTMLImageElement).alt, x, y] as const;
          }),
        );
        return all.sort(([a], [b]) => a.localeCompare(b));
      };
      await page.goto("/parks/?c=Tampa");
      const first = await places();
      await page.goto("/parks/?c=Largo");
      await expectAllVisible(page, 1);
      await change(page, () => city(page).selectOption("Tampa"));
      const next = await places();
      expect(next.map(([name]) => name)).toEqual(first.map(([name]) => name));
      for (const [index, [name, x, y]] of next.entries()) {
        expect(Math.abs(x - first[index]![1]), name).toBeLessThanOrEqual(2);
        expect(Math.abs(y - first[index]![2]), name).toBeLessThanOrEqual(2);
      }
    });
  });
}

test("shows the parks next to the filter sheet when the sheet leaves space", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto("/parks/?c=Thonotosassa");
  await filterButton(page).click();
  await city(page).selectOption("Tampa");
  await expectAllVisible(page, 3);
  await expect(page.getByRole("dialog")).toBeVisible();
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`shows the parks above an open preview with the motion preference ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/parks/?c=Largo");
    await pin(page, "Highland Recreation Complex").press("Enter");
    const preview = page.getByRole("dialog", { name: "Highland Recreation Complex" });
    await expect(preview).toBeVisible();
    for (const [name, count] of [["Tampa", 3], ["All cities", 5], ["Thonotosassa", 1]] as const) {
      await city(page).selectOption({ label: name });
      await expect(status(page)).toHaveText(`${count} of 5 parks`);
      await expectAllVisible(page, count);
      await page.waitForTimeout(400);
      await expectAllVisible(page, count);
      await expect(preview).toBeVisible();
    }
  });
}

test("does not move to the visitor after a filter change", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (done) => {
      Object.assign(window, { answer: () => done({ coords: { latitude: 40, longitude: -74 } } as GeolocationPosition) });
    };
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/parks/?t=rubber");
  await expect(status(page)).toHaveText("0 of 5 parks");
  await page.getByRole("button", { name: "Clear All Filters" }).click();
  await expectAllVisible(page, 5);
  await page.evaluate(() => (window as unknown as { answer: () => void }).answer());
  await page.waitForTimeout(500);
  await expectAllVisible(page, 5);
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`does not go back to the park of the preview when it has no pin, with the motion preference ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/parks/?c=Largo");
    await pin(page, "Highland Recreation Complex").press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    for (let step = 0; step < 2; step++) {
      await page.getByRole("button", { name: "Zoom out" }).click();
      await page.waitForTimeout(400);
    }
    // The zoom of the new view is different, and the park of the preview is far away
    await city(page).selectOption("Thonotosassa");
    await page.waitForTimeout(500);
    await expectAllVisible(page, 1);
  });
}

test("shows the parks when the filter changes during the animation of a zoom", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/parks/?c=Tampa");
  await expectAllVisible(page, 3);
  const isAnimated = await page.evaluate(async () => {
    document.querySelector<HTMLElement>(".leaflet-control-zoom-in")!.click();
    const frame = () => new Promise(requestAnimationFrame);
    const pane = document.querySelector(".leaflet-map-pane")!;
    for (let step = 0; step < 10 && !pane.classList.contains("leaflet-zoom-anim"); step++) await frame();
    const label = [...document.querySelectorAll("label")].find(({ textContent }) => textContent === "Fully Fenced-In")!;
    label.click();
    await frame();
    return pane.classList.contains("leaflet-zoom-anim");
  });
  expect(isAnimated).toBe(true);
  await expect(status(page)).toHaveText("2 of 5 parks");
  await page.waitForTimeout(500);
  await expectAllVisible(page, 2);
});

test("moves a pin that is below the count, the Filter button or the zoom buttons", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const cover of [status(page), filterButton(page), page.getByRole("button", { name: "Zoom out" })]) {
    await page.goto("/parks/?q=highland");
    await expectAllVisible(page, 1);
    const from = await boxOf(pin(page, "Highland Recreation Complex"));
    const to = await boxOf(cover);
    const [x, y] = [to.x + to.width / 2 - from.x - from.width / 2, to.y + to.height / 2 - from.y - from.height / 2];
    await page.mouse.move(195, 700);
    await page.mouse.down();
    await page.mouse.move(195 + x, 700 + y, { steps: 8 });
    await page.waitForTimeout(200); // Without it, the map continues to move after the drag
    await page.mouse.up();
    const box = await boxOf(pin(page, "Highland Recreation Complex"));
    expect(Math.abs(box.x + box.width / 2 - to.x - to.width / 2)).toBeLessThanOrEqual(5);
    await change(page, () => page.getByRole("checkbox", { name: "Fully Fenced-In" }).check());
    await expectAllVisible(page, 1);
  }
});

test("shows no pin below the attribution with large text, and then stays", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/parks/?c=Largo");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  await page.evaluate(() => document.fonts.ready);
  await change(page, () => city(page).selectOption(""));
  await expectAllVisible(page, 5);
  await page.waitForTimeout(400);
  await watch(page);
  await change(page, () => page.getByRole("checkbox", { name: "Restrooms" }).check());
  await page.waitForTimeout(400);
  expect((await moves(page)).moved).toBe(false);
});

test("does not continue to move on a small map with a high attribution", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 420 });
  await page.goto("/parks/?c=Largo");
  await page.addStyleTag({ content: "html { font-size: 200% } .leaflet-control-attribution { height: 150px }" });
  await change(page, () => city(page).selectOption(""));
  await expect(status(page)).toHaveText("5 of 5 parks");
  await page.waitForTimeout(800);
  await watch(page);
  await page.waitForTimeout(800);
  expect((await moves(page)).moved).toBe(false);
  await expect(page.locator(".leaflet-marker-icon").first()).toBeAttached();
});
