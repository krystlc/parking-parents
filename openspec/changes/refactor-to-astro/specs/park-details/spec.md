## Purpose

This capability defines the page of one park and the page of one field report, with the recent update alert, nearby parks and favorites.

## ADDED Requirements

### Requirement: Park header
The park page SHALL show the park name and the Save button. When the park has a field report, the header SHALL also show the fenced and shade labels, all vibes of the newest report and the age of that report.

#### Scenario: Park with a report
- **WHEN** a person opens `/parks/julian-b-lane-park/`
- **THEN** the header shows `Fenced`, `Shaded`, `Energetic` and `Chill`

#### Scenario: Park without a report
- **WHEN** a person opens `/parks/branchton-park/`
- **THEN** the header has the name and the Save button, and no vibe line

### Requirement: Field report list
The park page SHALL list the field reports of that park, newest first, with their number. A park without reports SHALL show the present empty text.

#### Scenario: One report
- **WHEN** a person opens `/parks/highland-recreation-complex/`
- **THEN** the list shows `1 Update` and a link to `/parks/highland-recreation-complex/2026-02-15/`

#### Scenario: No report
- **WHEN** a person opens `/parks/cross-creek-park/`
- **THEN** the list shows `0 Updates` and "No field reports yet. Be the first to share an update!"

### Requirement: Report age is correct at view time
The site SHALL calculate the age of a report from the date of the visit, not from the date of the build. Without JavaScript, the page SHALL show the report date.

#### Scenario: Old build
- **WHEN** a unit test formats the date `2026-02-22` with the current date 2026-05-22
- **THEN** the text is `3 months`

### Requirement: Recent update alert
The park page SHALL show the "Recent Field Update" alert only when the newest report is 7 days old or less at the time of the visit. The date in the alert SHALL be the date in the content file in all time zones.

#### Scenario: Limit of 7 days
- **WHEN** a unit test uses a report of `2026-02-15`
- **THEN** the alert is active on 2026-02-22 and not active on 2026-02-23

#### Scenario: Time zone of Tampa
- **WHEN** the test runs with `TZ=America/New_York`
- **THEN** the date in the alert is `02/15/2026`

### Requirement: Nearby parks
The park page SHALL show the 3 nearest other parks, nearest first, with the distance in km to one decimal place and a link to each park.

#### Scenario: Distances match the baseline
- **WHEN** a person opens `/parks/branchton-park/`
- **THEN** the list is Cross Creek Park 3.7 km, Flatwoods Park 3.8 km and Julian B Lane Riverfront Park 27.6 km

### Requirement: Favorites stay in the browser
The Save button SHALL add the park to the favorites in the browser, or remove it. The site SHALL keep the storage key `park-scout-favorites` and the present id form `parks/parks/<slug>/index.md`, so that saved favorites stay.

#### Scenario: Favorite from the old site
- **WHEN** the storage key has `["parks/parks/branchton-park/index.md"]` and a person opens `/parks/branchton-park/`
- **THEN** the button shows the saved state

#### Scenario: Save and reload
- **WHEN** a person selects Save and reloads the page
- **THEN** the button shows the saved state, and a second selection removes it

#### Scenario: Damaged storage
- **WHEN** the storage value is not a JSON list
- **THEN** the page works and the button shows the state that is not saved

### Requirement: Field report page
The field report page SHALL show the title, the date as `YYYY-MM-DD`, all vibes, the article and a link back to the park.

#### Scenario: Open a report
- **WHEN** a person opens `/parks/highland-recreation-complex/2026-02-15/`
- **THEN** the page shows `2026-02-15`, `Quiet`, the amenities table and a link to `/parks/highland-recreation-complex/`
