import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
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

/** The text that is outside an ancestor with a background, a border or a clip. A box with a scroll bar shows all its text. */
const cutText = (page: Page) =>
  page.evaluate(() => {
    const cut = new Set<string>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement!;
      const isForScreenReader = (element: Element | null): boolean =>
        element !== null && (getComputedStyle(element).clipPath !== "none" || isForScreenReader(element.parentElement));
      if (!node.textContent!.trim() || !parent.checkVisibility() || isForScreenReader(parent)) continue;
      if (parent.closest("script, style, .leaflet-container")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()];
      for (let box: Element = parent; box !== document.body; box = box.parentElement!) {
        const style = getComputedStyle(box);
        if (style.display === "inline" || style.display === "contents") continue;
        if (style.overflowX === "auto") break;
        const isBox =
          style.backgroundColor !== "rgba(0, 0, 0, 0)" || style.borderRightWidth !== "0px" || style.overflowX !== "visible";
        const { left, right } = box.getBoundingClientRect();
        if (isBox && lines.some((line) => line.left < left - 1 || line.right > right + 1)) cut.add(node.textContent!.trim());
      }
    }
    return [...cut];
  });

/** The words with a line break inside. The break can be only after a hyphen or a slash, or at a dash. */
const brokenWords = (page: Page, minimum: number) =>
  page.evaluate((minimum) => {
    const broken: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement!;
      if (!parent.checkVisibility() || parent.closest("script, style, .sr-only, .leaflet-container")) continue;
      for (const { 0: word, index } of node.textContent!.matchAll(/[^\s/–—-]+/g)) {
        const range = document.createRange();
        const letters = [...word.matchAll(/./gsu)].map((letter) => {
          range.setStart(node!, index + letter.index);
          range.setEnd(node!, index + letter.index + letter[0].length);
          return range.getBoundingClientRect();
        });
        const width = letters.reduce((sum, letter) => sum + letter.width, 0);
        if (letters.at(-1)!.top > letters[0]!.top + 4 && width <= minimum) broken.push(word);
      }
    }
    return broken;
  }, minimum);

for (const width of [320, 360, 390, 768, 1024, 1440]) {
  for (const text of ["100%", "200%"]) {
    test(`has no page that is wider than ${width} pixels with a text size of ${text}`, async ({ page }) => {
      // In this week the alert with a recent report is visible
      await page.clock.setFixedTime(new Date("2026-02-25T12:00:00-05:00"));
      await page.setViewportSize({ width, height: 800 });
      for (const path of pages) {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        await page.addStyleTag({ content: `html { font-size: ${text} }` });
        await page.evaluate(() => document.fonts.ready);
        // On the map page, the body hides its overflow
        const pageWidth = await page.evaluate(() =>
          Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
        );
        expect.soft(pageWidth, path).toBeLessThanOrEqual(width);
        expect.soft(await cutText(page), path).toEqual([]);
        // At 320 pixels, a word that is wider than the content can break
        expect.soft(await brokenWords(page, width === 320 ? 288 : Infinity), path).toEqual([]);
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

for (const [path, name] of [
  ["/parks/highland-recreation-complex/2026-02-15/", "Amenities & Facilities"],
  ["/parks/julian-b-lane-park/2026-02-22/", "Amenities & Logistics"],
] as const) {
  test(`scrolls the table of ${path} with the keyboard`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    const region = page.getByRole("region", { name, exact: true });
    await expect(region.getByRole("table")).toBeVisible();
    // Chromium does not need it, but WebKit does
    await expect(region).toHaveAttribute("tabindex", "0");
    await region.focus();
    await expect(region).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  });
}

for (const text of ["100%", "200%"]) {
  for (const path of [`/?q=${"abcdefgh".repeat(5)}&t=paved`, "/parks/?c=Thonotosassa&r=true"]) {
    test(`shows all of the filters of ${path} at 320 pixels with a text size of ${text}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(path);
      await page.addStyleTag({ content: `html { font-size: ${text} }` });
      await page.evaluate(() => document.fonts.ready);
      const isMap = path.startsWith("/parks/");
      if (isMap) await page.getByRole("button", { name: /^Filter/ }).click();
      const filters = isMap ? page.getByRole("dialog") : page.locator("[data-park-filter]");
      const share = filters.getByRole("button", { name: "Share this list" });
      await share.scrollIntoViewIfNeeded();
      await expect(share).toBeInViewport({ ratio: 1 });
      const pageWidth = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
      expect.soft(pageWidth).toBeLessThanOrEqual(320);
      expect.soft(await filters.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
      expect.soft(await cutText(page)).toEqual([]);
      // The result of a copy is the longest text of the button
      await page.evaluate(() => {
        Object.defineProperty(navigator, "share", { value: undefined });
        Object.defineProperty(navigator, "clipboard", { value: undefined });
      });
      await share.click();
      await expect(filters.getByText("Copy the link from the address bar")).toBeVisible();
      expect.soft(await cutText(page)).toEqual([]);
    });
  }
}

for (const width of [320, 1024, 1280, 1440]) {
  test(`shows the full name of each city in the City field with large text at ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/parks/?c=Thonotosassa");
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    await page.evaluate(() => document.fonts.ready);
    if (width < 1024) await page.getByRole("button", { name: /^Filter/ }).click();
    const sizes = await page.getByRole("combobox", { name: "City" }).evaluate((field: HTMLSelectElement) => {
      // The browser cuts the text of a `select`, and `scrollWidth` does not show it
      const { font, letterSpacing, paddingLeft, paddingRight } = getComputedStyle(field);
      const copy = document.body.appendChild(document.createElement("span"));
      Object.assign(copy.style, { font, letterSpacing, position: "absolute", whiteSpace: "nowrap" });
      const names = [...field.options].map(({ text }) => {
        copy.textContent = text;
        return { text, needed: copy.getBoundingClientRect().width };
      });
      const end = field.getBoundingClientRect().right - parseFloat(paddingRight);
      return {
        names,
        space: field.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight),
        arrow: field.parentElement!.querySelector("svg")!.getBoundingClientRect().left - end,
      };
    });
    expect(sizes.names).toHaveLength(4);
    for (const { text, needed } of sizes.names) expect.soft(needed, text).toBeLessThanOrEqual(sizes.space);
    expect(sizes.arrow).toBeGreaterThanOrEqual(0);
  });
}
