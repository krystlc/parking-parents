# Proposal

## Why

Ticket BAD-86. The owner wants to see the new site live at a test address before the domain moves. A deploy is not possible now: `wrangler.jsonc` requires two Resend secrets, and the Resend account does not exist. The launch on the domain stays on hold.

## What Changes

- New `wrangler.preview.jsonc`: a second Worker, `parking-parents-preview`. It has only static files: no Worker code, no secret, no API.
- New command `pnpm build:preview`. It builds the same site into `dist-preview`, without the newsletter card.
- New `public/_headers`: search engines ignore each `workers.dev` address. On the real domain, the rule does not apply.
- `pnpm verify` also builds and tests the preview.
- `docs/cutover.md`: how to deploy, check, update and remove the preview, and three additions to the launch steps.

`wrangler.jsonc` does not change. A launch deploy without the two secrets still stops.

Not in this change: a deploy, a Cloudflare login, a DNS change, a Resend account, new content, an automatic deploy.

## Capabilities

### New Capabilities

- `preview-site`: the site at a test address, without the newsletter, and hidden from search engines.

### Modified Capabilities

- `site-layout`: the preview has no newsletter form.

The base text of `site-layout` is in the change `refactor-layout`, which is not archived. Archive it first.

## Impact

- New files: `wrangler.preview.jsonc`, `public/_headers`, `tests/unit/wrangler-config.test.ts`, `tests/e2e/preview.test.ts`.
- Changed files: `src/components/Footer.astro`, `package.json` (scripts only), `playwright.config.ts`, `tsconfig.json`, `.gitignore`, `README.md`, `docs/cutover.md`.
- No new package. No change in `worker/`, `wrangler.jsonc`, the content, the metadata or the baseline.
- BAD-80 changes none of these files.
