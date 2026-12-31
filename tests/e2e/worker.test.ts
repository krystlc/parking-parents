import { expect, test } from "./test.ts";

test("gives JSON for an API path that does not exist, also to a browser", async ({ request }) => {
  const response = await request.get("/api/nope", { headers: { "Sec-Fetch-Mode": "navigate" } });
  expect(response.status()).toBe(404);
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(await response.json()).toEqual({ ok: false, message: "Not found" });
});

test("redirects a page URL without a slash and keeps the filters", async ({ request }) => {
  const response = await request.get("/parks?f=true&t=paved", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  const location = new URL(response.headers()["location"]!, response.url());
  expect(location.pathname + location.search).toBe("/parks/?f=true&t=paved");
});

test("redirects an old share image to the image of the home page", async ({ request }) => {
  const response = await request.get("/_og/s/o_71oqtw.png");
  expect(new URL(response.url()).pathname).toBe("/og/home.png");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

// Only incorrect addresses: a correct address would start a request to Resend
test("stops the sixth signup in one minute", async ({ request }) => {
  test.setTimeout(60_000);
  // The local Worker counts for each minute of the clock. Do not let the requests go across two minutes.
  const left = 60_000 - (Date.now() % 60_000);
  if (left < 15_000) await new Promise((resolve) => setTimeout(resolve, left + 500));

  const statuses: number[] = [];
  let last: unknown;
  for (let i = 0; i < 7; i++) {
    const response = await request.post("/api/newsletter", { data: { email: "not-an-email" } });
    statuses.push(response.status());
    last = await response.json();
  }
  expect(statuses).toEqual([400, 400, 400, 400, 400, 429, 429]);
  expect(last).toMatchObject({ ok: false });
});
