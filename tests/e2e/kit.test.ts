import type { Page } from "@playwright/test";
import { expect, test } from "./test.ts";

const contents = (page: Page) => page.getByRole("navigation", { name: "On this page" });
const infantCopy = (page: Page) => page.locator("[data-checklist='The Infant Bag']").getByRole("button");

test("moves to a heading from the table of contents", async ({ page }) => {
  await page.goto("/kit/");
  await expect(contents(page).getByRole("link")).toHaveText(["Infant", "Toddler", "Preschooler"]);
  for (const name of ["Preschooler", "Toddler", "Infant"]) {
    await contents(page).getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { name, exact: true })).toBeInViewport();
  }
});

test("marks the active section", async ({ page }) => {
  await page.goto("/kit/");
  await page.locator("#toddler").evaluate((heading) => {
    window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 60);
  });
  const active = contents(page).locator("[aria-current]");
  await expect(active).toHaveCount(1);
  await expect(active).toHaveText("Toddler");
});

test("hides the table of contents on a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 767, height: 800 });
  await page.goto("/kit/");
  await expect(contents(page)).toBeHidden();
  await page.setViewportSize({ width: 768, height: 800 });
  await expect(contents(page)).toBeVisible();
});

test("keeps straight quotation marks", async ({ page }) => {
  await page.goto("/kit/");
  await expect(page.locator("#the-clean-dry-kit")).toHaveText('The "Clean & Dry" Kit');
});

test("copies the infant list", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/kit/");
  await expect(page.getByRole("button", { name: "Copy to Notes" })).toHaveCount(3);
  await page.clock.install();
  await infantCopy(page).click();
  await expect(infantCopy(page)).toHaveText("Copied to Clipboard!");
  const lines = (await page.evaluate(() => navigator.clipboard.readText())).split("\n");
  expect(lines[0]).toBe("The Infant Bag");
  expect(lines.filter((line) => line.startsWith("[ ] "))).toHaveLength(3);
  expect(lines).toContain("[ ] Portable Fan: Essential for stroller naps.");
  expect(lines.at(-1)).toBe("Shared from ParkScout");
  await page.clock.runFor(1900);
  await expect(infantCopy(page)).toHaveText("Copied to Clipboard!");
  await page.clock.runFor(200);
  await expect(infantCopy(page)).toHaveText("Copy to Notes");
});

test("does not show a success when the browser rejects the copy", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => {
      document.documentElement.dataset.rejected = "true";
      return Promise.reject(new Error("rejected"));
    };
  });
  await page.goto("/kit/");
  await infantCopy(page).click();
  await expect(page.locator("html[data-rejected]")).toHaveCount(1);
  await expect(infantCopy(page)).toHaveText("Copy to Notes");
});
