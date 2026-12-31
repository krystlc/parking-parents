import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:4321";

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: true,
  fullyParallel: true,
  use: { ...devices["Desktop Chrome"], baseURL: url },
  // `--ignore-lock` keeps the server in the foreground, so that Playwright can stop it
  webServer: { command: "pnpm preview --ignore-lock", url },
});
