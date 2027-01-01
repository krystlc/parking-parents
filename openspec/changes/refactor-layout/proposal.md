# Proposal

## Why

Ticket BAD-50 asks for the layout of three mockups: desktop, map and mobile. The theme (BAD-49) has the colors, fonts and components, but the page structure is still the structure of the old site. The theme also left three known limits and four corrections without a test for this change.

## What Changes

- Home page: a left rail with the brand, the links, park filters, three counts and the newsletter form. At the right: a hero band, the park of the newest report, a grid with all parks, and the latest articles.
- Map page: on a wide screen, the filters are always visible in the left rail, and the park preview is a card at the bottom of the map. Below 1024 pixels, the two sheets of the theme stay.
- Map page: pins in the guide colors, a different pin for the selected park, a live park count, and Enter or Space opens a pin.
- All pages: a new header with the brand name, and a footer with the newsletter form in a color band.
- Blog page and map page: one `h1`, which they do not have now.
- Known limits A, B and C of the theme: corrected.
- Tests for the four theme corrections that have no test.

Blocks of the mockups without real content are not in the site: scores, parking spot numbers, errands, photos, neighborhoods, "verified" labels and the Thursday promise. `design.md` has the table.

Not in this change: new content fields, photos, errands, a search for restrooms, a new address, a deploy.

## Capabilities

### New Capabilities

- `site-layout`: the rail, the home page blocks, the header, the footer, and the sizes at which they work.

### Modified Capabilities

- `park-map`: the filter panel and the preview on a wide screen, the pins, the count and the keyboard.
- `ui-theme`: the sheet rules apply below 1024 pixels, and the preview has one more form.
- `site-pages`: the home page has more content than the logo, the text and the two links.

The base text of these three capabilities is in the changes `refactor-to-astro` and `refactor-ui-theme`, which are not archived. Archive those two first, then this change.

## Impact

- Code: `src/layouts/Base.astro`, `src/pages/index.astro`, `src/pages/blog.astro`, `src/pages/parks/index.astro`, the header, the footer, `Card.astro`, `sheet.tsx`, the map islands and the newsletter form.
- New files: three Astro components, one island part, one class file, one hook, two pin images.
- No new package. JavaScript: less than 1 KB more on the map page and on the home page (gzip).
- No change in the Worker, the API, the content files, the addresses, the heading ids, the metadata or the favorites.
