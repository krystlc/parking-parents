import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:4321";
const state = ".wrangler/e2e";

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: true,
  fullyParallel: true,
  use: { ...devices["Desktop Chrome"], baseURL: url },
  webServer: {
    // The rate limit counts stay in the state folder, so each run starts with an empty one
    command: `rm -rf ${state} && wrangler dev --port 4321 --env-file .dev.vars.example --persist-to ${state}`,
    url,
    env: {
      // Values in the shell go before the file. These values are not real, so no test can use a real key.
      RESEND_API_KEY: "not-a-real-key",
      RESEND_AUDIENCE_ID: "not-a-real-audience",
      WRANGLER_LOG_PATH: `${state}/logs`,
      WRANGLER_REGISTRY_PATH: `${state}/registry`,
      WRANGLER_SEND_METRICS: "false",
      CLOUDFLARE_CF_FETCH_ENABLED: "false",
    },
  },
});
