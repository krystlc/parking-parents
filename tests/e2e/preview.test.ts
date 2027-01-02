import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const site = "http://localhost:4321";
const preview = "http://localhost:4322";
const routes = readFileSync("tests/baseline/routes.txt", "utf8").trim().split("\n");

test("the preview has all paths, and no page has the newsletter", async ({ request }) => {
  expect(routes).toHaveLength(15);
  for (const route of [...routes, "/nope/"]) {
    const response = await request.get(preview + route);
    expect(response.status(), route).toBe(route === "/nope/" ? 404 : 200);
    const body = await response.text();
    if (route === "/nope/") expect(body).toContain("Page not found");
    // The sitemap has no page text
    if (route !== "/sitemap.xml") expect(body, route).not.toMatch(/id="email"|NewsletterForm|Subscribe|newsletter|sign ?up/i);
  }
});

test("the site keeps the newsletter form", async ({ request }) => {
  const body = await (await request.get(`${site}/`)).text();
  expect(body).toContain('id="email"');
});

test("the preview has no API", async ({ request }) => {
  const response = await request.post(`${preview}/api/newsletter`, { data: { email: "parent@example.com" } });
  expect(response.status()).toBe(405);
});

for (const [name, server] of Object.entries({ site, preview })) {
  test(`search engines ignore only the workers.dev address of the ${name}`, async ({ request }) => {
    for (const path of ["/", "/nope/", "/og/home.png"]) {
      const robots = async (host: string) => {
        const response = await request.get(server + path, { headers: { Host: host } });
        expect(response.status(), path).toBe(path === "/nope/" ? 404 : 200);
        return response.headers()["x-robots-tag"];
      };
      expect(await robots("parking-parents.example.workers.dev"), path).toBe("noindex");
      expect(await robots("parkingparents.com"), path).toBeUndefined();
    }
  });
}
