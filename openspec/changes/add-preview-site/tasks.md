# Tasks

One PR. No task deploys, logs in to Cloudflare, or sends a request to Resend. Start from the commit of this plan.

## 1. Preview

- [x] 1.1 Add `wrangler.preview.jsonc`, `build:preview`, the condition in `Footer.astro`, and the two ignore entries (decisions 1 and 2). Verify: `pnpm build && pnpm build:preview` pass, and the two commands of "Same site without the newsletter" in the spec.
- [x] 1.2 Add `public/_headers` (decision 3). Verify: the file is in `dist` and in `dist-preview`, and `pnpm check:baseline` passes.

## 2. Tests

- [x] 2.1 Write `wrangler-config.test.ts`. Verify: it passes, and fails with faults 7 to 11.
- [x] 2.2 Add the second server and write `preview.test.ts`. Verify: it passes, and fails with faults 1 to 6.
- [x] 2.3 Add the preview to `verify` and `deploy:dry`. Verify: `pnpm deploy:dry` prints `--dry-run: exiting now.` two times.

## 3. Documents

- [x] 3.1 Change `docs/cutover.md` and `README.md` (decision 6). Verify: the repository has no account name and no real test address.

## 4. Checks

- [x] 4.1 Look at `/`, `/kit/` and a park page of the preview at 390, 1024 and 1440 pixels. Verify: the footer has no empty band and no hole in the rail. Put pictures for the owner outside the repository.
- [x] 4.2 Run `pnpm verify` and `openspec validate add-preview-site --strict` on a clean copy. Verify: exit code 0 for both.
