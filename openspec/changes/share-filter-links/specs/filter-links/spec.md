## Purpose

This capability defines the filters in the address: one set for the home page and the map page, the links that carry it, the share button, and what search engines and message previews see.

## ADDED Requirements

### Requirement: One address gives the same parks on the two pages
The home page and the map page SHALL use the same keys in the query string: `q` (text), `c` (city), `f` (fenced), `s` (shade), `r` (restrooms) and `t` (surface). The two pages SHALL give the same parks for the same query string.

#### Scenario: Same result
- **WHEN** a browser test opens `/` and `/parks/` with each of these query strings: none, `?c=Tampa`, `?c=Tampa&r=true`, `?f=true&s=true`, `?r=true&t=paved`, `?t=rubber`, `?q=HIGHLAND`, `?q=park&c=Tampa&f=true`
- **THEN** the text of the element with the role `status` is equal on the two pages, and the names of the visible cards are equal to the names of the pins when the map has no cluster

#### Scenario: White space in the search
- **WHEN** a browser test opens the two pages with `?q=++Cross+%0A++Creek%09`, and with `?q=+%0A+`
- **THEN** the first shows "1 of 5 parks" and has `?q=Cross+Creek` in the address, and the second shows "5 of 5 parks" and has no filter. The search field keeps a space while a person types.

#### Scenario: Street
- **WHEN** a browser test opens the two pages with `?q=Bruce+B`, which is only in a street
- **THEN** the two pages show Flatwoods Park

#### Scenario: Incorrect values
- **WHEN** a browser test opens `/?c=Lutz&f=1&t=grass` and `/parks/?c=Lutz&f=1&t=grass`
- **THEN** each page shows "5 of 5 parks", no filter is active, and the address has no query string

#### Scenario: City with a similar name
- **WHEN** a browser test opens `/?c=Tampa`, sets `data-city` of the Cross Creek Park card to `Tampa Heights` and sends the `change` event again
- **THEN** the card is not visible, and the status is "2 of 5 parks"

### Requirement: The visitor can see each active filter
No page SHALL hide a park because of a filter that the visitor cannot see. The home page SHALL show an active surface and an active search text as chips that the visitor can switch off. Below 1024 pixels, the Filter button of the map page SHALL show the number of active filters.

#### Scenario: Surface on the home page
- **WHEN** a person opens `/?t=rubber`
- **THEN** the status is "0 of 5 parks", and the chip "Rubber Flooring" is visible and active

#### Scenario: Switch the surface off
- **WHEN** the person moves to this chip with Tab and presses Space
- **THEN** 5 cards are visible, the address is `/`, and the chip has the focus

#### Scenario: Search text on the home page
- **WHEN** a browser test opens `/?q=%3Cimg%20src%3Dx%3E`
- **THEN** a chip has the text `Search: <img src=x>`, and the filter has no `img` element

#### Scenario: No filter from the map
- **WHEN** a person opens `/`
- **THEN** there is no chip for a surface or a search text

#### Scenario: Number on the Filter button
- **WHEN** a browser test opens `/parks/?c=Tampa&r=true` at 390 pixels, and then selects "Clear All Filters"
- **THEN** the name of the button is "Filter (2)", and then "Filter"

### Requirement: The address is always equal to the active filters
The two pages SHALL read the filters from the address at each load. At each load and at each change, they SHALL write only the active filters to the address, without a new history entry.

#### Scenario: Change on the home page
- **WHEN** a browser test opens `/`, notes `history.length`, and selects "Tampa" and "Restrooms"
- **THEN** the address is `/?c=Tampa&r=true`, and `history.length` is the same

#### Scenario: Reload
- **WHEN** the test reloads the page
- **THEN** "Tampa" and "Restrooms" are active, and the status is "2 of 5 parks"

#### Scenario: Browser restores different inputs
- **WHEN** a browser test opens `/?c=Tampa`, sets `checked` of "Shaded Play Area" with a script and dispatches `pageshow`
- **THEN** "Shaded Play Area" is not active, and the address is `/?c=Tampa`

#### Scenario: Unknown keys
- **WHEN** a person opens `/?c=Tampa&utm_source=x`
- **THEN** the address becomes `/?c=Tampa`

### Requirement: Links between the two pages carry the filters
Each link from the home page to `/parks/`, and each link from the map page to `/`, SHALL have the active filters in its `href`. A link to a different page or a different site SHALL NOT have them.

#### Scenario: From the home page
- **WHEN** a browser test selects "Tampa" and "Restrooms" on `/` and reads the `href` of "Parks" in the header, "Find a Park", "Open the map" and "Parks" in the footer
- **THEN** each is `/parks/?c=Tampa&r=true`, and the links to the park pages, `/blog/` and `/kit/` have no query string

#### Scenario: New tab
- **WHEN** a person selects "Tampa" on `/` and opens "Open the map" in a new tab with Ctrl or Cmd and a click
- **THEN** the new tab shows "3 of 5 parks", and "Tampa" is the value of the field "City"

#### Scenario: From the map
- **WHEN** a browser test opens `/parks/?c=Tampa` at 1280 pixels, selects "Paved Paths" and then the brand link
- **THEN** the address is `/?c=Tampa&t=paved`, and "Tampa" and the chip "Paved Paths (Stroller friendly)" are active

#### Scenario: Other sites
- **WHEN** a browser test selects "Restrooms" on `/parks/` and reads the links of the map attribution
- **THEN** no link to a different site has a query string

#### Scenario: Back and Forward
- **WHEN** a person selects "Tampa" on `/`, selects "Open the map", selects "Restrooms" there, goes back and then forward
- **THEN** the home page shows "3 of 5 parks" with only "Tampa" active, and then the map shows "2 of 5 parks" with "Tampa" and "Restrooms" active

#### Scenario: Without JavaScript
- **WHEN** a browser test opens `/?c=Tampa` with JavaScript off
- **THEN** all 5 cards are visible, there is no filter and no share button, and each link to the map is `/parks/`

### Requirement: Share button
The two pages SHALL have a button "Share this list". It SHALL open the share sheet of the device with the title, the names of the active filters and the link. Without a share sheet, it SHALL copy the link. It SHALL announce the result of a copy, and SHALL NOT announce a copy that did not occur.

#### Scenario: Copy
- **WHEN** a browser test without `navigator.share` opens `/?c=Tampa&r=true`, and then `/parks/?c=Tampa&r=true` at 1280 pixels and in the sheet at 390 pixels, and selects the button
- **THEN** the clipboard has the full address of the page and no other text, the button has the focus and the text "Link copied" in an element with `aria-live="polite"`, and after 3 seconds the text is "Share this list"

#### Scenario: Share sheet
- **WHEN** a browser test replaces `navigator.share` with a function that records its data, opens `/?c=Tampa&r=true` and selects the button
- **THEN** the data has the address of the page and the text "Parks · Tampa · Restrooms", and the clipboard did not change

#### Scenario: Person closes the share sheet
- **WHEN** `navigator.share` rejects with an `AbortError`
- **THEN** the text of the button does not change, and the page does not write to the clipboard

#### Scenario: Second click
- **WHEN** a person selects the button again while the share sheet is open, and `navigator.share` rejects with an `InvalidStateError`
- **THEN** the text of the button does not change, and the page does not write to the clipboard

#### Scenario: Copy is not possible
- **WHEN** there is no `navigator.share`, and `navigator.clipboard.writeText` rejects
- **THEN** the text is "Copy the link from the address bar", and "Link copied" was never there

#### Scenario: Real phone
- **WHEN** a person with a phone opens the deployed page and selects the button
- **THEN** the share sheet of the phone opens. This is a manual check for the owner after the next deploy. It does not stop the PR.

### Requirement: A filter link is not a separate page for search engines
The canonical link of the two pages SHALL have no query string, for each filter. The sitemap SHALL have no address with a query string.

#### Scenario: Canonical link
- **WHEN** a person builds the site, starts `pnpm exec wrangler dev`, and runs `curl -s 'http://localhost:8787/parks/?c=Tampa' | grep -o '<link rel="canonical"[^>]*>'`, and the same for `/?c=Tampa`
- **THEN** the addresses are `https://parkingparents.com/parks/` and `https://parkingparents.com/`

#### Scenario: Sitemap and metadata
- **WHEN** a person runs `pnpm build && pnpm check:baseline`, and `grep -c '?c=' dist/sitemap.xml`
- **THEN** the first exits with code 0, and the second prints 0

### Requirement: The filters work at each size
The new controls SHALL have a name and a visible focus ring, and SHALL fit on a screen of 320 pixels with a text size of 200%.

#### Scenario: Small screen
- **WHEN** a browser test opens `/?q=<a word of 40 letters>&t=paved`, and `/parks/?c=Thonotosassa&r=true` with the sheet open, at 320 pixels, with text sizes of 100% and 200%
- **THEN** the page and the sheet are not wider than the screen, and the share button and the chips have no cut text

#### Scenario: City names
- **WHEN** a browser test opens the map with a text size of 200% at 320, 1024, 1280 and 1440 pixels
- **THEN** the field "City" has space for the full name of each city

#### Scenario: Focus ring
- **WHEN** a person moves with Tab to the field "City", to each new chip and to the share button
- **THEN** each shows a ring of 2 pixels

#### Scenario: Window over 1024 pixels
- **WHEN** a person gives the field "City" in the open sheet the focus at 1000 pixels and changes the width to 1100 pixels
- **THEN** the field "City" in the rail has the focus and the same value

### Requirement: Nothing new to load or to store
The change SHALL add no package, no island, no cookie, no storage and no request. The present size limits SHALL stay.

#### Scenario: Sizes
- **WHEN** a person builds the site and runs the commands of the requirements "Size limits" and "Island count" (`ui-theme`) and "Size of the scripts" (`site-layout`)
- **THEN** the map file is 98,000 bytes or less, the other files are 79,500 or less, the scripts in the home page are between 1 and 1,000, and the island counts are the same

#### Scenario: Files that do not change
- **WHEN** a person runs `git diff --stat <commit of this plan> -- package.json pnpm-lock.yaml content worker public scripts tests/baseline src/lib/favorites.ts src/components/islands/SaveButton.tsx`
- **THEN** there is no result

#### Scenario: Storage
- **WHEN** a browser test uses the filters and the share button on the two pages, and reads `localStorage`, `sessionStorage` and `document.cookie`
- **THEN** all are empty

#### Scenario: Present tests
- **WHEN** a person runs `git diff <commit of this plan> -- tests`
- **THEN** the only changed or removed lines are those in the table of `design.md`, decision 10
