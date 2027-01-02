# Proposal

## Why

Ticket BAD-80. A parent who selects filters on the home page loses them on the map page, because the home page keeps its filters in no address. The two pages also have different filters. Parents send links to each other, so the address must be the one source of the filters.

## What Changes

- Home page and map page: the same filters, with the same names in the query string. The home page writes its filters to the address, and reads them from it.
- Map page: two more filters, the city and "Restrooms".
- Home page: a surface or a search text from the map works here too. It shows as a chip that the visitor can switch off.
- Each link from the home page to the map, and the link from the map to the home page, has the active filters in its address.
- Map page below 1024 pixels: the Filter button shows the number of active filters.
- The two pages: a button "Share this list". It opens the share sheet of the device. Without a share sheet, it copies the link.

Old links to the map continue to work.

Not in this change: a share button for a park, a field report, the Kit list or a park on the map; filters in the links of the other pages; a picture for each filter in a message preview; new storage; tracking; a deploy.

## Capabilities

### New Capabilities

- `filter-links`: one set of filters in the address, the links that carry it, the share button, and what search engines and message previews see.

### Modified Capabilities

- `park-map`: the filters for the city and restrooms, and the address.
- `site-layout`: the home page filter uses the address.

The base text of these two capabilities is in the changes `refactor-to-astro` and `refactor-layout`, which are not archived. Archive `refactor-to-astro`, `refactor-ui-theme` and `refactor-layout` first, then this change.

## Impact

- Code: `src/lib/filters.ts`, `src/lib/use-wide.ts`, `ParkFilter.astro`, `ParkCard.astro`, `src/pages/parks/index.astro`, and the islands `ParkExplorer`, `FilterPanel` and `FilterFields`.
- New file: `src/components/ShareScript.astro`.
- No new package and no new island. Size in a trial, gzip: map file 92,196 bytes (limit 98,000), other files 78,931 (limit 79,500, no change), scripts in the home page 873 (limit 1,000).
- No change in the Worker, the content files, the sitemap, the metadata, the share images or the saved parks.
