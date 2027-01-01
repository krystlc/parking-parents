## MODIFIED Requirements

### Requirement: Filters
The visitor SHALL be able to filter by text in the park name or street, by one city, by fenced, by shade, by restrooms and by one surface type. A park SHALL match all active filters. Each permitted value SHALL have a control on the page.

#### Scenario: Text filter
- **WHEN** the text is `highland`, in any letter case
- **THEN** the result is Highland Recreation Complex

#### Scenario: Two filters
- **WHEN** fenced and shade are active
- **THEN** the result has 4 parks and does not have Flatwoods Park

#### Scenario: City and restrooms
- **WHEN** the city is Tampa and restrooms is active
- **THEN** the result is Flatwoods Park and Julian B Lane Riverfront Park

#### Scenario: Choices of the city
- **WHEN** a browser test reads the choices of the field "City"
- **THEN** they are All cities, Largo, Tampa and Thonotosassa, in this sequence

#### Scenario: Surface without a park
- **WHEN** the surface is rubber
- **THEN** the result is empty

#### Scenario: Clear the filters
- **WHEN** a person selects "Clear All Filters"
- **THEN** all filter controls return to their start values and the URL has no filter values

### Requirement: Filters are in the URL
The page SHALL write the active filters to the query string without a new history entry, and SHALL read them again when the page loads. Links from before this change SHALL continue to work.

#### Scenario: Reload with a surface filter
- **WHEN** a person selects "Paved Paths", and then reloads the page
- **THEN** the URL has `t=paved` and the control "Paved Paths" is still active

#### Scenario: Old link
- **WHEN** a person opens `/parks/?q=&f=true&s=false&r=false&sw=false&st=false`
- **THEN** only the fenced filter is active

#### Scenario: Link of the present map
- **WHEN** a person opens `/parks/?q=park&f=true&s=true&t=paved`
- **THEN** the text is `park`, fenced, shade and "Paved Paths" are active, the city is "All cities" and restrooms is not active

#### Scenario: Incorrect values
- **WHEN** the query string is `f=1&t=lava&q=a&q=b&c=Lutz`
- **THEN** the page works, fenced, surface and city are not active, and the text is `a`

### Requirement: Filters in the rail
From 1024 pixels, the map page SHALL show all filters in the rail at all times, without a Filter button and without "Apply". A change SHALL show its result immediately.

#### Scenario: Wide screen
- **WHEN** a browser test opens `/parks/` at 1024 and 1280 pixels
- **THEN** the search field, the field "City", "Fully Fenced-In", "Shaded Play Area", "Restrooms" and the three surface types are visible, and there is no button "Filter" and no button "Apply"

#### Scenario: Low screen
- **WHEN** a person opens `/parks/` at 1024 x 480 pixels and moves to "Clear All Filters" with Tab
- **THEN** the button is visible, and the page itself does not scroll

#### Scenario: Low screen with large text
- **WHEN** a browser test opens `/parks/` at 1280 x 320 and 1024 x 400 pixels with a text size of 200%
- **THEN** the filters have half of the height or more, and a header link that gets the focus is visible

#### Scenario: One set of fields
- **WHEN** a browser test opens `/parks/?f=true` at 1280 pixels and changes the width to 800 pixels
- **THEN** the page has no fenced check box before the sheet opens, and in the open sheet "Fully Fenced-In" is active
