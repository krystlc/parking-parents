## Purpose

This capability defines how the project builds, tests and packages the site for Cloudflare, and how it protects its secrets.

## ADDED Requirements

### Requirement: One Worker serves the site and the API
One Cloudflare Worker SHALL serve the static files and the API. Page requests SHALL NOT start the Worker code. Only paths below `/api/` SHALL start it.

#### Scenario: API path in the browser
- **WHEN** a client requests `/api/nope` with the header `Sec-Fetch-Mode: navigate` from the local Worker
- **THEN** the response is JSON with status 404, not the HTML 404 page

### Requirement: Dry run
The project SHALL have a command that packages the Worker and the static files without a deploy and without an account.

#### Scenario: Dry run without a login
- **WHEN** a person without Cloudflare credentials runs `pnpm build` and then `pnpm deploy:dry`
- **THEN** the command shows the rate limit binding, prints `--dry-run: exiting now.` and exits with code 0

### Requirement: Secrets stay on the server
`RESEND_API_KEY` and `RESEND_AUDIENCE_ID` SHALL be Worker secrets. They SHALL NOT be in the repository, in the Worker configuration values or in the static files.

#### Scenario: Search the client files
- **WHEN** a person builds with the environment value `RESEND_API_KEY=canary-123` and searches `dist` for `canary-123` and `RESEND_`
- **THEN** there is no result

#### Scenario: Missing secret
- **WHEN** a person reads `wrangler.jsonc`
- **THEN** `secrets.required` has the two names, so that a deploy without them stops

### Requirement: Pinned tools
The project SHALL pin Node 24 and an exact pnpm version, and SHALL install from the lockfile.

#### Scenario: Clean install
- **WHEN** a person deletes `node_modules` and runs `pnpm install --frozen-lockfile` with Node 24
- **THEN** the install passes without a change in the lockfile

### Requirement: Old platform is gone
The repository SHALL NOT have Nuxt, Vue or Netlify packages, configuration or source files.

#### Scenario: Search the repository
- **WHEN** a person runs `git grep -ilE "nuxt|netlify|vue" -- . ":!openspec" ":!pnpm-lock.yaml"`
- **THEN** there is no result, except a line that explains an old id or URL form

### Requirement: No unused packages
Each package in `package.json` SHALL have a user in the source, in a script or as a required peer.

#### Scenario: Package check
- **WHEN** a reviewer compares each package name with the version table in `design.md`
- **THEN** each package has the user that the table gives

### Requirement: One command for all checks
The command `pnpm verify` SHALL run the type check, unit tests, build, baseline check, browser tests and dry run, and SHALL stop at the first failure.

#### Scenario: Clean copy
- **WHEN** a person runs `pnpm install --frozen-lockfile` and `pnpm verify` on a clean copy
- **THEN** the command exits with code 0 and makes no deploy
