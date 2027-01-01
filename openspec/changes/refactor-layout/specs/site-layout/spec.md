## Purpose

This capability defines the structure of the pages: the rail, the home page blocks, the header, the footer, and the sizes at which they work.

## ADDED Requirements

### Requirement: Rail on the home page and the map page
From 1024 pixels, `/` and `/parks/` SHALL show a left rail with the header and the filters. The rail SHALL be 1/3 of the width below 1280 pixels, and 1/4 from 1280 pixels. Below 1024 pixels, all parts SHALL be in one column. The other pages SHALL NOT have a rail.

#### Scenario: Home page on a wide screen
- **WHEN** a browser test opens `/` at 1024, 1280 and 1440 pixels
- **THEN** the header, the filter and the footer start at x = 0 and end where `main` starts, and `main` starts at 1/3, 1/4 and 1/4 of the width, with a tolerance of 2 pixels

#### Scenario: Home page on a small screen
- **WHEN** a browser test opens `/` at 390 and 768 pixels
- **THEN** the header, the filter, `main` and the footer are below each other in this sequence, and each has the full width

#### Scenario: Page without a rail
- **WHEN** a browser test opens `/kit/` at 1440 pixels
- **THEN** `main` starts below the header

### Requirement: Real content only
The site SHALL show only facts from the content files. It SHALL NOT show a score, a rating, a number of parking spots, an errand label, a neighborhood, an edition, a "verified" label or a day on which a newsletter comes.

#### Scenario: Mockup text is absent
- **WHEN** a person builds the site and runs `grep -rliE "parent score|stroller-tested|parks logged|buddy brew|kate jackson|hyde park|thursday dispatch|every thursday|weekend pick|verified [0-9]|tampa bay edition|parkside" dist --include='*.html' --include='*.js'`
- **THEN** there is no result

#### Scenario: No picture from the mockups
- **WHEN** a person runs `git grep -nE "googleusercontent|cdn.tailwindcss|material-symbols" -- src public`
- **THEN** there is no result

### Requirement: Counts come from the content
The counts on the home page SHALL come from the content files during the build.

#### Scenario: Present content
- **WHEN** a browser test opens `/`
- **THEN** the page shows "5 parks", 4 parks with restrooms, 2 field reports and 3 cities

#### Scenario: One park less
- **WHEN** a person removes `content/parks/cross-creek-park` in a temporary copy and builds the site
- **THEN** `dist/index.html` has "4 parks", and 4 parks with restrooms

### Requirement: Home page blocks
The home page SHALL show the hero, the park of the newest report, all parks, the two newest reports and the Kit page. A block without content SHALL NOT be on the page.

#### Scenario: Newest report
- **WHEN** a browser test opens `/`
- **THEN** the block "Newest field report" has the name "Julian B Lane Riverfront Park", the labels "Energetic" and "Chill", the age of the report, and a link to `/parks/julian-b-lane-park/`

#### Scenario: Park grid
- **WHEN** a browser test reads the park names in the grid "Find Your Perfect Park"
- **THEN** they are Julian B Lane Riverfront Park, Highland Recreation Complex, Branchton Park, Cross Creek Park and Flatwoods Park, in this sequence, and each name is a link to its park page

#### Scenario: Labels of a park
- **WHEN** a browser test reads the cards of Highland Recreation Complex and Flatwoods Park
- **THEN** the first has "Free parking", "Fenced", "Shaded" and "Restrooms", and the second has "No shade" and "Restrooms" but not "Free parking" and not "Fenced"

#### Scenario: Latest articles
- **WHEN** a browser test reads the links in the section "Latest field reports"
- **THEN** they go to the two report pages, newest first, and to `/kit/`, and one more link goes to `/blog/`

#### Scenario: No report
- **WHEN** a person removes the two report files in a temporary copy and builds the site
- **THEN** the build passes, and `dist/index.html` does not have "Newest field report"

### Requirement: Home page filter
The visitor SHALL be able to filter the park cards by one city and by fenced, shade and restrooms. A card SHALL match all active filters. The page SHALL announce the number of visible parks.

#### Scenario: City
- **WHEN** a person selects "Tampa"
- **THEN** 3 cards are visible, and the element with the role `status` has "3 of 5 parks"

#### Scenario: City and must-have
- **WHEN** a person selects "Tampa" and "Restrooms"
- **THEN** the visible cards are Julian B Lane Riverfront Park and Flatwoods Park

#### Scenario: No park
- **WHEN** a person selects "Thonotosassa", and a browser test sets `data-city` of Branchton Park to a different value and sends the `change` event again
- **THEN** no card is visible, and the status is "0 of 5 parks"

#### Scenario: Keyboard
- **WHEN** a person moves to the city buttons with Tab, presses an arrow key, moves to "Restrooms" with Tab and presses Space
- **THEN** each control shows a ring of 2 pixels when it has the focus, and the cards change after each step

#### Scenario: Back
- **WHEN** a person selects "Tampa" and "Restrooms", opens `/kit/` and goes back
- **THEN** the two inputs are active, 2 cards are visible, and the status is "2 of 5 parks"

#### Scenario: Facts of each park
- **WHEN** a browser test opens `/` at 390 pixels and compares the labels of each card with the content file of the park
- **THEN** each park has a visible card, with a label only for a fact in its file

#### Scenario: Without JavaScript
- **WHEN** a browser test opens `/` with JavaScript off
- **THEN** the filter is not visible, and all 5 cards are visible

### Requirement: Header and footer
Each page SHALL show the brand name and the links in the header. Each page other than `/parks/` SHALL have one newsletter form, and it SHALL be in the footer.

#### Scenario: Brand link
- **WHEN** a browser test reads the first link in the `banner` landmark of `/kit/`
- **THEN** its name starts with "Parking Parents", and it goes to `/`

#### Scenario: One form
- **WHEN** a person builds the site and runs `grep -o 'id="email"' <file> | wc -l` for each HTML file in `dist`
- **THEN** the result is 0 for `/parks/` and 1 for each other page

### Requirement: One main title on each page
Each page SHALL have exactly one `h1`.

#### Scenario: Count the titles
- **WHEN** a person builds the site and runs `grep -o "<h1" <file> | wc -l` for each HTML file in `dist`
- **THEN** the result is 1 for each file

### Requirement: The layout works at each size
No page SHALL be wider than the screen, and no text SHALL be cut or go out of its box.

#### Scenario: Usual text
- **WHEN** a browser test opens each page of the baseline and the 404 page at 320, 360, 390, 768, 1024 and 1440 pixels, with the clock at 2026-02-25
- **THEN** `document.documentElement.scrollWidth` is not larger than the width, and no text is outside its box

#### Scenario: Large text
- **WHEN** the same test sets `html { font-size: 200% }`
- **THEN** the result is the same. A table can scroll in its own box.

#### Scenario: Whole words
- **WHEN** the same test finds a word with a line break inside, with a text size of 200%
- **THEN** there is no such word at 360 pixels or wider, and at 320 pixels only a word that is wider than the content

#### Scenario: Table with the keyboard
- **WHEN** a person opens a report at 320 pixels with a text size of 200%, moves the focus to the table and presses the right arrow key
- **THEN** the table scrolls, and its region has the name of the heading above it

#### Scenario: City names with large text
- **WHEN** a browser test opens `/` at 320 and 1024 pixels with a text size of 200%
- **THEN** each city label has a `scrollWidth` that is not larger than its `clientWidth`

### Requirement: Size of the scripts
The home page SHALL have no new island. Its filter script SHALL be 1,000 bytes or less with gzip. The limits of the theme for the map file (98,000) and for the other files (79,500) SHALL stay.

#### Scenario: Sizes
- **WHEN** a person builds the site and runs the commands of the theme requirements "Island count" and "Size limits"
- **THEN** the results are in the limits

#### Scenario: Filter script
- **WHEN** a person builds the site and runs `grep -oE '<script type="module">[^<]*</script>' dist/index.html | gzip -c | wc -c`
- **THEN** the result is between 1 and 1,000
