# Design

## Context

See `proposal.md` for the reason. `baseline/` records the present site.

Facts that control the design:

- The site has 11 pages, 5 parks and 2 field reports. All data is known at build time.
- The live site is static. `GET /api/newsletter` returns 404 there, so the signup is probably broken now. Nobody tested it with a real request.
- Nuxt Content uses the zod schema for the database columns only. It does not reject a file. Astro does.
- The page font is the system font stack. The live CSS has no web font.
- The live build has a time 4 minutes after the last commit on `main`. Netlify thus probably builds each push to `main`.

A small trial project confirmed these points with the versions below: the install has no peer errors, the build is static, the heading ids are equal to the baseline, the share image works, the local Worker gives the redirects, 404, 413 and 429 results in the specs, and the dry run passes. The trial did not run the test tools, the map in a browser or a Resend request.

## Goals / Non-Goals

**Goals:**

- Static HTML for all pages. JavaScript only where a person interacts.
- A look that is near to the present look, without Nuxt UI.
- Logic in plain TypeScript functions that tests can call without a browser.

**Non-Goals:**

- shadcn, radix, a new theme (BAD-49) or a new layout (BAD-50).
- Client-side navigation, a CMS, a database, analytics or Turnstile.
- A deploy, DNS work or a change in Netlify.

## Decisions

### 1. Versions

Registry data from 2026-12-31. The rule: the newest version that is 7 days old or more, to decrease the supply chain risk. Pin exact versions (no `^`).

| Package | Pin | User |
| --- | --- | --- |
| astro | 7.5.3 (latest 7.5.5) | framework |
| @astrojs/react | 7.1.11 | islands |
| @astrojs/mdx | 8.2.1 | kit page |
| @astrojs/markdown-satteri | 0.5.1 | heading id plugin; peer of mdx |
| github-slugger | 2.0.0 | heading id plugin |
| react, react-dom | 19.3.1 | islands |
| hono | 5.0.5 (latest 5.0.7) | API |
| resend | 6.51.2 (latest 6.51.3) | API |
| zod | 4.6.7 | API and filters. Content uses `astro/zod`. |
| leaflet | 1.9.4 | map |
| react-leaflet | 5.0.0 | map |
| supercluster | 9.1.0 | clusters. It has its own types. |
| date-fns | 4.4.0 | report age |
| lucide-react | 1.96.0 (latest 1.98.0) | icons in islands |
| @lucide/astro | 1.96.0 (latest 1.98.0) | icons in Astro files |
| tailwindcss, @tailwindcss/vite | 4.3.5 | styles |
| satori | 0.67.1 (latest 0.67.2) | share images |
| sharp | 0.35.6 | share images |
| @fontsource/geist | 5.3.1 | share images. Version 5 has the `woff` files that satori needs. |
| wrangler | 4.177.0 | Worker, dry run, types |
| typescript | 6.0.3 (latest 7.1.2) | `@astrojs/check` accepts only 5 and 6 |
| @astrojs/check | 0.9.12 | type check |
| @types/react, @types/react-dom | 19.3.4, 19.3.0 | types |
| @types/leaflet, @types/node | 1.9.23, 24.19.5 | types |
| vitest | 5.1.2 | unit tests |
| jsdom, @testing-library/react | 31.3.0, 16.3.3 | component tests |
| @playwright/test | 1.66.1 | browser tests |

- Node: `24.24.0` in `.node-version`, and `"engines": { "node": "24.x" }`.
- pnpm: `"packageManager": "pnpm@11.22.0"`. The trial used this version. The latest is 12.31.0, but pnpm 12 needs an operating system file lock that a sandboxed macOS shell refuses. Change to 12 in a separate ticket.
- pnpm 11 does not read the `pnpm` field in `package.json`. Put `allowBuilds` for `esbuild`, `sharp` and `workerd` in `pnpm-workspace.yaml`.

### 2. No Astro Cloudflare adapter

No page needs a server. Astro makes `dist/`, and a separate file `worker/index.ts` has the API. Alternative: `@astrojs/cloudflare` 15.0.1 with Astro endpoints. Rejected: it adds a server build for one route, and the ticket asks for Hono.

Use `wrangler` with `wrangler.jsonc`. Cloudflare now recommends its new `cf` tool (1.4.0). It is only weeks old, and the trial used wrangler. A later change is possible.

### 3. Worker configuration

```jsonc
{
  "name": "parking-parents",
  "main": "worker/index.ts",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./dist",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "404-page",
    "run_worker_first": ["/api/*"]
  },
  "ratelimits": [
    { "name": "NEWSLETTER_LIMITER", "namespace_id": "1001", "simple": { "limit": 5, "period": 60 } }
  ],
  "secrets": { "required": ["RESEND_API_KEY", "RESEND_AUDIENCE_ID"] }
}
```

`trailingSlash: 'always'` and `build.format: 'directory'` in Astro keep the live URLs, which end with a slash. `public/_redirects` has one line: `/_og/* /og/home.png 302`.

### 4. Newsletter API

Order of the checks: method, content type, body size (`hono/body-limit`), rate limit with the key `cf-connecting-ip`, JSON and zod, Resend.

- The present code expects an exception from the Resend package. The package returns `{ data, error }` and does not throw. A test with a stub confirmed this. The present code thus shows a success when Resend fails. The new code reads `error`.
- The old rule "422 is a duplicate" is incorrect, because 422 is also the status for incorrect input. The new rule is status 409 or the text `already exists`. The real answer for a duplicate is not known, because nobody sent a request. Check it during the cutover.
- A JSON content type makes the browser ask for permission before a request from a different site. The API gives no CORS permission. Thus no more origin check is necessary.
- The Resend client gets the key from the Worker `env` in each request.
- If robots still abuse the form, add Turnstile in a separate ticket.

### 5. Islands

| Part | Type | Reason |
| --- | --- | --- |
| Map page: map, filter panel, preview, URL state | One React island, `client:only="react"` | Leaflet needs `window`. The parts share state. |
| Save button | React island, `client:only="react"` | The state is in the browser storage. |
| Newsletter form | React island, `client:visible` | Form state. |
| Table of contents | Astro with a small script | One IntersectionObserver. The links are static. |
| Copy checklist | Astro with a small script | One click handler. |
| Report age and recent alert | Astro with a small script | The HTML has the date. The script writes the age or shows the alert. |
| Header, footer, breadcrumbs, cards, nearby parks, report list, hero, articles | Astro | No interaction. |

The panels use the HTML `<dialog>` element with `showModal()`. It gives focus control and the Escape key without a package. BAD-49 can replace it with a shadcn sheet.

`react-leaflet` replaces `@nuxtjs/leaflet`. Import the Leaflet marker images and set them in the icon options, because the default image paths break in a bundle. The cluster marker is a `divIcon` of 35 by 35 pixels with the present CSS.

### 6. Files

```
astro.config.ts  wrangler.jsonc  tsconfig.json  .node-version  pnpm-workspace.yaml
content/parks/**            (stays)
public/                     favicon.ico logo.png robots.txt _redirects
src/content.config.ts       loaders and schemas
src/lib/                    schemas filters geo clusters favorites dates seo routes heading-ids
src/components/             Astro files; islands in src/components/islands/
src/layouts/Base.astro      one layout, with a `fullscreen` option
src/pages/                  index blog kit.mdx 404 parks/index parks/[...slug] sitemap.xml og/[...slug].png
src/styles/global.css
worker/index.ts  worker/newsletter.ts
scripts/check-baseline.ts
tests/baseline/             copy of openspec/.../baseline/{routes.txt,pages.json}
tests/unit/  tests/e2e/
```

- `content/pages/home.md` becomes `src/pages/index.astro`. `content/pages/kit.md` becomes `src/pages/kit.mdx`. They use Nuxt-only syntax (`::KitChecklist`).
- The sitemap is a small endpoint. `@astrojs/sitemap` makes `sitemap-index.xml`, and the present URL is `/sitemap.xml`.
- `src/lib/routes.ts` gives the page list to the sitemap and to the share images.

### 7. Content rules

Keep the present rules. Four changes are necessary so that the present files pass:

| Rule | Files that fail | Change |
| --- | --- | --- |
| `address.zip` is text | 5 parks | Accept a number and change it to text |
| date is `YYYYMMDD` | 2 reports | Also accept `YYYY-MM-DD` and a YAML date |
| `parking` and `ageGroup` are required | branchton, cross-creek, flatwoods | Optional. The files have no data, and nobody must invent it. |
| description has 50 characters or more | branchton, cross-creek | Keep the rule. Write a longer text from the facts in the same file. |

New descriptions:

- Branchton Park: "Fenced, shaded park in Thonotosassa with restrooms and paved paths. Full field notes are coming soon."
- Cross Creek Park: "Fenced, shaded park in Tampa with paved paths and no restrooms. Full field notes are coming soon."

`julian-b-lane-park/2026-02-22.md` has `description` two times, and Astro stops on it. Delete the first one, because the live site shows the second one.

### 8. Heading ids and article text

Astro and Nuxt make different ids: `the-clean--dry-kit` and `the-clean-dry-kit`. A small Sätteri plugin uses the Nuxt rule: slug, join repeated hyphens, remove one hyphen at each end, put `_` before a digit at the start. Give the plugin as a factory, so that each file starts with a new slugger. Set `smartPunctuation: false`.

### 9. Styles

Copy the class lists that the live HTML has, and define the Nuxt UI color names (`text-muted`, `bg-elevated`, `border-muted`) in `@theme`. Then the markup stays the same, and BAD-49 changes one file. Values: neutral is slate, primary is green 500 (400 in dark mode), info and secondary are blue 500 (400 in dark mode).

| Name | Light | Dark |
| --- | --- | --- |
| dimmed / muted / toned | 400 / 500 / 600 | 500 / 400 / 300 |
| text / highlighted | 700 / 900 | 200 / white |
| bg / muted / elevated / accented | white / 50 / 100 / 200 | 900 / 800 / 800 / 700 |
| border / muted / accented | 200 / 200 / 300 | 800 / 700 / 700 |

The radius base is 0.25rem and the container is 80rem.

### 10. Baseline check

`scripts/check-baseline.ts` runs with Node 24 without a build step. It reads `dist` and `tests/baseline`, and checks routes, metadata, JSON-LD, heading ids, internal links, sitemap and share image files. The script has one list of approved differences. Each entry gives the page, the field and the reason. The list is:

- `/blog/` and `/parks/`: new titles.
- Branchton and Cross Creek: new descriptions (also in Open Graph and JSON-LD).
- JSON-LD: `postalCode` is text, `image: null` is absent, breadcrumb URLs end with a slash, `datePublished` has no time.

### 11. Tests

| Logic | Tool |
| --- | --- |
| Filters, URL values, area, distance, clusters, favorites, dates, schemas, JSON-LD, heading ids | Vitest (Node) |
| Newsletter route: `app.request()` with a `fetch` stub and a fake limiter | Vitest (Node) |
| Newsletter form, Save button | Vitest with jsdom and Testing Library |
| Map, panels, URL state, favorites after a reload, table of contents, copy, form | Playwright (Chromium) with `wrangler dev`. Block the map tiles and stub `/api/newsletter`. |

`@cloudflare/vitest-pool-workers` 0.23.0 needs Vitest 4. The Hono route has no part that needs it.

### 12. Visible differences

1. A link loads a full page. Nuxt changed the page in the browser.
2. No toast after a signup. The text in the form area gives the result.
3. Buttons, fields, check boxes, panels and focus rings are near to Nuxt UI, but not equal.
4. Report age and the recent alert are correct at the time of the visit.
5. The report date is `2026-02-15`, not `2026-02-15T00:00:00.000Z`.
6. The surface label on park cards is `Paved`, not `[ "paved" ]`.
7. Headings in articles are not links. Their ids stay.
8. The two short park descriptions are longer.
9. The filter URL has only active filters.
10. Page redirects have status 307, not 301. Canonical links tell search engines the correct URL.
11. Share images are 1200 by 600 pixels, not 2400 by 1200, and have new URLs.
12. The sitemap has no `lastmod`, image or style sheet entries, and its URLs end with a slash.
13. The 404 page has the site header.
14. The footer has no newsletter form until part 2.
15. The map fits the screen, and its attribution is visible. On the old site, the attribution was below the edge of the screen.
16. The map page shows a text while the map loads.
17. The label row can wrap to a second line on a narrow screen.
18. The header of a field report is one line shorter at 390 pixels, because the date is short (difference 5).

### 13. Defects in the present site

| Defect | Action |
| --- | --- |
| Signup shows a success when Resend fails | Correct here |
| API error text shows internal zod JSON | Correct here |
| A reload of `/parks?t=paved` breaks: the schema expects a list. Confirmed with the schema, not in a browser. | Correct here |
| `/blog/` and `/parks/` have no title. No page has `lang` or a canonical link. | Correct here |
| Alert date is one day early in Tampa (UTC date shown in local time) | Correct here |
| Raw date and raw list text (differences 5 and 6) | Correct here |
| Sitemap, links and breadcrumbs point to URLs that redirect | Correct here |
| A `main` element is inside a different `main` element | Correct here |
| Stray `import` text after the script in `AppFooter.vue` | Goes away |
| The pnpm and Node versions are not pinned | Correct here |
| Distance sort has no control, and the map has no order. The README says that it is done. | Do not move the dead code. Nearby parks use the distance function. Separate ticket (BAD-50). |
| Filters for restrooms, swings, stroller, parking and age have no control and no effect | Do not move. Separate ticket. |
| Dark map style exists, but no element uses it | Do not move. Separate ticket (BAD-49). |
| Fenced and shade labels show only when a park has a report | Keep. Separate ticket. |
| Text filter says "neighborhood", but does not search the city | Keep. Separate ticket. |
| No message when no park matches | Keep. README task TASK-602. |
| `Review` JSON-LD always has 5 stars. This can break the search engine rules for reviews. | Keep. Separate ticket, soon. |
| The Julian B Lane report has the description of a different visit | Keep. Separate ticket. |
| Texts: "2022" in the footer, "ParkScout" in the copied list | Keep. Separate ticket. |

## Risks / Trade-offs

- [A merge to `main` starts a Netlify build of the live site] → Stop automatic publishing in Netlify before the merge. See the migration plan.
- [Large review] → Two parts, each with its own validation, in one PR. See the migration plan.
- [The look is different] → The reviewer compares screenshots of each page at 390 and 1280 pixels, in light and dark mode, with the live site.
- [The rate limit is not exact and is separate in each location] → It is sufficient for one form. Turnstile is the next step.
- [Tests could reach Resend] → A test setup file rejects each `fetch` without a stub. `.dev.vars.example` has values that are not real. With `wrangler dev`, send only incorrect addresses.
- [OpenStreetMap refuses requests without a referrer] → Do not set a `no-referrer` policy.

## Migration Plan

**Two parts, one PR.** The first plan was two PRs, to keep the security-relevant API apart from the pages. One PR now replaces them. Reason: with two PRs, `main` has a state without the signup form between the merges. The two parts stay separate in the commits and in the validation. Difference 14 in decision 12 thus never gets to `main`.

- Part 1: the Astro site without the newsletter form. It removes Nuxt and Netlify. It works as a static site, and all checks other than the API checks pass.
- Part 2: the Worker, the API, the newsletter form, the dry run and the cutover text. Its base is part 1.

A part that keeps Nuxt and moves only the logic was rejected: it adds changes to Vue code that part 1 then deletes.

**Before the merge:** a person with Netlify access stops automatic publishing. The live site then stays on its last deploy.

**Cutover list, for later and not in this ticket:**

1. Merge the PR.
2. Select the Cloudflare account and make sure that `parkingparents.com` is a zone in it.
3. Set `RESEND_API_KEY` and `RESEND_AUDIENCE_ID` with `wrangler secret put`. Use a new key, and delete the old key after the cutover.
4. Deploy to the `workers.dev` address. Run the route checks against it.
5. Make one signup with an address that the owner controls, two times. Check the contact in Resend and the duplicate message.
6. Add the custom domain to the Worker. Keep the redirects from `www` and `http`.
7. Check the 11 pages, `/sitemap.xml` and one old share image on the domain.
8. Send the sitemap again in the search console.
9. After one week without problems, delete the Netlify site and its secrets.

**Rollback:** before step 9, point the domain back to Netlify. The last deploy is still there.
