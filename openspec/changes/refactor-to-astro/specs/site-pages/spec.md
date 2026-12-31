## Purpose

This capability defines the public URLs of Parking Parents, the redirects, the 404 page and the shared page layout.

## ADDED Requirements

### Requirement: Public URLs stay the same
The site SHALL serve each URL in the recorded baseline route list with status 200 at the same path.

#### Scenario: Compare the build with the baseline
- **WHEN** a person runs `pnpm build` and then `pnpm check:baseline`
- **THEN** the command finds a file for each line of `routes.txt` and exits with code 0

#### Scenario: A route is missing
- **WHEN** a person deletes `dist/kit/index.html` and runs `pnpm check:baseline`
- **THEN** the command prints `/kit/` and exits with a code that is not 0

### Requirement: URLs without a final slash redirect
The site SHALL redirect a page URL without a final slash to the same URL with a final slash, and SHALL keep the query string.

#### Scenario: Shared filter link without the slash
- **WHEN** a client requests `/parks?f=true&t=paved` from the local Worker
- **THEN** the response is a redirect to `/parks/?f=true&t=paved`

### Requirement: Old share image URLs redirect
The site SHALL redirect each URL below `/_og/` to a share image that exists.

#### Scenario: Old image URL
- **WHEN** a client requests `/_og/s/o_71oqtw.png` from the local Worker
- **THEN** the response is a redirect to `/og/home.png`, and that URL returns status 200 with type `image/png`

### Requirement: Unknown URLs return a 404 page
The site SHALL return status 404 and an HTML page with the site navigation for an unknown page URL.

#### Scenario: Unknown park
- **WHEN** a client requests `/parks/nope/` from the local Worker
- **THEN** the status is 404 and the body has links to `/blog/`, `/parks/` and `/kit/`

### Requirement: Shared navigation
Each page SHALL show the header links Home, Blog, Parks and the Kit. Each page other than `/parks/` SHALL show the footer with the links Blog, Parks and the Kit and the GitHub link.

#### Scenario: Current page in the header
- **WHEN** a person opens `/blog/`
- **THEN** the Blog link has `aria-current="page"` and the other header links do not

#### Scenario: The map page has no footer
- **WHEN** a person opens `/parks/`
- **THEN** the page shows the header and the map, and no footer

### Requirement: Internal links do not redirect
Each internal page link in the built HTML SHALL point to a URL that returns status 200 without a redirect.

#### Scenario: Link check
- **WHEN** a person runs `pnpm check:baseline`
- **THEN** the command finds a built file for each internal `href`, and each page `href` ends with a slash

### Requirement: Home page and blog page
The home page SHALL show the logo, the present heading and text, a "Find a Park" link to `/parks/` and a "See Latest Field Reports" link to `/blog/`. The blog page SHALL list all field reports, newest first.

#### Scenario: Blog order
- **WHEN** a person opens `/blog/`
- **THEN** the first card is "Is it Spring yet?" and the second card is "Play-It-All at Highland Recreation Complex"

### Requirement: Dark mode follows the system
The site SHALL use dark colors when the system asks for dark mode, and light colors in other cases.

#### Scenario: Change the system preference
- **WHEN** a person sets `prefers-color-scheme: dark` in the browser tools and loads `/kit/`
- **THEN** the page background is dark and the text is light
