import { expect, test } from "./test.ts";

// Each test answers `/api/newsletter` in the browser, so no request goes to the Worker

test("signs up from the footer", async ({ page }) => {
  const requests: unknown[] = [];
  await page.route("**/api/newsletter", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ json: { ok: true, message: "Welcome to the family! Check your inbox soon." } });
  });
  await page.goto("/kit/");
  const footer = page.getByRole("contentinfo");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.locator("astro-island:not([ssr])")).toHaveCount(1);
  await footer.getByLabel("Email").fill("parent@example.com");
  await footer.getByRole("button", { name: "Subscribe" }).click();
  await expect(footer.getByRole("status")).toContainText("You're in the club!");
  await expect(footer.getByLabel("Email")).toHaveCount(0);
  expect(requests).toEqual([{ email: "parent@example.com" }]);
});

test("shows a failure and keeps the address", async ({ page }) => {
  await page.route("**/api/newsletter", (route) =>
    route.fulfill({ status: 502, json: { ok: false, message: "Could not sign you up at this time." } }),
  );
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.locator("astro-island:not([ssr])")).toHaveCount(1);
  await footer.getByLabel("Email").fill("parent@example.com");
  await footer.getByLabel("Email").press("Enter");
  await expect(footer.getByRole("alert")).toHaveText("Could not sign you up at this time.");
  await expect(footer.getByLabel("Email")).toHaveValue("parent@example.com");
});

test("moves the focus to the success text", async ({ page }) => {
  await page.route("**/api/newsletter", (route) => route.fulfill({ json: { ok: true, message: "Welcome" } }));
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.locator("astro-island:not([ssr])")).toHaveCount(1);
  await footer.getByLabel("Email").fill("parent@example.com");
  await footer.getByLabel("Email").press("Enter");
  await expect(page.locator(":focus")).toContainText("You're in the club!");
});
