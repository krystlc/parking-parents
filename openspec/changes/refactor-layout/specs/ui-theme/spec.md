## ADDED Requirements

### Requirement: Color bands work in both modes
Text on the color bands SHALL have a contrast of 4.5 or more, or 3.0 or more for large text. The border of a field and the focus ring on a band SHALL have a contrast of 3.0 or more.

#### Scenario: Contrast test
- **WHEN** the axe test of the theme runs on all pages, and on `/parks/` at 1280 pixels with an open preview, in light and dark mode
- **THEN** there is no violation

#### Scenario: Ring and field border on the newsletter band
- **WHEN** a browser test reads the background of the newsletter band, the outline color of the focused Subscribe button, and the border color of the field, in light and dark mode
- **THEN** each of the two colors has a contrast of 3.0 or more with the background

### Requirement: Theme corrections have a test
Each of these four corrections of the theme SHALL have a test that fails without it.

#### Scenario: Press on the overlay
- **WHEN** a browser test opens the filter panel at 1000 pixels and dispatches a cancelable `mousedown` event on the overlay
- **THEN** `defaultPrevented` is true

#### Scenario: Ring of the map
- **WHEN** a browser test gives the map container the focus in light mode
- **THEN** its outline color is `rgb(157, 60, 94)`, and it has no `box-shadow`

#### Scenario: Sheets have no shadow
- **WHEN** a browser test opens the filter panel and the park preview at 1000 pixels
- **THEN** the `box-shadow` of each is `none`

#### Scenario: Copyright line
- **WHEN** a browser test reads the style of the line with "© ParkingParents.com"
- **THEN** its `font-weight` is `700`

## MODIFIED Requirements

### Requirement: Sheets work with the keyboard
Below 1024 pixels, the filter panel and the park preview SHALL be modal dialogs with a name. They SHALL close with the Escape key, with the close button and with a click outside. From 1024 pixels, the park preview SHALL be a dialog with a name that is not modal, and it SHALL close with the Escape key and with the close button. After each close, the focus SHALL go back to the element that opened the dialog.

#### Scenario: Filter panel
- **WHEN** a person opens the filter panel with Enter and presses Escape
- **THEN** the panel closes and the Filter button has the focus

#### Scenario: Park preview
- **WHEN** a person selects the marker of Highland Recreation Complex at 1000 or 1280 pixels and presses Escape, or selects the close button
- **THEN** the preview closes and that marker has the focus

#### Scenario: Sheet above the map controls
- **WHEN** a browser test at 1000 pixels notes the center of the "Zoom in" button, opens the filter panel and reads `document.elementFromPoint` at that position
- **THEN** the element is inside the dialog

#### Scenario: Two fast clicks
- **WHEN** a person clicks two times on the Filter button, fast
- **THEN** the second click closes the panel, and the Filter button has the focus

#### Scenario: Click outside
- **WHEN** a browser test at 1000 pixels opens the filter panel and clicks at the right side of the screen
- **THEN** the panel closes

#### Scenario: Reduced motion
- **WHEN** a browser test with reduced motion opens the floating preview at 1280 pixels and reads `getAnimations()` of the dialog
- **THEN** the list is empty, and the map does not move with an animation
