# Tasks

One PR. Groups 1 to 5 are in sequence. No task deploys, or sends a request to Resend. Start from the commit of this plan.

## 1. Parts

- [x] 1.1 Make the mockup pictures of `design.md`, decision 12, step 1, outside the repository. Verify: the pictures have the styles and fonts, or the report names the blocked hosts.
- [x] 1.2 Add the tones to `Card.astro` and write `ui/option.ts`. Verify: `pnpm check` passes.
- [x] 1.3 Change the newsletter form to two rows and remove the `end` variant of `Input`. Verify: the present newsletter tests pass without a change.

## 2. Page structure and home page

- [x] 2.1 Add `rail` to `Base.astro`, and change the header, the footer and the container width. Verify: the present tests in `pages.test.ts`, `newsletter.test.ts` and `width.test.ts` pass without a change.
- [x] 2.2 Write `ParkFilter.astro`, `ParkCard.astro` and `LinkTile.astro`, and use them in `index.astro` with the content of decision 1. Verify: the two search commands of "Real content only" have no result.
- [x] 2.3 Add the `h1` of the blog and of the map page. Verify: the `h1` command in the spec.
- [x] 2.4 Write `tests/e2e/home.test.ts`. Verify: it passes, and fails with faults 1, 2 and 3.
- [x] 2.5 Make the home page pairs of decision 12 at 1440, 1024 and 390 pixels. Compare them with decision 1 and decision 10, and correct each difference that is not there.

## 3. Map page

- [x] 3.1 Write `use-wide.ts` and `FilterFields.tsx`, and show the filters in the rail from 1024 pixels. Change only the test lines in decision 11. Verify: all present map tests pass.
- [x] 3.2 Add the pins, the selected pin, the count and the keyboard. Verify: the new tests pass, and fail with fault 4.
- [x] 3.3 Add `side="float"` and the focus return to the map. Verify: the new tests pass, and fail with fault 5.
- [x] 3.4 Correct A, B and C of decision 8. Verify: the new tests pass, and fail with faults 6, 7 and 8.
- [x] 3.5 Make the map pair of decision 12, and the three pictures with an open preview.

## 4. Theme tests and sizes

- [x] 4.1 Add the four tests for the theme corrections, and the contrast test with the floating preview. Verify: they fail with faults 9, 10, 11, 12 and 14.
- [x] 4.2 Add the width tests at five widths and with 200% text, and correct the pages. Verify: they pass, and fail with fault 13.
- [x] 4.3 Compare the script sizes and the island count with the spec. Verify: the commands in the spec.

## 5. Checks

- [x] 5.1 Use `/`, `/parks/` and `/kit/` with the keyboard only, at 390 and 1280 pixels. Verify: each control shows its ring, and the sequence agrees with decision 3.
- [x] 5.2 Make all pictures of decision 12. Verify: 120 pictures of the pages, the pairs, and a list of visible differences for the PR.
- [x] 5.3 Run `pnpm verify` and `openspec validate refactor-layout --strict` on a clean copy. Verify: exit code 0 for both, and the `git diff --stat` command of the spec is empty.

## 6. Corrections after the independent check

- [x] 6.1 Correct the filter after Back, the focus at 1024 pixels and after a click on a cluster, the position of the pin, and the height of the header in the rail. Verify: the new tests pass, and fail without the corrections.
- [x] 6.2 Let the text wrap at 200% (decision 13). Verify: the width test passes at six widths, and fails without the corrections.
- [x] 6.3 Add a test for each of the faults 15 to 20. Verify: each fault makes a test fail.
- [x] 6.4 Run `pnpm verify` and `openspec validate refactor-layout --strict` on a clean copy. Verify: exit code 0 for both.

## 7. Corrections after the second check

- [x] 7.1 Make the table box usable with the keyboard, keep words whole, put the focus on the preview, and keep the pin in the map after a zoom. Verify: the new tests pass, and fail without the corrections.
- [ ] 7.2 Run `pnpm verify` and `openspec validate refactor-layout --strict` on a clean copy. Verify: exit code 0 for both.
