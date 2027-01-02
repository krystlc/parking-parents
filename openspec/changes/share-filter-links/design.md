# Design

## Context

See `proposal.md` for the reason. Facts that control the design:

- The map reads and writes `q`, `f`, `s` and `t` (`src/lib/filters.ts`, React). The home page has city, fenced, shade and restrooms in a script of 299 bytes, and no address.
- `?t=grass` is a correct value now, but the map has no control for grass. It hides all parks, and the visitor cannot see why.
- The old site used `r` for restrooms. Its links always had `r=false`.
- Limits, gzip: map file 98,000 bytes (now 91,822), all other files 79,500 (now 78,931), scripts in the home page 1,000 (now 299).

A trial build in a temporary copy confirmed the sizes in `proposal.md`, and that `pnpm check:baseline` passes. The home script of the trial also ran in jsdom with seven addresses. Chromium does not start in the sandbox of the planner, so **nobody has seen this in a browser**.

## Goals / Non-Goals

**Goals:** one address gives the same parks on the two pages. A visitor can see each filter that hides a park.

**Non-Goals:** share buttons for other things, a store for the last filters, filters on the other pages.

## Decisions

### 1. One set of filters

| Key | Filter | Value | Home page | Map page |
| --- | --- | --- | --- | --- |
| `q` | Text in the name or street | Any text | Chip "Search: …", only when active | Search field |
| `c` | City | A city of the parks, same letter case | City buttons (present) | New: `select` "City", first choice "All cities" |
| `f` | Fully Fenced-In | `true` | Present chip | Present check box |
| `s` | Shaded Play Area | `true` | Present chip | Present check box |
| `r` | Restrooms | `true` | Present chip | New check box |
| `t` | Surface | `paved`, `rubber`, `woodchips` | Chip, only when active | Present radio buttons |

- The first value of a key counts. An incorrect value is the same as no value, also an unknown city and `t=grass`.
- `filters.ts` has the lists `FLAGS` and `SURFACES` (moved from `FilterFields.tsx`). The type of `t` comes from `SURFACES`, so each correct value has a control. `parseFilters(query, cities)` gets the cities, because the content decides them.
- The sequence of the keys has no meaning. The map writes `q`, `c`, `f`, `s`, `r`, `t`.

**A filter that the page does not usually show.** The home page applies it and shows it as an active chip in "Must-haves". The visitor switches it off with one click. After this, the chip stays until the next load, so that the focus does not go away. Alternatives: (a) ignore the filter and keep it in the links: then one link shows different parks on the two pages; (b) a search field and surface buttons on the home page: a larger layout for a rare case.

### 2. The address is the source

- At each load, a page reads the address, sets its controls, and writes the address again with only the active filters. Unknown keys go away. Thus the address is always equal to what the visitor sees, and the share button can use it.
- Each change uses `history.replaceState`, as on the map now. One page has one history entry.
- Back goes to the filters that the page had when the visitor left it. Changes on the map do not go back into an old entry of the home page. The brand link of the map does carry them.
- Home page: also read the address on `pageshow`. A browser can restore the inputs after the script runs (the correction of BAD-50). The address wins.

### 3. Links

- On the home page: each link with the path `/parks/` (now four: header, hero, "Open the map", footer). On the map page: each link with the path `/` (the brand).
- The script changes the real `href`, so a new tab and "Copy link address" are correct. No click handler.
- Loop over `document.links`, and compare `origin` and `pathname`. Two links on the map go to `https://www.openstreetmap.org/` and `https://leafletjs.com`: they also have the path `/`, and they must not get the filters. Write `link.href = path + query`, not `link.search`, which makes the address absolute.
- Do not match `/parks/<park>/`.
- The link of a page to itself stays without filters: the brand on the home page and "Parks" on the map are a clean start.
- The park pages, the blog and the Kit do not get the filters. From there, Back has them. Question 3.

### 4. Two scripts, one list

A runtime module that the two pages use becomes a file of its own. In the trial, the other files were then 80,465 bytes, over the limit, and the home script was no longer in the HTML. Thus:

- `ParkFilter.astro` imports `SURFACES` and `FLAGS` in its frontmatter only. The names, labels and permitted values come from there into the HTML during the build.
- Its script imports nothing. It is generic: each input has `name`, `value` and `data-fact`, and each card has the facts. Facts with many values are separated with `|` and compared as whole values. The text fact is the name and street in lower case.
- `data-city`, `data-fenced`, `data-shade` and `data-restrooms` of the card stay. New: `data-terrain` and `data-text`.
- The test "same parks on the two pages" is the protection against a difference between the two scripts.

### 5. Map page

- `MapPark` gets `city` and `restrooms`. The cities come from the parks, sorted.
- The City field is a `select` and not the buttons of the home page: the rail must show all filters at 1024 x 800, and a `select` needs one line. It goes below the search field, which stays the first control. Use the classes of `Input`, without the space for the icon, and `aria-label="City"`.
- Add `select` to `controls` in `use-wide.ts`, or the focus is lost when the window moves over 1024 pixels.
- Filter button: "Filter", and "Filter (2)" with two active filters. On a phone the filters are in the sheet, so the number tells why parks are absent.
- One `useEffect` on the filters writes the address and the link to the home page. The setter of the state then replaces `changeFilters`.

### 6. Share button

- "Share this list": on the home page next to the count, on the map below "Clear All Filters" in the rail, and in the button row of the sheet. Variant `outline`. The name is always text, no icon alone.
- `ShareScript.astro` has one script for the two pages: a `click` listener on `document` for `[data-share]`. Home and map include it. The map needs no more React for it. React does not write the text of the button again, because its value never changes.
- Steps: `navigator.share({ title, text, url })`. A person who closes the sheet (`AbortError`) gets no message and no copy. Without `navigator.share`, or after a different error: `navigator.clipboard.writeText(url)`. The copy is only the link.
- `text` is the attribute `data-share`: "Parks · Tampa · Restrooms", or "Parks" without a filter.
- Result in the `span` with `aria-live="polite"` in the button, as in `Checklist.astro`: "Link copied", or "Copy the link from the address bar" when the copy does not work. After 3 seconds the first text comes back. A second click starts the 3 seconds again. The focus stays on the button.
- No second `role="status"`: the count is the only one in the rail.

### 7. Search engines and message preview

- The canonical link of `/` and `/parks/` has no query now, and this stays. Do not add `noindex` and do not block the queries in `robots.txt`: a search engine must read the page to see the canonical link. The sitemap does not change.
- The pages are static, so a message preview is the same for all filters:

| Link | Preview |
| --- | --- |
| `/?c=Tampa&r=true` | "Parking Parents", the description and the picture of the home page |
| `/parks/?c=Tampa&r=true` | "Find a Park \| Parking Parents", no description and no picture |

- The share sheet also sends the text with the filter names. A copied link does not. Question 2.

### 8. Without JavaScript

The filter and the share button are not visible on the home page, all parks are, and the links go to `/parks/`. A filter link to `/` thus shows all parks and no filter. The map page says that it needs JavaScript. Nothing changes.

### 9. Things that parents can share

| Thing | Now | Simplest solution | When |
| --- | --- | --- | --- |
| Filtered list | Only the map has an address | The address and "Share this list" | This change |
| Park | Good address and picture, no button | The same button next to Save | Question 1 |
| Field report | Good address and picture, no button | The same button below the title | Question 1 |
| Kit list | "Copy to Notes" copies the list. It ends with "Shared from ParkScout" and has no link. | Correct the name and add the link | Follow-up |
| Park on the map | No address for an open preview | Share the address of the park page from the preview | Follow-up |

### 10. Tests

If a present test fails, correct the code, not the test. **Only these lines change:**

| File | Line | Change |
| --- | --- | --- |
| `home.test.ts` | "shows the parks of a city that have all must-haves", last line | `"/"` → `"/?c=Tampa&s=true&r=true"` |
| `map.test.ts` | `filterButton` | `{ name: /^Filter/ }`, without `exact` |
| `map.test.ts` | "are reachable with Tab on a low screen" | 4 → 6 steps |
| `filters.test.ts` | The calls of `parseFilters`, and the filters of "reads the values that it writes" | The cities, and values for `c` and `r` |
| `baseline-parks.ts` | `park()` | `city` and `restrooms` of each park |

New tests go into `filters.test.ts`, `home.test.ts` and `map.test.ts`, and a new `tests/e2e/filter-links.test.ts` has the tests that use the two pages. Add `/?q=<word of 40 letters>&t=paved` and `/parks/?c=Thonotosassa&r=true` to the width and text checks at 320 pixels, with 100% and 200% text.

### 11. Corrections after the independent check

**The map moves after a filter change.** The comment in `ParkMap.tsx` said that only the first view fits the parks. This came with the move to Astro, and no design gives a reason. With a filter for the city it is wrong: the map can say "3 of 5 parks" and show no pin. `panToPin` stays: it keeps the pin of an open preview visible.

- `showPins` (`src/lib/show-pins.ts`) runs only when the filters change. First it examines each matching pin. If all are visible, it does nothing.
- It uses the 50 pixels and the zoom limit of the first view. If a control or a panel then covers a pin, it uses the free area. The first view has the same correction.
- The attribution is also a control. On a very small map without a free area, the view with 50 pixels stays. One filter change starts one move at most, so there is no loop.
- The matching parks depend on the query string. A space at the end of the search does not change it, so the map does not move.
- A panel counts only when it leaves 120 x 120 pixels. The sheet of a phone leaves about 60 pixels. There, the map uses its full size, and the pins are visible after the sheet closes.
- Leaflet ignores a new view during the animation of a zoom. The move then waits for `moveend`.
- `panToPin` does nothing when the park of the preview has no pin. Without this, each zoom takes the map back to that park.
- The position of the visitor, for a start without a park, can come late. After a filter change with a result, the map ignores it.

**Share sheet.** `InvalidStateError` tells that a sheet is open. The script does nothing, as for `AbortError`. There is no variable for an open sheet: in a browser that never completes `share`, the button would stop working.

**City field.** The distances at the sides and the arrow are in pixels. Large text makes only the name larger.

**Search text.** The two pages remove white space at the ends and join it between words. The address, the chip and the number use this text. Only the field keeps the typed text.

## Questions for the owner

1. Do the park pages and the field reports also get the share button? **Default: not in this change.** It is a small next ticket with the same script.
2. A copied filter link has a general preview. Is this sufficient? **Default: yes.** A preview for each filter needs code in the Worker for each page view. A picture for `/parks/` is a small follow-up.
3. Must the filters also stay when a parent goes from the home page to a park, and then selects "Parks" there? **Default: no.** Back keeps them. All links of all pages would need the filters.

## Faults that the validator must seed

Seed one fault at a time, run the command, and restore the file. Each command must fail. Command, if there is no other: `pnpm build && pnpm test:e2e`.

| # | Fault |
| --- | --- |
| 1 | `ParkFilter`: do not write the filters into the links to the map |
| 2 | `ParkFilter`: change the links with a `click` handler, and not their `href` |
| 3 | `ParkExplorer`: do not compare `origin`, so that the OpenStreetMap link gets the filters |
| 4 | `ParkExplorer`: write the link to the home page only at the start |
| 5 | `ParkFilter`: do not show the chip of an active surface |
| 6 | `ParkFilter`: on `pageshow`, use the inputs and not the address |
| 7 | `ParkFilter`: compare the city with `includes` on the text, not as a whole value |
| 8 | `ParkFilter`: use `pushState` |
| 9 | `ParkFilter`: put the search text into the chip with `innerHTML` |
| 10 | `filters.ts`: accept each city (`pnpm test`) |
| 11 | `filters.ts`: permit `t=grass` (`pnpm test`) |
| 12 | `filters.ts`: do not compare `restrooms` in `matchesFilters` (`pnpm test`) |
| 13 | `FilterPanel`: remove the number from the Filter button |
| 14 | `use-wide.ts`: remove `select` |
| 15 | `ShareScript`: show "Link copied" before the copy is complete |
| 16 | `ShareScript`: copy the link after `AbortError` |
| 17 | `ParkFilter`: import `parseFilters` in the script (the size commands) |
| 18 | `sitemap.xml.ts`: add `/parks/?c=Tampa` (`pnpm build && pnpm check:baseline`) |
| 19 | `Base.astro`: add `?c=Tampa` to the canonical link (the canonical command in the spec) |

Faults of decision 11, in the same way:

| # | Fault |
| --- | --- |
| 20 | `ParkMap`: do not call `showPins` |
| 21 | `ParkMap`: do not wait for the end of a zoom |
| 22 | `ParkPreview`: call `panToPin` also without a pin |
| 23 | `ParkMap`: use a late position of the visitor |
| 24 | `show-pins.ts`: move also when all pins are visible |
| 25 | `show-pins.ts`: ignore reduced motion |
| 26 | `show-pins.ts`: ignore the bar and the zoom buttons |
| 27 | `show-pins.ts`: ignore an open panel |
| 28 | `ShareScript`: copy the link after `InvalidStateError` |
| 29 | `FilterFields`: use `ps-4 pe-10` for the City field |
| 30 | `ParkFilter`: do not change the white space of the search |
| 31 | `filters.ts`: do not change the white space of the search (`pnpm test`) |
| 32 | `FilterFields`: remove the space while a person types |
| 33 | `ParkCard`: remove the street from `data-text` |
| 34 | `show-pins.ts`: ignore the attribution |
| 35 | `ParkExplorer`: calculate `matches` again for each typed space |
| 36 | `show-pins.ts`: ignore the right edge, the bottom edge, or the two |

## Risks / Trade-offs

- [The match logic is in two scripts] → Decision 4: the same lists, and a test with the same addresses on the two pages.
- [The rail of the map is higher] → It scrolls already. The present tests at 1024 x 800 and on low screens stay. Look at 1024 x 768 in the VM.
- [The button row of the sheet has three buttons] → It wraps. The large text tests read the sheet at 320 pixels.
- [All parks are visible for a moment before the script of a filter link runs] → The script is in the HTML and runs before the images. Accepted.
- [A search text in an address can be any text] → It is only written as text, never as HTML.

## Follow-up list

- Share buttons for a park and a field report (question 1), and for the preview on the map.
- Kit list: "ParkScout" in the copied text, and a link.
- A share image and a description for `/parks/` (question 2).
- "Clear All Filters" on the home page, and "All Surfaces" on the map.
- A "Restrooms" label in the park preview of the map.
- Saved parks as a list that a parent can open and share.
