# Tasks

One PR. Groups 1 to 4 are in sequence. No task deploys, or sends a request to Resend.

## 1. Tokens and fonts

- [x] 1.1 Take screenshots of all 12 pages at 390 and 1280 pixels, in light and dark mode, and keep them outside the repository. Verify: 48 files.
- [x] 1.2 Add and remove the packages of `design.md`, decisions 6, 9 and 10, with exact versions. Verify: `pnpm install --frozen-lockfile` passes two times without a lockfile change.
- [x] 1.3 Replace the theme part of `global.css`: fonts, colors, type scale, corners, motion, `prose` rules and cluster marker. Delete the `--ui-*` names. Verify: `git grep -n "\-\-ui-" -- src` shows only the container width.
- [x] 1.4 Write `tests/unit/theme.test.ts`. Verify: it passes, and fails with fault 1.

## 2. Static parts

- [x] 2.1 Write `ui/button.tsx`, `ui/badge.ts` and `ui/Card.astro`. Keep only `container` in `src/lib/classes.ts`. Verify: `pnpm check` passes.
- [x] 2.2 Use them in the Astro components, layouts and pages, with the name table in decision 4. Keep the elements and the text. Verify: the palette search in the spec has no result.
- [x] 2.3 Change the colors and fonts of the share images. Verify: `pnpm build && pnpm check:baseline` passes, and the text of `dist/og/kit.png` is inside the image.

## 3. Islands

- [x] 3.1 Write `ui/input.tsx`. Use it and the button in `NewsletterForm` and `SaveButton`. Verify: the present component tests pass without a change.
- [x] 3.2 Move the focus to the success text after a signup, and replace the endless pulse animation. Add the browser test. Verify: the test fails with fault 8.
- [x] 3.3 Give the check boxes, radio buttons and the Filter button the new classes. Verify: the present filter tests pass.
- [x] 3.4 Write `ui/sheet.tsx` with the rules of decision 3, use it in `FilterPanel` and `ParkPreview`, and delete `Panel.tsx`. Add the two map tests. Verify: all map tests pass, and fail with faults 3, 4 and 5.

## 4. Checks

- [x] 4.1 Write `tests/e2e/theme.test.ts`. Verify: it passes, and fails with faults 2, 6, 7 and 9.
- [x] 4.2 Compare the sizes and the island count with the limits in the spec. Verify: the commands in the spec.
- [x] 4.3 Change the styling line in `README.md` (theme file and `src/components/ui/`). Verify: the paths exist.
- [x] 4.4 Take the screenshots of 1.1 again and compare them with the guide. Verify: 48 files, and a list of visible differences for the PR.
- [x] 4.5 Run `pnpm verify` on a clean copy. Verify: exit code 0, and `git diff --stat main -- content worker public tests/baseline scripts` is empty.

## 5. Corrections after the validation

- [x] 5.1 Correct the focus rings on the map and in the header. Verify: the ring tests in `tests/e2e/theme.test.ts` and `tests/unit/theme.test.ts` pass.
- [x] 5.2 Correct the sheets: two fast clicks, large text, a very long word, height, corners and shadow. Verify: the new tests in `tests/e2e/map.test.ts` pass.
- [x] 5.3 Correct the breadcrumb and the distance badges. Verify: the new tests in `tests/e2e/width.test.ts` pass.
- [x] 5.4 Remove the shadow of a card before hover, and use the weight of the guide for the copyright line. Give the reason for each other difference in `design.md`, decision 12. Verify: the card test in `tests/e2e/theme.test.ts` passes.
