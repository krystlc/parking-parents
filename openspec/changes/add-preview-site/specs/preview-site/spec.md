## Purpose

This capability defines the site at a test address: what it has, what it does not have, and how it stays apart from the real site.

## ADDED Requirements

### Requirement: The preview needs no secret and has no API
The preview SHALL be a separate Worker with the name `parking-parents-preview` and only static files. It SHALL have no Worker code, no secret and no variable.

#### Scenario: Package without an account
- **WHEN** a person without Cloudflare credentials runs `pnpm build:preview` and `pnpm exec wrangler deploy --dry-run --config wrangler.preview.jsonc`
- **THEN** the command prints `No bindings found.` and `--dry-run: exiting now.`, and exits with code 0

#### Scenario: Signup request
- **WHEN** a test sends `POST /api/newsletter` to the local preview
- **THEN** the status is 405

#### Scenario: Apart from the real site
- **WHEN** a person runs `pnpm test`
- **THEN** a test confirms that the two configuration files have different names and different folders, and that the preview has no `main`, `secrets`, `vars`, `env`, `route` or `routes`

### Requirement: Same site without the newsletter
The preview SHALL have all paths of the site. No page SHALL show or load the newsletter form, or show a text about a signup.

#### Scenario: Paths
- **WHEN** a test requests the 15 paths of `tests/baseline/routes.txt` and `/nope/` from the local preview
- **THEN** the 15 paths give status 200, and `/nope/` gives status 404 with the 404 page of the site

#### Scenario: No form
- **WHEN** a person runs `pnpm build:preview` and then `grep -rlE 'id="email"|NewsletterForm|Subscribe' dist-preview | grep '\.html$'`
- **THEN** there is no result

#### Scenario: No other difference
- **WHEN** a person runs `pnpm build && pnpm build:preview` and then `diff -rq dist dist-preview`
- **THEN** each line names two `.html` files that differ, and no line starts with `Only in`

### Requirement: The launch stays strict
A deploy of the real site without `RESEND_API_KEY` and `RESEND_AUDIENCE_ID` SHALL stop. The real site SHALL have the newsletter form.

#### Scenario: Required secrets
- **WHEN** a person runs `pnpm test`
- **THEN** a test confirms that `secrets.required` in `wrangler.jsonc` has exactly the two names

#### Scenario: No change for the site
- **WHEN** a person runs `git diff --stat <commit of this plan> -- wrangler.jsonc worker content tests/baseline pnpm-lock.yaml`
- **THEN** there is no result

### Requirement: Search engines ignore only the test address
Each response with a `workers.dev` host name SHALL have the header `X-Robots-Tag: noindex`, other than a response of the API. A response with a different host name SHALL NOT have this header.

#### Scenario: Two host names
- **WHEN** a test requests `/`, `/nope/` and `/og/home.png` from the local site and from the local preview, first with the header `Host: parking-parents.example.workers.dev` and then with `Host: parkingparents.com`
- **THEN** the first response has `X-Robots-Tag: noindex`, and the second response does not have the header

### Requirement: Steps for a person
`docs/cutover.md` SHALL have the steps to deploy, check, update and remove the preview, and its cost. The repository SHALL NOT have the account name or the real test address.

#### Scenario: No private detail
- **WHEN** a person runs `git grep -nE '[a-z0-9-]+\.workers\.dev' -- . ':!worker/worker-configuration.d.ts'`
- **THEN** each result is the host rule or has the name `example`

#### Scenario: Launch check
- **WHEN** a person reads the launch steps in `docs/cutover.md`
- **THEN** step 7 has a command that must print no `X-Robots-Tag` for the real domain
