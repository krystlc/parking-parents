# Tasks

One PR. The groups are in sequence. No task deploys. Start from the commit of this plan.

## 1. One set of filters

- [ ] 1.1 Change `filters.ts` (decision 1), and the unit tests in the table of decision 10. Add unit tests for the city, restrooms, `t=grass` and an unknown city. Verify: `pnpm test` passes, and fails with faults 10, 11 and 12.
- [ ] 1.2 Give the map page `city` and `restrooms`, and add the two controls, the number on the Filter button and `select` in `use-wide.ts` (decision 5). Verify: the present map tests pass with only the changes of decision 10, and the new tests fail with faults 13 and 14.

## 2. Address and links

- [ ] 2.1 Change `ParkCard.astro` and `ParkFilter.astro` with its script (decisions 1, 2 and 4). Verify: the new home tests pass, and fail with faults 5, 6, 7, 8 and 9.
- [ ] 2.2 Write the filters into the links on the two pages (decision 3). Verify: `filter-links.test.ts` passes, with the test of the same parks on the two pages, and fails with faults 1, 2, 3 and 4.

## 3. Share button

- [ ] 3.1 Write `ShareScript.astro` and add the button in the three positions (decision 6). Verify: the new tests pass, and fail with faults 15 and 16.

## 4. Checks

- [ ] 4.1 Add the addresses of decision 10 to the width tests. Verify: they pass at 320 pixels with 100% and 200% text.
- [ ] 4.2 Run the size commands. Verify: the results are in the limits, and fault 17 breaks a limit.
- [ ] 4.3 Look at `/?t=paved&q=park` and `/parks/?c=Tampa&r=true` at 320, 390, 1024 x 768 and 1440 pixels, light and dark, and with the sheet open at 390. Verify: pictures for the owner, outside the repository.
- [ ] 4.4 Run `pnpm verify` and `openspec validate share-filter-links --strict` on a clean copy. Verify: exit code 0 for both.
