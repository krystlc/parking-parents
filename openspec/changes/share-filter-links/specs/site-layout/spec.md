## MODIFIED Requirements

### Requirement: Home page filter
The visitor SHALL be able to filter the park cards by one city and by fenced, shade and restrooms. A card SHALL match all active filters. The page SHALL announce the number of visible parks. The filters SHALL be in the address, as the capability `filter-links` defines.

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
- **THEN** the address is `/?c=Tampa&r=true`, the two inputs are active, 2 cards are visible, and the status is "2 of 5 parks"

#### Scenario: Facts of each park
- **WHEN** a browser test opens `/` at 390 pixels and compares the labels of each card with the content file of the park
- **THEN** each park has a visible card, with a label only for a fact in its file

#### Scenario: Without JavaScript
- **WHEN** a browser test opens `/` with JavaScript off
- **THEN** the filter is not visible, and all 5 cards are visible
