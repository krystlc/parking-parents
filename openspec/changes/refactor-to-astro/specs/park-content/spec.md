## Purpose

This capability defines the content files for parks and field reports, the rules that the build applies to them, and their heading anchors.

## ADDED Requirements

### Requirement: The build validates park files
The build SHALL reject a park file that breaks these rules: title 5 to 60 characters, description 50 to 160 characters, street, state of 2 letters, two coordinate numbers, and terrain, parking and age group values from the known lists. An optional featured image SHALL be a URL.

#### Scenario: Description that is too short
- **WHEN** a person changes a park description to `Nice.` and runs `pnpm build`
- **THEN** the build stops with an error that names the file and `description`

#### Scenario: Unknown terrain
- **WHEN** a person adds `lava` to the terrain of a park and runs `pnpm build`
- **THEN** the build stops with an error that names the file and `terrain`

#### Scenario: Default values
- **WHEN** a park file has no `city`, `state`, `fenced` and `strollerFriendly`
- **THEN** the values are `Tampa`, `FL`, false and true

### Requirement: Parking and age group can be unknown
The build SHALL accept a park file without `parking` or `ageGroup`, and SHALL NOT invent a value for it.

#### Scenario: Park without parking data
- **WHEN** a park file has no `parking` and no `ageGroup`
- **THEN** the build passes and the page has no `article:tag` metadata

### Requirement: The build validates field reports
The build SHALL reject a field report that breaks these rules: title 5 to 70 characters, description of 160 characters maximum, a real calendar date and one or more vibes. The author SHALL be `Pops` when the file gives no author.

#### Scenario: Accepted date forms
- **WHEN** the dates are `"20260215"`, `"2026-02-15"` and an unquoted `2026-02-15`
- **THEN** each value becomes `2026-02-15`

#### Scenario: Date that does not exist
- **WHEN** the date is `"2026-02-30"` or an unquoted `2026-02-30`
- **THEN** the build stops with an error that names the file and `date`

### Requirement: Heading anchors stay the same
Each heading id in the baseline SHALL be in the new page with the same value and in the same order.

#### Scenario: Compare heading ids
- **WHEN** a person runs `pnpm check:baseline` after a build
- **THEN** the ids match, with `the-clean-dry-kit` on `/kit/` and `restrooms` on `/parks/flatwoods-park/`

### Requirement: Article text stays the same
The site SHALL show the text of each content file without a change of the quotation marks or dashes.

#### Scenario: Straight quotation marks
- **WHEN** a person opens `/kit/`
- **THEN** the heading is `The "Clean & Dry" Kit` with straight quotation marks
