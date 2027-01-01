## ADDED Requirements

### Requirement: Filters in the rail
From 1024 pixels, the map page SHALL show all filters in the rail at all times, without a Filter button and without "Apply". A change SHALL show its result immediately.

#### Scenario: Wide screen
- **WHEN** a browser test opens `/parks/` at 1024 and 1280 pixels
- **THEN** the search field, "Fully Fenced-In", "Shaded Play Area" and the three surface types are visible, and there is no button "Filter" and no button "Apply"

#### Scenario: Low screen
- **WHEN** a person opens `/parks/` at 1024 x 480 pixels and moves to "Clear All Filters" with Tab
- **THEN** the button is visible, and the page itself does not scroll

#### Scenario: Low screen with large text
- **WHEN** a browser test opens `/parks/` at 1280 x 320 and 1024 x 400 pixels with a text size of 200%
- **THEN** the filters have half of the height or more, and a header link that gets the focus is visible

#### Scenario: One set of fields
- **WHEN** a browser test opens `/parks/?f=true` at 1280 pixels and changes the width to 800 pixels
- **THEN** the page has no fenced check box before the sheet opens, and in the open sheet "Fully Fenced-In" is active

### Requirement: The focus stays when the form changes
When the width of the window moves over 1024 pixels, the focus SHALL go to the equivalent control, and the typed text SHALL stay.

#### Scenario: Open preview
- **WHEN** a person opens a preview at 1100 pixels and changes the width to 1000 pixels, and back
- **THEN** the preview stays open, and the focus is in the preview, also after Tab

#### Scenario: Open preview during typing
- **WHEN** a person types in the rail search at 1100 pixels with an open preview, the width changes to 1000 pixels, and the person presses Space
- **THEN** the preview has the focus and stays open

#### Scenario: Filter sheet during typing
- **WHEN** a person types in the search field of the filter sheet at 1000 pixels and changes the width to 1100 pixels
- **THEN** the search field of the rail has the focus, the text and the same text position

#### Scenario: Rail and Filter button
- **WHEN** the search field of the rail has the focus, and the width changes to 1000 pixels and back
- **THEN** the Filter button has the focus, and then the search field of the rail, with its text

### Requirement: Live park count
The map page SHALL show how many parks match the filters, and SHALL announce a change.

#### Scenario: Count
- **WHEN** a person opens `/parks/` at 1280 pixels and selects "Shaded Play Area"
- **THEN** the element with the role `status` changes from "5 of 5 parks" to "4 of 5 parks"

#### Scenario: Count on a small phone
- **WHEN** a browser test opens `/parks/` at 320 pixels with a text size of 100% and 200%
- **THEN** the count, the Filter button and the zoom buttons do not cover each other

### Requirement: Pins
The pins SHALL have the colors of the guide. The selected park SHALL have a different pin while its preview is open. Enter and Space SHALL do the same as a click on a pin or a cluster.

#### Scenario: Selected pin
- **WHEN** a browser test selects Highland Recreation Complex and then closes the preview
- **THEN** the `src` of its pin changes and then changes back, and the other pins do not change

#### Scenario: Open a park with the keyboard
- **WHEN** a person gives the pin of Highland Recreation Complex the focus and presses Enter, or Space
- **THEN** the preview of the park opens

#### Scenario: Open a cluster with the keyboard
- **WHEN** a person gives a cluster the focus and presses Enter
- **THEN** the map zooms in

#### Scenario: Focus after a click on a cluster
- **WHEN** a person clicks on a cluster
- **THEN** the map zooms in, and the map has the focus

### Requirement: The preview does not cover its pin
After a preview opens, the complete pin of the park SHALL be outside the preview, outside the map controls and inside the map. If there is no space for the pin, the preview SHALL become lower and scroll.

#### Scenario: Each form of the preview
- **WHEN** a browser test selects each visible park pin at 320 x 568, 390 x 800, 768 x 1024, 1024 x 768 and 1440 x 900 pixels, with reduced motion
- **THEN** the box of the pin and the box of the preview do not overlap

#### Scenario: Zoom with an open preview
- **WHEN** a person opens a preview at 1024 x 768 or 1280 x 800 pixels and selects "Zoom in" two times and "Zoom out"
- **THEN** after each zoom, the complete pin is in the map and outside the preview, and Escape gives the focus back to the pin

#### Scenario: Low screen or large text
- **WHEN** the same test runs at 390 x 300 and 1280 x 320 pixels, and with a text size of 200% at 320 x 568, 390 x 800, 600 x 800, 640 x 800, 768 x 1024, 1024 x 400 and 1280 x 320 pixels
- **THEN** the result is the same, and the link to the park page is visible when it gets the focus

#### Scenario: Pin is no longer on the page
- **WHEN** a person opens a preview at 1280 pixels, selects a filter that removes the park, and presses Escape
- **THEN** the preview closes, and the map has the focus

### Requirement: Map tiles
The map SHALL use the tiles of OpenStreetMap for the positions of the parks.

#### Scenario: Tile of each park
- **WHEN** a browser test opens `/parks/` and reads the addresses of the requests
- **THEN** they are tiles of `tile.openstreetmap.org`, and the tile with the coordinates of each park is there

## MODIFIED Requirements

### Requirement: Filter panel
Below 1024 pixels, the Filter button SHALL open a panel from the left, and below 640 pixels from the bottom. The panel SHALL close with the close button, with "Apply" and with the Escape key. Below 640 pixels, the panel SHALL NOT cover the Filter button on a screen with a height of 480 pixels or more.

#### Scenario: Use the keyboard
- **WHEN** a person opens the panel and presses Escape
- **THEN** the panel closes and the focus is on the Filter button

#### Scenario: Two fast clicks on a low screen
- **WHEN** a browser test at 320 x 480 pixels with reduced motion clicks two times on Filter, fast
- **THEN** the panel is closed, and the Filter button has the focus

### Requirement: Park preview
When a person selects a park marker, the page SHALL open a preview with the park name, street, fenced and shade labels, surface labels, description and a link to the park page. From 1024 pixels, the preview SHALL be a card at the bottom of the map, and the map and the filters SHALL stay usable.

#### Scenario: Open a park from the map
- **WHEN** a person selects the marker of Highland Recreation Complex and then "View Full Details & Updates"
- **THEN** the browser opens `/parks/highland-recreation-complex/`

#### Scenario: Facts of each park
- **WHEN** a browser test opens the preview of each park and compares it with the content file
- **THEN** "Fenced" and "Shaded" are there only when the file has them

#### Scenario: Floating card
- **WHEN** a browser test selects Highland Recreation Complex at 1280 pixels
- **THEN** the preview is in the map area with a distance of 24 pixels from its left and bottom edges, the OpenStreetMap text is visible, and the Filter rail is not covered

#### Scenario: Filter with an open card
- **WHEN** a person selects a park at 1280 pixels, then "Fully Fenced-In", and then a different pin
- **THEN** the preview stays open after the filter change, and then shows the second park

#### Scenario: No preview at the start
- **WHEN** a person opens `/parks/` at 1280 pixels
- **THEN** there is no dialog

#### Scenario: Words with large text
- **WHEN** a browser test opens the preview of Highland Recreation Complex at 320 pixels with a text size of 200%
- **THEN** each word of the title is on one line
