## Purpose

This capability defines the metadata that search engines and social networks read: titles, descriptions, canonical links, JSON-LD, sitemap, robots and share images.

## ADDED Requirements

### Requirement: Page metadata matches the baseline
Each page SHALL have the title, description, Open Graph title and description, Twitter card and article tags of the baseline, except the differences that `design.md` approves.

#### Scenario: Compare metadata
- **WHEN** a person runs `pnpm check:baseline` after a build
- **THEN** the command reports only approved differences and exits with code 0

#### Scenario: Metadata that is not approved
- **WHEN** a person changes the title of `/kit/` in the build and runs `pnpm check:baseline`
- **THEN** the command prints `/kit/`, the old title and the new title, and exits with a code that is not 0

### Requirement: Each page has a title, a language and a canonical link
Each page SHALL have a `title`, `lang="en"` on the `html` element, and a canonical link with the full URL and a final slash.

#### Scenario: Pages without a title in the baseline
- **WHEN** a person reads the HTML of `/blog/` and `/parks/`
- **THEN** the titles are `Field Reports | Parking Parents` and `Find a Park | Parking Parents`

### Requirement: Breadcrumb data
Each park page and each field report page SHALL show breadcrumbs from the URL parts and SHALL have the same list as `BreadcrumbList` JSON-LD.

#### Scenario: Breadcrumbs of a report
- **WHEN** a person opens `/parks/julian-b-lane-park/2026-02-22/`
- **THEN** the breadcrumbs are `Parks`, `Julian B Lane Park` and `2026 02 22`, and the JSON-LD has the positions 1, 2 and 3

### Requirement: Park data for search engines
Each park page SHALL have `Park` JSON-LD with the id, name, description, address, coordinates and the amenities that are true. The `@id` SHALL be `https://parkingparents.com/parks/<slug>#park`.

#### Scenario: Park without shade
- **WHEN** a person reads the JSON-LD of `/parks/flatwoods-park/`
- **THEN** the amenities are `Restrooms` and `Stroller Friendly`

### Requirement: Review data for search engines
Each field report page SHALL have `Review` JSON-LD that points to the `@id` of its park. The published date SHALL have the form `YYYY-MM-DD`.

#### Scenario: Review of a park
- **WHEN** a person reads the JSON-LD of `/parks/highland-recreation-complex/2026-02-15/`
- **THEN** `datePublished` is `2026-02-15` and `itemReviewed.@id` is `https://parkingparents.com/parks/highland-recreation-complex#park`

### Requirement: JSON-LD is safe in HTML
The site SHALL write JSON-LD so that content text cannot close the script element.

#### Scenario: Script text in a description
- **WHEN** a unit test writes JSON-LD with the text `</script>` in a description
- **THEN** the output does not contain `</script>` and JSON parse returns the original text

### Requirement: Sitemap
The site SHALL serve `/sitemap.xml` with the 11 page URLs of the baseline, each with a final slash, and with the baseline `changefreq` and `priority` values.

#### Scenario: Sitemap content
- **WHEN** a person runs `pnpm check:baseline` after a build
- **THEN** the set of `loc` paths is equal to the page list in `routes.txt`

#### Scenario: Priorities
- **WHEN** a person reads the sitemap
- **THEN** a park page has priority `1.0` and `weekly`, and a field report has priority `0.5` and `monthly`

### Requirement: Robots file
The site SHALL serve the present `/robots.txt` without a change.

#### Scenario: Compare the file
- **WHEN** a person compares `dist/robots.txt` with `public/robots.txt` on the `main` branch before the change
- **THEN** the files are equal

### Requirement: Share images
The home page, the kit page, each park page and each field report page SHALL have a PNG share image of 1200 by 600 pixels with the logo, title and description. The build SHALL make each image.

#### Scenario: Image files and tags agree
- **WHEN** a person runs `pnpm check:baseline` after a build
- **THEN** each `og:image` and `twitter:image` URL has a PNG file in `dist` of 1200 by 600 pixels

#### Scenario: Long title
- **WHEN** a person opens the share image of `/kit/`
- **THEN** all title and description text is inside the image
