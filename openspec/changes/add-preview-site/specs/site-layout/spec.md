## MODIFIED Requirements

### Requirement: Header and footer
Each page SHALL show the brand name and the links in the header. Each page other than `/parks/` SHALL have one newsletter form, and it SHALL be in the footer. The preview build SHALL have no newsletter form.

#### Scenario: Brand link
- **WHEN** a browser test reads the first link in the `banner` landmark of `/kit/`
- **THEN** its name starts with "Parking Parents", and it goes to `/`

#### Scenario: One form
- **WHEN** a person builds the site and runs `grep -o 'id="email"' <file> | wc -l` for each HTML file in `dist`
- **THEN** the result is 0 for `/parks/` and 1 for each other page

#### Scenario: Preview build
- **WHEN** a person runs the same command for each HTML file in `dist-preview`
- **THEN** the result is 0 for each page
