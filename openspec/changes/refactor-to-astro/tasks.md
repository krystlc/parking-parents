# Tasks

Part 1 is one PR (groups 1 to 6). Part 2 is a second PR on top of it (groups 7 to 9). No task deploys, or sends a request to Resend.

## 1. Project base (part 1)

- [x] 1.1 Take screenshots of the 11 live pages at 390 and 1280 pixels, in light and dark mode, and keep them outside the repository. Verify: 44 files.
- [x] 1.2 Delete the Nuxt, Vue and Netlify files and packages. Add the part 1 packages from the version table in `design.md`, `.node-version`, `engines`, `packageManager` and `pnpm-workspace.yaml`. Verify: `pnpm install --frozen-lockfile` passes two times without a lockfile change.
- [x] 1.3 Add `astro.config.ts`, a strict `tsconfig.json`, `global.css` with the color names and the `prose` rules, and the scripts `dev`, `build`, `check` and `test`. Verify: `pnpm check` and `pnpm build` pass with one empty page.
- [x] 1.4 Replace the stack, setup, development and build sections of `README.md`, and update `.gitignore`. Verify: each command in the README runs as written.

## 2. Content (part 1)

- [x] 2.1 Write the schemas and loaders with the four rule changes in decision 7. Verify: unit tests for each scenario in `park-content`.
- [x] 2.2 Correct the front matter of the park files: two descriptions and one repeated key. Verify: `pnpm build` passes, and `git diff content/parks` shows only these changes.
- [x] 2.3 Write the heading id plugin and set `smartPunctuation: false`. Verify: unit tests give the ids `the-clean-dry-kit`, `restrooms` and `amenities-facilities`.

## 3. Logic (part 1)

- [x] 3.1 Write filters, URL values and area check as plain functions. Verify: unit tests for the scenarios in `park-map`, with the 5 real parks.
- [x] 3.2 Move the distance function and write the nearby list. Verify: unit tests give all 15 distances in `baseline/README.md`.
- [x] 3.3 Write the cluster input function. Verify: unit tests give the cluster numbers in `park-map`, and the coordinate order is longitude, latitude.
- [x] 3.4 Write the favorites store with the old key and id form. Verify: unit tests for the 3 favorites scenarios.
- [x] 3.5 Write the report age and 7 day functions. Verify: unit tests pass with `TZ=UTC` and with `TZ=America/New_York`.

## 4. Pages and metadata (part 1)

- [x] 4.1 Write the base layout with header, footer without the newsletter form, metadata, canonical link and safe JSON-LD. Verify: a unit test for the `</script>` scenario, and `pnpm build` passes.
- [x] 4.2 Write the home, blog and 404 pages. Verify: the `site-pages` scenarios for these pages.
- [x] 4.3 Write the park and field report pages with breadcrumbs, cards, report list, nearby parks and the script for age and alert. Verify: the `park-details` scenarios other than favorites.
- [x] 4.4 Write `kit.mdx` with the table of contents and the copy buttons. Verify: the `kit-checklist` scenarios by hand. Group 6 makes them automatic.
- [x] 4.5 Write the share image endpoint, the sitemap endpoint and `_redirects`. Verify: `file dist/og/**/*.png` shows 1200 x 600 for 9 files, and the sitemap has 11 `loc` values.
- [x] 4.6 Copy the baseline files to `tests/baseline` and write `scripts/check-baseline.ts` with the approved differences. Verify: `pnpm check:baseline` passes, and fails for each of the two failure scenarios in `site-pages` and `seo-metadata`.

## 5. Islands (part 1)

- [x] 5.1 Write the map island: tiles, clusters, start view, area search, and marker images. Verify: by hand, the `park-map` scenarios for start view and clusters.
- [x] 5.2 Add the filter panel, URL state and preview. Verify: by hand, the `park-map` scenarios for filters, URL, panel and preview.
- [x] 5.3 Write the Save button island. Verify: component tests for the favorites scenarios.

## 6. Checks for part 1

- [x] 6.1 Add Playwright with `astro preview` as the server, blocked map tiles, and tests for the map, filters, URL, panel, preview, favorites, table of contents and copy. Verify: `pnpm test:e2e` passes 3 times in sequence.
- [x] 6.2 Add `pnpm verify` with check, test, build, baseline check and browser tests. Verify: it passes on a clean copy.
- [x] 6.3 Compare new screenshots with the screenshots from 1.1. Verify: the PR lists each difference, and each one is in decision 12 or is corrected.

## 7. Worker and API (part 2)

- [x] 7.1 Add hono, resend and wrangler, `wrangler.jsonc`, `.dev.vars.example`, the generated Worker types and a type check for `worker/`. Verify: `pnpm check` passes and git ignores `.dev.vars`.
- [x] 7.2 Write the test setup that rejects each `fetch` without a stub, and then the newsletter route. Verify: unit tests for each `newsletter-signup` scenario of the API.
- [x] 7.3 Add `deploy:dry` and make the browser tests use `wrangler dev`. Verify: the `site-delivery` scenarios for dry run and API path, and the redirect scenarios in `site-pages`.
- [x] 7.4 Test the rate limit with 7 requests that have an incorrect address. Verify: the statuses are 400 five times and then 429 two times.
- [x] 7.5 Make the report loader find the front matter with the same rule as Astro (`extractFrontmatter`), or accept only text dates. Verify: a unit test with a byte order mark at the file start and a `date:` line in the body never gives the date from the body.
- [x] 7.6 Keep the Save button visible when the browser blocks storage. Verify: a component test in which access to `localStorage` throws shows the button in the state that is not saved.

## 8. Newsletter form (part 2)

- [x] 8.1 Write the form island and add it to the footer. Verify: component tests for success, failure and a second send, and a browser test with a stub for `/api/newsletter`.
- [x] 8.2 Search the client files for secrets. Verify: the canary scenario in `site-delivery`.

## 9. Final checks (part 2)

- [x] 9.1 Add the dry run to `pnpm verify`. Verify: it passes on a clean copy without Cloudflare credentials.
- [x] 9.2 Add `docs/cutover.md` with the cutover list and the rollback from `design.md`, and a link in the README. Verify: a reviewer finds each of the 9 steps.
- [x] 9.3 Search for old platform names and unused packages. Verify: the two search scenarios in `site-delivery`.
- [x] 9.4 Remove the word "Nuxt" from the three roadmap lines in `README.md`. Verify: the search for the old platform in `site-delivery` gives no result.
- [x] 9.5 Test the scenario "Metadata that is not approved": change the title of `/kit/` in the build. Verify: `pnpm check:baseline` prints `/kit/`, the old title and the new title, and its exit code is not 0.
- [x] 9.6 Run `pnpm verify` as one command on a clean copy. Verify: the exit code is 0, and the log shows all its parts.

## Workflow follow-up

- Archive the change after both PRs merge.
- Make tickets for the defects that have the action "Separate ticket" in `design.md`.
