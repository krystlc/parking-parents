import { test as base } from "@playwright/test";

/** Each test stays on this computer: the browser blocks the map tiles and all other hosts. */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(
      (url) => url.hostname !== "localhost",
      (route) => route.abort(),
    );
    await use(context);
  },
});
export { expect } from "@playwright/test";
