## ADDED Requirements

### Requirement: The layout does not change the addresses or the metadata
The change SHALL keep the addresses, heading ids, metadata, sitemap, share images, content files, favorites and the newsletter API.

#### Scenario: Baseline
- **WHEN** a person runs `pnpm verify`
- **THEN** it exits with code 0, and `git diff --stat <theme commit> -- content worker public tests/baseline scripts package.json pnpm-lock.yaml` is empty

#### Scenario: Present tests
- **WHEN** a person runs `git diff <theme commit> -- tests`
- **THEN** the only changed or removed lines are the window sizes and the click position in the table of `design.md`, decision 11

#### Scenario: Article text
- **WHEN** a person builds the theme commit and this change, and compares the text of `main` on the park pages, the report pages, `/kit/` and the 404 page
- **THEN** there is no difference

## MODIFIED Requirements

### Requirement: Home page and blog page
The home page SHALL show the logo, the present heading and text, a "Find a Park" link to `/parks/` and a "See Latest Field Reports" link to `/blog/`. The logo SHALL be in the header. The blog page SHALL have the title "Field Reports" and SHALL list all field reports, newest first.

#### Scenario: Blog order
- **WHEN** a person opens `/blog/`
- **THEN** the first card is "Is it Spring yet?" and the second card is "Play-It-All at Highland Recreation Complex"

#### Scenario: Blog title
- **WHEN** a person opens `/blog/`
- **THEN** the `h1` is "Field Reports"

#### Scenario: Present home page text
- **WHEN** a browser test reads the `h1`, the text below it and the two links in the hero of `/`
- **THEN** they are equal to the text of the theme commit
