# Design

## Context

See `proposal.md` for the reason. Facts that control the design:

- The content is 5 parks, 2 field reports and the Kit page. No park has a photo, a score, a neighborhood, an errand field or a parking text. `parking: free` is in 2 parks. The schema gives `strollerFriendly: true` to a park when nobody entered a value, so that value is not evidence.
- The mockups show a home page and a map page. There is no mockup for a park page, a report, the blog, the Kit or the 404 page.
- The tests find the newsletter form in the `contentinfo` landmark, the links in the `banner` landmark, and the pins as `img.leaflet-marker-icon` with a width of 25 pixels.
- Sizes of the theme branch, gzip: map file 94,248 bytes (limit 98,000), other files 78,833 bytes (limit 79,500).

A trial build confirmed the sizes, the 327 bytes of the home filter script, and that Astro puts this script into the HTML. The source of Radix shows that a dialog with `modal={false}` has no overlay. The source of Leaflet shows that a change of the icon keeps the same `img` element, so the focus stays. Chromium does not start in the sandbox of the planner. **Nobody has seen this layout in a browser.**

## Goals / Non-Goals

**Goals:** the structure of the mockups, with only real content. Static pages stay static.

**Non-Goals:** new content, a second design for the pages without a mockup, a pixel copy of the mockups.

## Decisions

### 1. Blocks and their content

"Count" means: calculated from the content files during the build.

**Desktop and mobile mockup (home page)**

| Block | Real content | Without real content |
| --- | --- | --- |
| Brand: letter tile, "Parkside", "TAMPA FIELD GUIDE" | `logo.png` in the tile, "Parking Parents", "The Parent's Park Guide" (README title) | |
| "18 PARKS LOGGED" | Count: "5 parks" | |
| "DISCOVER · PARK · RUN ERRANDS" | | Removed: there are no errands |
| Neighborhood buttons | `address.city`: All, Largo, Tampa, Thonotosassa | No neighborhood in the content. The city takes its place. |
| Must-haves: Fenced-in | `fenced`, "Fully Fenced-In" | |
| Must-haves: Changing tables | | Removed: not in the park data. "Restrooms" (`restrooms`) takes its place. |
| Must-haves: Free shaded parking | `shade`, "Shaded Play Area" | "Free parking" is known for only 2 parks, so it is a badge and not a filter |
| Must-haves: Groceries nearby | | Removed. Question 3. |
| Metrics: 100%, 42 lots, < 5 min | | Invented. Three counts take their place: parks with restrooms, field reports, cities. |
| Newsletter: title, field, button | The present form and texts | |
| Newsletter: "THURSDAY DISPATCH", weekly promise | | Removed: nobody decided to send each Thursday |
| Rail links | The footer links, and the header links | |
| Hero label "TAMPA BAY EDITION · SPRING 2026" | | Removed: there are no editions |
| Hero title, text, two buttons | The present title, text and links, word for word | |
| Weekend pick: label, age, name, text | The park of the newest report: "Newest field report", report age, vibes, park name, description, link | Nobody picks a park each weekend. Without a report: no block, and the hero takes the full width. |
| All photos | | No block. Question 2. |
| Park grid title | "Find Your Perfect Park" (present text of the map page) | The mockup title promises "two blocks away" |
| "TAP ANY CARD FOR PINS" | Link "Open the map" to `/parks/` | |
| Park card: neighborhood, name, text | City, name, description | |
| Park card: "98% PARENT SCORE" | | Removed: there is no score |
| Park card: "Where to park" | Badge "Free parking" when `parking` is `free` | No text about lots in the data. Question 3. |
| Park card: errand labels | Labels: Fenced, Shaded or No shade, Restrooms, surface | |
| Park card: footer | Number of field reports, or "No field reports yet"; "View park →" | |
| Park window (modal) | | Removed: the card opens the park page, which has the full text |
| Errand loop | | Removed. Question 3. |
| Latest field reports, 3 cards | The 2 newest reports and the Kit page | With less reports: less cards |
| "FIELD REPORT #14", "By Maya & Leo Chen" | "Field report" and the report age | No number and no author |

**Map mockup**

| Block | Real content | Without real content |
| --- | --- | --- |
| Brand, links | The same header as the home page | |
| "4 ACTIVE PINS", "SHOWING 4 PARKS" | One live count: "5 of 5 parks" | |
| Search field, Fully Fenced-In, Shaded Play Area | The present filters | |
| Clean Changing Tables, Free Shaded Parking Lot | | Removed: see above |
| Surface: three types | The present choices | |
| Surface: "All Surfaces" | | Not added: the present tests say that no radio button is active at the start. "Clear All Filters" resets it. See the follow-up list. |
| Walkable errands | | Removed. Question 3. |
| Clear All Filters | The present button | |
| Apply | In the sheet only | In the rail the filters work immediately |
| "Parking Pins On", letter P on each pin | | Removed: no data for parking positions |
| Map picture | The OpenStreetMap map | |
| Pins with a name and a score | A pin in `primary`. The name is its `title` and its accessible name. | At the start view, three parks are about 50 pixels apart. Labels with names would cover each other. |
| Selected park card | Street, name, labels, description, link | No photo, score, parking text or errands |

### 2. Pages

| Page | Change |
| --- | --- |
| `/` | New layout with the rail |
| `/parks/` | New layout with the rail |
| `/blog/` | Header, footer, `h1` "Field Reports" above the list |
| Park pages, reports, `/kit/`, 404 | Header and footer only |

The pages without a mockup do not get the rail. The rail is a tool for park selection, and an article has no use for it. At 1024 pixels it would also leave 619 pixels for two columns. Question 1.

### 3. Page structure

`Base.astro` gets `rail` (boolean) and the named slot `rail`. `fullscreen` keeps its meaning. The order in the HTML is the same at each width:

`header` → filters (slot `rail`) → `main` → `footer`

From 1024 pixels, `body` is a grid: column 1 has the header, the filters and the footer, and column 2 has `main` over all rows. Column 1 is 1/3 of the width, and 1/4 from 1280 pixels, as in the mockups. Use `minmax(0, …)` columns, so that a long word cannot make them wider. The last row takes the remaining height, so that the rail color has no hole.

On `/parks/` the filters are in the island, and the island is in `main`. There, `main` and the root element of `ParkExplorer` get `lg:contents`, so that the filters go into column 1 and the map into column 2. Keep `isolate` and `on-map` on the element around the map and the Filter button only: the fields in the rail need the usual ring. The filter column scrolls (`min-h-0 overflow-y-auto`), because this page has the height of the screen. The text without JavaScript goes into column 2.

`--ui-container` becomes 82.5rem (1320 pixels), the value of the guide. It applies to the pages without a rail.

### 4. Components

| Part | New | Use | JavaScript |
| --- | --- | --- | --- |
| `ParkFilter.astro` | Yes | Home: city, must-haves, live count, and its script | 0.3 KB in the HTML |
| `ParkCard.astro` | Yes | Home: park grid, and with `featured` the newest report | 0 |
| `LinkTile.astro` | Yes | Home: latest articles | 0 |
| `ui/option.ts` | Yes | `optionVariants` (cva) for a `label` around a check box or radio button: `chip`, `tab`, `row` | 0 |
| `islands/FilterFields.tsx` | Yes | The fields of `FilterPanel`, for the rail and the sheet | In the map file |
| `lib/use-wide.ts` | Yes | `matchMedia("(min-width: 64rem)")` with `useSyncExternalStore` | In the map file |
| `assets/park-pin.svg`, `park-pin-selected.svg` | Yes | 25 x 41 pixels, in place of the two blue Leaflet images. Keep the shadow. | In the map file |
| `ui/Card.astro` | No | More tones: `green`, `blue`, `petal` | 0 |
| `ui/sheet.tsx` | No | `side="float"` for the preview, height limit on a phone | In the map file |
| `NewsletterForm.tsx` | No | Icon at the start, button below the field. The `end` variant of `Input` then has no user: remove it. | 0 more |

No new island. Do not add Radix tabs, a toggle group, a tooltip or a carousel. HTML inputs do this work.

### 5. Colors of the bands

The brand colors are equal in both modes, and the focus ring of dark mode is not visible on them (1.19 on petal-frost). Thus use roles that change with the mode:

| Tone | Classes | Text, lowest contrast light / dark |
| --- | --- | --- |
| `green` (beige in the mockup) | `bg-tertiary-container text-on-tertiary-container` | 11.51 / 8.12. `primary`: 5.61 / 5.52 |
| `blue` (light-blue) | `bg-secondary-container text-on-secondary-container` | 7.00 / 7.00. `primary`: 4.86 / 5.49 |
| `petal` (petal-frost) | `bg-petal-frost text-on-primary-container dark:bg-surface-container-high dark:text-on-surface` | 9.41 / 11.17. `primary`: 4.54 / 8.50. `error`: 4.52 / 8.51 |
| Rail | `bg-surface-container-low`, with a border at the right | 8.46 / 10.08 |

The field border (`outline`) has 3.13 / 4.56 on `petal`. It has only 2.96 on dark `green`: put no field and no outline button there.

### 6. Home filter

- A `fieldset` "City" with radio buttons, and a `fieldset` "Must-haves" with check boxes. The mockup uses `role="tab"` without tab panels, which is not correct.
- The input stays in the page with `sr-only`, and the label shows the ring with `has-[:focus-visible]`. The selected state is not only a color: `chip` and `tab` also show a check mark.
- A script in the component, as in `Checklist.astro`, sets `hidden` on the cards and writes "3 of 5 parks" into an element with `role="status"`. It also runs on `pageshow`, because a browser can restore the inputs after a reload or Back. The browser does this after the script runs and before `pageshow`, and sends no `change` event.
- The filter does not change the address and does not go to the map page. Each must be possible in a later change.
- Without JavaScript the filter is not visible (`noscript:hidden`), and all cards are.
- The city buttons use `repeat(auto-fit, minmax(min(100%, 8rem), 1fr))`. At 200% text, "Thonotosassa" then gets a full row.
- Order of the cards: parks with a report first, newest report first, then by name.
- A card has one link, the park name, which covers the card. "View park →" is not a link and is hidden from a screen reader.

### 7. Map page

**Width.** `useWide()` selects the form. Only one copy of the fields is on the page at a time, so the labels stay unique.

**Window that moves over 1024 pixels.** The form changes, so the element with the focus goes off the page. An open preview stays open and takes the focus itself. The focus is on the preview and not on its close button, so that the next key of a person who types does not close it. From a filter field, the focus goes to the field with the same name, with the same text position. If there is no such field, it goes to the first control on the other side: the Filter button, or the search field of the rail. The filter sheet does not open without an action of the visitor.

| | Below 1024 pixels | From 1024 pixels |
| --- | --- | --- |
| Filters | Filter button and sheet, as now | In the rail, without Apply |
| Preview | Modal sheet, from the bottom below 640 pixels, else from the right | `side="float"`: a card above the map, at the bottom left, 24 pixels from the edges, maximum 42rem wide and `100dvh - 3rem` high, with its own scroll |

**Floating preview.** `modal={false}`. `onInteractOutside` prevents the default, so that the card stays while a person moves the map or uses a filter. It closes with Escape, with the X, or with a different pin, which shows its own park. It is not open at the start: the mockup shows a park immediately, but this would move the focus without an action of the visitor. The OpenStreetMap text stays visible below the card.

**Focus return.** When the pin is no longer on the page (the map moved, or the filter removed it), the focus goes to the map. A cluster goes off the page when a person opens it, so the focus also goes to the map, after a click and after a key.

**Low screen.** The header in the rail is not higher than half of the screen, and then it scrolls. The filters get the other half.

**Keyboard.** Leaflet gives a pin the role `button`, but Enter does nothing. Add a `keydown` handler for Enter and Space to pins and clusters. Prevent the default for Space.

**Count and Filter button.** They are in one row above the map: `flex flex-row-reverse flex-wrap`, with space for the zoom buttons at the left. The Filter button is first, so it stays in the top row when large text makes the row wrap.

**`h1`.** `parks/index.astro` gets a static `h1` "Find a Park" with `sr-only`. "Find Your Perfect Park" is an `h2` in the rail and the title of the sheet.

### 8. Known limits of the theme

| Point | Cause | Correction |
| --- | --- | --- |
| A. Two fast clicks on Filter leave the sheet open on a low screen | The sheet covers the button, so the second click is in the sheet and not on the overlay | Below 640 pixels: `max-h-[max(50dvh,calc(100dvh-7rem))]`. The Filter button ends at about 107 pixels, above the sheet. |
| B. The preview covers the selected pin | The map does not move | After the opening: `map.panInside(position, { paddingTopLeft, paddingBottomRight })` with the size of the preview. The position is the tip of the pin, so add the pin (41 pixels high, 25 wide) and the map controls to the distances. Read `offsetWidth` and `offsetHeight`: the animation changes `getBoundingClientRect`. No animation of the map with reduced motion. This also applies to the side sheet and to the floating card. Call `invalidateSize` first: large text changes the size of the map, and Leaflet does not see this. The function runs again when the preview or the map changes its size, and after `zoomend`. After a zoom there is no animation, so that the pin stays on the page and can get the focus back. The usual area for the pin is below the count and next to the zoom buttons. If it is too small, the area is the column below the zoom buttons. If that is also too small, the preview becomes lower (minimum 96 pixels) and scrolls. The side sheet always leaves 6rem of the width. |
| C. A long word breaks at 320 pixels and 200% text | The close button takes 72 of 256 pixels from the title | Put the close button in the empty space above the title, and give the title the full width. Use `wrap-break-word`. |

### 9. Header and footer

- Header: brand tile and name at the left, links at the right, `flex-wrap`. Remove the icons of the links, as in the mockups. In the rail, the links are below the brand.
- On `/parks/` below 640 pixels, the brand name is `sr-only`. One header row leaves more space for the map, and correction A needs it.
- The name of the brand link starts with "Parking Parents". It also contains "home" for a screen reader.
- Footer: newsletter form in the `petal` band, then the present text, links and copyright line. In the rail, all parts are in one column.

### 10. Differences from the mockups

| Mockup | Here | Reason |
| --- | --- | --- |
| On a phone, the newsletter form is above the hero | In the footer | There is one form, and the tests find it in the footer. The title of the page also comes earlier. |
| The phone header stays at the top | It scrolls | With large text it would cover a large part of the screen |
| Map: links in a pill above the map | Below the brand, as on the home page | One header. No layer above the map controls. |
| Home: links at the bottom of the rail | At the top, and again in the footer at the bottom | The present header rule |
| "Find a park" | "Find a Park" | The tests and the spec have the present text |

### 11. Tests

The "theme commit" in the specs is the commit from which this branch starts (now `3a3f594`).

Keep all assertions. At 1024 pixels and more, the Filter button and the modal preview are not on the page, so the present tests of the sheets must use a smaller window. **Only these numbers change:**

| File | Test | Change |
| --- | --- | --- |
| `map.test.ts` | groups `filters` and `panels` | Add `test.use({ viewport: { width: 1000, height: 720 } })` |
| `map.test.ts` | "opens from the left…", "opens the filter panel above…", "has round corners…" | Width 1280 → 1000, and the click at 1200 → 950 |
| `theme.test.ts` | "is sufficient in the open sheets", "moves the filter panel…" | The same window of 1000 x 720 |

If a different present test fails, correct the code, not the test.

New tests:

| File | Check |
| --- | --- |
| `tests/e2e/home.test.ts` (new) | Blocks, counts, filter, Back, facts of each park, keyboard, no JavaScript |
| `tests/e2e/map.test.ts` (add) | Rail, floating preview, count, keyboard, pin colors, A, B, C, window over 1024 pixels, facts of each park, tile addresses |
| `tests/e2e/pages.test.ts` (add) | One `h1` on each page |
| `tests/e2e/content.ts` (new) | Reads the facts of the parks from the content files for the tests |
| `tests/e2e/width.test.ts` (add) | All pages at six widths, with 100% and 200% text, no cut text, and the clock at 2026-02-25, when the alert of a recent report is visible |
| `tests/e2e/theme.test.ts` (add) | Contrast with the floating preview, and the four corrections |

The four corrections without a test:

| Correction | Test | Fails when |
| --- | --- | --- |
| Mouse-down handler of the overlay | Dispatch a cancelable `mousedown` on the overlay and read `defaultPrevented` | The handler is absent |
| Ring of the map container | Give `.leaflet-container` the focus. Outline `rgb(157, 60, 94)`, no `box-shadow`. | `:not(.leaflet-container)` is absent |
| No shadow on a sheet | `box-shadow` of the filter panel and of the preview sheet is `none` | A sheet has a `shadow-*` class |
| Weight of the copyright line | `font-weight` is `700` | The line has `font-normal` |

### 12. Pictures for the owner

The implementer makes them in the VM with a Playwright script outside the repository:

1. Mockups: open each file and wait for the network to be idle. They need `cdn.tailwindcss.com`, `fonts.googleapis.com`, `fonts.gstatic.com` and `lh3.googleusercontent.com`. Without these hosts a picture has no styles: then say so, and do not use it.
2. Site: `wrangler dev` with the build, and the clock at 2026-02-25, so that the report ages are always the same. The map needs `*.tile.openstreetmap.org`. Without it, the map is gray: say so.
3. Pairs, mockup at the left and site at the right, full page, light mode: desktop at 1440 and 1024, mobile at 390, map at 1440.
4. Site only: the 12 pages at 320, 390, 768, 1024 and 1440, light and dark (120 pictures). On `/parks/` also: filter sheet open at 390, and a preview open at 320 x 568, 768 and 1440.

Keep the pictures outside the repository. The owner gets the pairs of step 3 first.

### 13. Large text

- A row of labels, or of a label and a date, wraps.
- No word breaks inside. The distances at the sides (`--spacing-side`, `--spacing-card`) are 1rem to 2rem with usual text, and have a limit in `vw`, so large text keeps its space. Only the title of the preview has `wrap-break-word`.
- Two long words with a slash ("Formula/Breastfeeding") get a `<wbr>` after the slash, from `src/lib/large-text.ts`. The article files do not change.
- The two columns of a park page depend on the width of `main` in `rem` (a container query). A media query in `rem` does not see the text size of the page. With usual text, the columns start at 768 pixels, as before.
- The contents list of the Kit page is not narrower than its longest word.
- The space at the sides of a button and of the empty report box has a limit in `vw`.
- A table in an article scrolls in its own box. `large-text.ts` makes the box: `role="region"`, `tabindex="0"`, and the heading above the table as its name.

## Questions for the owner

1. Do the pages without a mockup (park, report, blog, Kit) also get the left rail? **Default: no.** They get the new header and footer.
2. The mockups have photos, and the site has none. Will there be photos? **Default: cards without photos.** A later change can use the present field `featuredImage`.
3. The mockups have errands and exact parking texts. The site has such text only in the articles. Will somebody write these facts for each park? **Default: no such blocks, and "Free parking" only where the content has it.**

## Faults that the validator must seed

Seed one fault at a time, run the command, and restore the file. Each command must fail. Command for all: `pnpm build && pnpm test:e2e`, if there is no other command.

| # | Fault |
| --- | --- |
| 1 | `ParkFilter`: compare only the city, not the must-haves |
| 2 | `ParkFilter`: remove `role="status"` |
| 3 | Home: write the number 18 in place of the park count |
| 4 | `ParkMap`: remove the `keydown` handler |
| 5 | `ParkPreview`: use `modal` also from 1024 pixels |
| 6 | `pan-to-pin.ts`: remove the `panInside` call |
| 7 | `sheet.tsx`: put `max-h-full` back in place of the new limit |
| 8 | `ParkPreview`: put the close button back in the row of the title, with `wrap-anywhere` |
| 9 | `sheet.tsx`: remove `onMouseDown` of the overlay |
| 10 | `global.css`: remove `:not(.leaflet-container)` |
| 11 | `sheet.tsx`: add `shadow-lg` |
| 12 | `Footer.astro`: add `font-normal` to the copyright line |
| 13 | City buttons: `grid-cols-2` in place of `auto-fit` |
| 14 | `Card.astro`: tone `petal` without the `dark:` classes |
| 15 | Blog: remove the `h1` (the `h1` command in the spec, and the browser test) |
| 16 | `ParkCard`: show "Restrooms" on each card |
| 17 | `ParkFilter`: do not apply the filter at the start |
| 18 | `ParkPreview`: show "Shaded" for each park |
| 19 | Home: hide the park cards on a phone |
| 20 | `ParkMap`: use an incorrect tile address |

## Risks / Trade-offs

- [Nobody has seen the layout] → The implementer makes the pairs of decision 12 after group 2 and after group 3 of the tasks, before the tests are complete.
- [`display: contents` on `main`] → Present browsers keep the landmark. The test reads `getByRole("main")` at 1280 pixels.
- [A pan brings a new park into the area, and the selected pin becomes part of a cluster] → The focus goes to the map. The preview stays.
- [A window moves over 1024 pixels] → An open preview stays open, and the focus stays in the same function. See decision 7.
- [Two sheets and one card in one component] → `float` is one more value of `side`, and `modal` is the only other difference.
- [200% text on the report pages with tables] → A table can scroll in its own box. If a page needs more than class changes, stop and report.
- [The theme PR changes in the review] → Rebase this branch on the theme, and run `pnpm verify` again.

## Follow-up list

- Fields for errands, parking text and changing tables, and their blocks (question 3).
- Photos (question 2).
- "All Surfaces" and "Restrooms" as map filters.
- A link from the home filter to the map with the same filters.
- Julian B Lane has `shade: true`, but its report says 10% shade. Its report has the description of a different report. The owner must correct the content.
- `strollerFriendly` is true by default, and the metadata of each park uses it.
- The fixed 5-star rating in the `Review` data (already a separate point of BAD-49).
- The year 2022 in the footer, "ParkScout" in the copied list, sentence case, dark map tiles.
