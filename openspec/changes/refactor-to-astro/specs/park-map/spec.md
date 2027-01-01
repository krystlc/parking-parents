## Purpose

This capability defines the map page: how a visitor finds a park with the map, the clusters, the filters and the preview.

## ADDED Requirements

### Requirement: The map shows all parks at the start
The map SHALL use OpenStreetMap tiles with their attribution, and SHALL fit its first view to all parks that match the filters in the URL.

#### Scenario: Open the map
- **WHEN** a person opens `/parks/`
- **THEN** the view contains the positions of all 5 parks, and the OpenStreetMap attribution is visible

#### Scenario: JavaScript has not loaded
- **WHEN** a person opens `/parks/` with JavaScript off
- **THEN** the page shows the header and a text that says that the map needs JavaScript

### Requirement: Near parks form a cluster
The map SHALL join near parks into one marker that shows their number. The cluster radius SHALL be 60 pixels, with clusters up to zoom 16.

#### Scenario: Cluster numbers
- **WHEN** a unit test gives the 5 baseline parks to the cluster function for an area that contains them
- **THEN** zoom 5 gives one cluster of 5, zoom 8 gives one cluster of 3 and two parks, and zoom 12 gives 5 parks

#### Scenario: Open a cluster
- **WHEN** a person selects a cluster marker
- **THEN** the map centers on the cluster and zooms in to the level where it divides, with a maximum of 18

### Requirement: Search as the map moves
After each map movement, the map SHALL show only the parks whose coordinates are in the visible area. A park on the edge of the area is in the area.

#### Scenario: Park outside the area
- **WHEN** a unit test filters the 5 baseline parks with an area from 28.0, -82.4 to 28.2, -82.2
- **THEN** the result is Branchton Park, Cross Creek Park and Flatwoods Park

### Requirement: Filters
The visitor SHALL be able to filter by text in the park name or street, by fenced, by shade and by one surface type. A park SHALL match all active filters.

#### Scenario: Text filter
- **WHEN** the text is `highland`, in any letter case
- **THEN** the result is Highland Recreation Complex

#### Scenario: Two filters
- **WHEN** fenced and shade are active
- **THEN** the result has 4 parks and does not have Flatwoods Park

#### Scenario: Surface without a park
- **WHEN** the surface is rubber
- **THEN** the result is empty

#### Scenario: Clear the filters
- **WHEN** a person selects "Clear All Filters"
- **THEN** all filter controls return to their start values and the URL has no filter values

### Requirement: Filters are in the URL
The page SHALL write the active filters to the query string without a new history entry, and SHALL read them again when the page loads.

#### Scenario: Reload with a surface filter
- **WHEN** a person selects "Paved Paths", and then reloads the page
- **THEN** the URL has `t=paved` and the control "Paved Paths" is still active

#### Scenario: Old link
- **WHEN** a person opens `/parks/?q=&f=true&s=false&r=false&sw=false&st=false`
- **THEN** only the fenced filter is active

#### Scenario: Incorrect values
- **WHEN** the query string is `f=1&t=lava&q=a&q=b`
- **THEN** the page works, fenced and surface are not active, and the text is `a`

### Requirement: Filter panel
The Filter button SHALL open a panel from the left on a wide screen and from the bottom on a screen below 640 pixels. The panel SHALL close with the close button, with "Apply" and with the Escape key.

#### Scenario: Use the keyboard
- **WHEN** a person opens the panel and presses Escape
- **THEN** the panel closes and the focus is on the Filter button

### Requirement: Park preview
When a person selects a park marker, the page SHALL open a preview with the park name, street, fenced and shade labels, surface labels, description and a link to the park page.

#### Scenario: Open a park from the map
- **WHEN** a person selects the marker of Highland Recreation Complex and then "View Full Details & Updates"
- **THEN** the browser opens `/parks/highland-recreation-complex/`
