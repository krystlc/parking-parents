## Purpose

This capability defines the look of Parking Parents: colors, fonts, motion and the reusable components, with their accessibility and size limits.

## ADDED Requirements

### Requirement: Colors come from the design guide
The site SHALL use only the color roles and brand colors in `design.md`, with their light and dark values. The Tailwind color palette SHALL NOT be available.

#### Scenario: Color values
- **WHEN** a person compares `src/styles/global.css` with the color table in `design.md`
- **THEN** each role has the light value and the dark value of the table

#### Scenario: No palette color in the source
- **WHEN** a person runs `git grep -nE "(slate|gray|green|blue|yellow|red|rose)-[0-9]{2,3}" -- src`
- **THEN** there is no result

### Requirement: Dark mode uses the dark roles
The site SHALL use the dark values when the system asks for dark mode, and the light values in other cases.

#### Scenario: Page colors
- **WHEN** a browser test opens `/kit/` with the color preference light, and then dark
- **THEN** the page background is `#FFF8F8`, and then `#1A1113`

### Requirement: Text has sufficient contrast
Each text SHALL have a contrast of 4.5 or more with its background, or 3.0 or more for large text, in light and dark mode.

#### Scenario: All pages
- **WHEN** the browser test runs the axe rule `color-contrast` on the 11 pages of the baseline and the 404 page, in light and dark mode, without the map area
- **THEN** there is no violation

#### Scenario: Open sheets
- **WHEN** the same rule runs with the filter panel open, and with a park preview open, in light and dark mode
- **THEN** there is no violation

#### Scenario: Declared pairs
- **WHEN** a unit test calculates the contrast of each `on-` role with its role, in both modes
- **THEN** each result is 4.5 or more

### Requirement: Controls have a visible border and focus
The border of a text field SHALL have a contrast of 3.0 or more with the surfaces next to it. Each control and link SHALL show a focus mark with the keyboard.

#### Scenario: Field border
- **WHEN** a unit test calculates the contrast of `outline` with `surface` and `surface-container-lowest`, in both modes
- **THEN** each result is 3.0 or more

#### Scenario: Keyboard focus
- **WHEN** a person opens `/`, `/kit/` and `/parks/branchton-park/`, and presses Tab until the end of each page
- **THEN** each control and link shows an outline or a ring of 2 pixels when it has the focus

#### Scenario: Keyboard focus on the map
- **WHEN** the Filter button, a marker, a cluster or a zoom button has the focus, in light or dark mode
- **THEN** its ring has two colors, and one of them has a contrast of 3.0 or more with each map color

#### Scenario: Keyboard focus next to the current page
- **WHEN** a person opens `/parks/` and moves the focus to "Blog" in the header
- **THEN** the ring is visible on all sides

### Requirement: Content fits a small screen and large text
The sheets, the breadcrumb and the park cards SHALL show all their content on a phone.

#### Scenario: Large text
- **WHEN** a person opens the filter panel or a park preview at 320 or 390 pixels, with a text size of 200%
- **THEN** no content is wider than the sheet, and "Apply" is reachable

#### Scenario: Preview on a small phone
- **WHEN** a person opens a park preview at 320 x 700 pixels
- **THEN** all its content is visible without a scroll

#### Scenario: Very long word in a park name
- **WHEN** a person opens the preview of a park with a word of 35 letters in its name, at 320 pixels
- **THEN** the close button is inside the sheet

#### Scenario: Breadcrumb
- **WHEN** a person opens a field report at 390 pixels
- **THEN** each part of the breadcrumb is complete

#### Scenario: Distance of a park
- **WHEN** a person opens a park page at 320 or 768 pixels
- **THEN** each distance badge has one line, and is 16 pixels or more from the park name or below it

### Requirement: Fonts come from the site
The site SHALL serve Cormorant, Lato and Source Code Pro from its own files, and SHALL NOT load a font, style or icon from a different host.

#### Scenario: Fonts load
- **WHEN** a browser test opens `/` and `/parks/highland-recreation-complex/` and waits for `document.fonts.ready`
- **THEN** the loaded fonts on the two pages together are Cormorant 600 normal and italic, Lato 400 and 700, and Source Code Pro 500

#### Scenario: No different host
- **WHEN** a browser test records the requests of all pages, without the map tiles
- **THEN** each request goes to the host of the site

#### Scenario: Fonts in use
- **WHEN** a browser test reads the computed font of the `h1`, of the body and of the report date on `/parks/highland-recreation-complex/2026-02-15/`
- **THEN** the first font names are `Cormorant`, `Lato` and `Source Code Pro`

### Requirement: Static pages stay static
The change SHALL NOT add a React island. Buttons, badges and cards in Astro files SHALL be HTML without a script.

#### Scenario: Island count
- **WHEN** a person builds the site and runs `grep -o "<astro-island" <file> | wc -l` for each HTML file in `dist`
- **THEN** the result is 2 for the five park pages and 1 for each other page

### Requirement: Size limits
The change SHALL keep the gzip size of the JavaScript below the limits. The present sizes are 78,864 bytes for the map file and 78,448 bytes for all other files together.

#### Scenario: Map file
- **WHEN** a person builds the site and runs `cat dist/_astro/ParkExplorer.*.js | gzip -c | wc -c`
- **THEN** the result is 98,000 or less

#### Scenario: Other files
- **WHEN** a person adds the results of `gzip -c <file> | wc -c` for each other `.js` file in `dist/_astro`
- **THEN** the sum is 79,500 or less

### Requirement: Sheets work with the keyboard
The filter panel and the park preview SHALL be modal dialogs with a name. They SHALL close with the Escape key, with the close button and with a click outside. The focus SHALL then go back to the element that opened the sheet.

#### Scenario: Filter panel
- **WHEN** a person opens the filter panel with Enter and presses Escape
- **THEN** the panel closes and the Filter button has the focus

#### Scenario: Park preview
- **WHEN** a person selects the marker of Highland Recreation Complex and presses Escape, or selects the close button
- **THEN** the preview closes and that marker has the focus

#### Scenario: Sheet above the map controls
- **WHEN** a browser test at 1280 pixels notes the center of the "Zoom in" button, opens the filter panel and reads `document.elementFromPoint` at that position
- **THEN** the element is inside the dialog

#### Scenario: Two fast clicks
- **WHEN** a person clicks two times on the Filter button, fast
- **THEN** the second click closes the panel, and the Filter button has the focus

#### Scenario: Click outside
- **WHEN** a browser test at 1280 pixels opens the filter panel and clicks at the right side of the screen
- **THEN** the panel closes

### Requirement: Focus after the signup
After a successful signup, the focus SHALL move to the success text, because the form is no longer on the page.

#### Scenario: Success
- **WHEN** a browser test sends the form with the keyboard and the API stub returns `ok: true`
- **THEN** the element that has the focus contains "You're in the club!"

### Requirement: Motion respects the visitor
Sheets and cards SHALL NOT move when the system asks for reduced motion. No animation SHALL repeat without an end.

#### Scenario: Reduced motion
- **WHEN** a browser test with reduced motion opens the filter panel and reads `getAnimations()` of the dialog
- **THEN** the list is empty

#### Scenario: No endless animation
- **WHEN** a person runs `git grep -nE "animate-(pulse|spin|bounce|ping)|infinite" -- src`
- **THEN** there is no result

### Requirement: The theme does not change the content
The change SHALL keep the text, URLs, heading ids, metadata, content files and favorites. It SHALL NOT add a rating, a review, a count or a park fact from the guide or the mockups.

#### Scenario: Baseline
- **WHEN** a person runs `pnpm verify`
- **THEN** it exits with code 0, and `git diff --stat main -- content worker public tests/baseline scripts` is empty

#### Scenario: Visible text
- **WHEN** a person builds `main` and this change, removes the scripts, styles and tags from each HTML file, joins the white space and compares the results
- **THEN** the only difference is the calendar emoji on the two field report pages

#### Scenario: Present tests stay
- **WHEN** a person runs `git diff main -- tests` and looks at the test files that `main` has
- **THEN** the change only adds lines to them
