## Purpose

This capability defines the kit page: the packing lists, the table of contents and the buttons that copy a list.

## ADDED Requirements

### Requirement: Table of contents
On a screen of 768 pixels or more, the kit page SHALL show a table of contents that stays visible. It SHALL have one link for each second-level heading, and SHALL mark the section that is near the top of the screen.

#### Scenario: Links
- **WHEN** a person opens `/kit/` on a wide screen
- **THEN** the links are Infant, Toddler and Preschooler, and each one moves to its heading

#### Scenario: Active section
- **WHEN** a person scrolls until the heading Toddler is in the top 20% of the screen
- **THEN** the link Toddler is marked and the other links are not

#### Scenario: Small screen
- **WHEN** the screen is less than 768 pixels wide
- **THEN** the table of contents is hidden

### Requirement: Copy a checklist
Each of the three lists SHALL have a "Copy to Notes" button. It SHALL copy the list title, a line, one `[ ]` line for each list item, and the text `Shared from ParkScout`.

#### Scenario: Copy the infant list
- **WHEN** a person selects the button below the list "The Infant Bag"
- **THEN** the clipboard starts with `The Infant Bag`, has 3 lines that start with `[ ] ` and ends with `Shared from ParkScout`

#### Scenario: Message after the copy
- **WHEN** the copy is successful
- **THEN** the button shows "Copied to Clipboard!" for 2 seconds and then "Copy to Notes"

#### Scenario: Clipboard not available
- **WHEN** the browser rejects the copy
- **THEN** the button does not show "Copied to Clipboard!"
