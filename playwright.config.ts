import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:4321";
const previewUrl = "http://localhost:4322";
const state = ".wrangler/e2e";
const previewState = ".wrangler/e2e-preview";

// Wrangler writes only in the state folder, and sends nothing to Cloudflare
const local = (folder: string) => ({
  WRANGLER_LOG_PATH: `${folder}/logs`,
  WRANGLER_REGISTRY_PATH: `${folder}/registry`,
  WRANGLER_SEND_METRICS: "false",
  CLOUDFLARE_CF_FETCH_ENABLED: "false",
});

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: true,
  fullyParallel: true,
  use: { ...devices["Desktop Chrome"], baseURL: url },
  webServer: [
    {
      // The rate limit counts stay in the state folder, so each run starts with an empty one
      command: `rm -rf ${state} && wrangler dev --port 4321 --env-file .dev.vars.example --persist-to ${state}`,
      url,
      env: {
        // Values in the shell go before the file. These values are not real, so no test can use a real key.
        RESEND_API_KEY: "not-a-real-key",
        RESEND_AUDIENCE_ID: "not-a-real-audience",
        ...local(state),
      },
    },
    {
      // A second inspector port, because the first server has the default one
      command: `rm -rf ${previewState} && wrangler dev --config wrangler.preview.jsonc --port 4322 --inspector-port 9230 --persist-to ${previewState}`,
      url: previewUrl,
      env: local(previewState),
    },
  ],
});
