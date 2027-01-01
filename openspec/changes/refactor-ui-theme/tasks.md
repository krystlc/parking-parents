# Tasks

One PR. Groups 1 to 4 are in sequence. No task deploys, or sends a request to Resend.

## 1. Tokens and fonts

- [ ] 1.1 Take screenshots of all 12 pages at 390 and 1280 pixels, in light and dark mode, and keep them outside the repository. Verify: 48 files.
- [ ] 1.2 Add and remove the packages of `design.md`, decisions 6, 9 and 10, with exact versions. Verify: `pnpm install --frozen-lockfile` passes two times without a lockfile change.
- [ ] 1.3 Replace the theme part of `global.css`: fonts, colors, type scale, corners, motion, `prose` rules and cluster marker. Delete the `--ui-*` names. Verify: `git grep -n "\-\-ui-" -- src` shows only the container width.
- [ ] 1.4 Write `tests/unit/theme.test.ts`. Verify: it passes, and fails with fault 1.

## 2. Static parts

- [ ] 2.1 Write `ui/button.tsx`, `ui/badge.ts` and `ui/Card.astro`. Keep only `container` in `src/lib/classes.ts`. Verify: `pnpm check` passes.
- [ ] 2.2 Use them in the Astro components, layouts and pages, with the name table in decision 4. Keep the elements and the text. Verify: the palette search in the spec has no result.
- [ ] 2.3 Change the colors and fonts of the share images. Verify: `pnpm build && pnpm check:baseline` passes, and the text of `dist/og/kit.png` is inside the image.

## 3. Islands

- [ ] 3.1 Write `ui/input.tsx`. Use it and the button in `NewsletterForm` and `SaveButton`. Verify: the present component tests pass without a change.
- [ ] 3.2 Move the focus to the success text after a signup, and replace the endless pulse animation. Add the browser test. Verify: the test fails with fault 8.
- [ ] 3.3 Give the check boxes, radio buttons and the Filter button the new classes. Verify: the present filter tests pass.
- [ ] 3.4 Write `ui/sheet.tsx` with the rules of decision 3, use it in `FilterPanel` and `ParkPreview`, and delete `Panel.tsx`. Add the two map tests. Verify: all map tests pass, and fail with faults 3, 4 and 5.

## 4. Checks

- [ ] 4.1 Write `tests/e2e/theme.test.ts`. Verify: it passes, and fails with faults 2, 6, 7 and 9.
- [ ] 4.2 Compare the sizes and the island count with the limits in the spec. Verify: the commands in the spec.
- [ ] 4.3 Change the styling line in `README.md` (theme file and `src/components/ui/`). Verify: the paths exist.
- [ ] 4.4 Take the screenshots of 1.1 again and compare them with the guide. Verify: 48 files, and a list of visible differences for the PR.
- [ ] 4.5 Run `pnpm verify` on a clean copy. Verify: exit code 0, and `git diff --stat main -- content worker public tests/baseline scripts` is empty.
