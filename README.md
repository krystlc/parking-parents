# 🌳 Parking Parents: The Parent's Park Guide

Parking Parents is a high-utility discovery platform for parents. It bridges the gap between static map data and real-time "vibe" reports, ensuring parents have the logistical data they need before leaving the house.

---

## 🛠 Project Roadmap (v1.0)

### 🗺️ Geospatial Discovery (The Map)
- [x] **TASK-101:** Implement `Supercluster` logic for Mapbox/Leaflet marker clustering to handle high density.
- [x] **TASK-102:** Develop "Search as I move" map bounds re-fetching for real-time park discovery.
- [x] **TASK-103:** Create a sliding "Park Preview Card" for mobile map interactions (drawer-style).
- [x] **TASK-104:** Build multi-select filtering logic for Zod-validated amenities (Fenced, Shaded, Rubber Floor).
- [x] **TASK-105:** Implement "Distance from me" sorting using the Browser Geolocation API.

### 📄 Content Architecture (Parks & Field Reports)
- [x] **TASK-201:** Develop a `Breadcrumb` component with dynamic content path injection (Park > Update).
- [x] **TASK-202:** Implement "Sibling Park" recommendation engine based on proximity or shared tags.
- [x] **TASK-203:** Build `FieldReportList` component to query child collections by `parkId` in frontmatter.
- [x] **TASK-204:** Create a "Condition Alert" flag on Park Master pages if a Field Report is < 7 days old.
- [x] **TASK-205:** Bridge Parent/Child data via `useAsyncData` to show latest "Vibe" on the Master Profile.

### 🎒 The Kit & Prose Experience
- [x] **TASK-301:** Implement `TableOfContents` component with an Intersection Observer for active-link tracking.
- [x] **TASK-302:** Develop a `StickyAside` layout for desktop to keep the TOC visible during long reads.
- [ ] ~~**TASK-303:** Create "Age-Switching" sections for the Baby Bag page (Infant vs. Toddler vs. Preschooler).~~
- [x] **TASK-304:** Build a "Copy Checklist" utility for one-click export of bag items to mobile Notes apps.

### 📈 SEO & Metadata Authority
- [x] **TASK-401:** Automate OpenGraph (OG) image generation for Park pages at build time.
- [x] **TASK-402:** Standardize JSON-LD Schema.org `Place` and `Review` snippets for Park entities.
- [x] **TASK-403:** Implement Zod-based frontmatter validation to ensure 100% metadata coverage.
- [x] **TASK-404:** Configure `sitemap.xml` to prioritize Master Park pages over individual Field Reports.

### 💌 Conversion & Growth
- [ ] **TASK-501:** Integrate a newsletter signup CTA in the footer (Resend).
- [ ] **TASK-502:** Design a "Park of the Month" newsletter template for automated engagement.
- [x] **TASK-503:** Implement "Save to Favorites" using LocalStorage to encourage user stickiness.

### 🏗️ Infrastructure & V1.0 Polish
- [ ] **TASK-601:** Implement an image component with a provider (IPX/Cloudinary) for optimized mobile performance.
- [ ] **TASK-602:** Design "Empty States" for search results with "Clear All Filters" quick-actions.
- [ ] **TASK-603:** Create a "Submit a Correction" form to crowdsource data accuracy from other parents.
- [ ] **TASK-604:** Configure a basic PWA manifest for offline access to park addresses/details.

---

## 🚀 Tech Stack

* **Framework:** Astro 7 with static pages, and React 19 for the interactive parts
* **Language:** TypeScript (strict)
* **Styling:** Tailwind CSS v4 (colors, fonts, type scale and prose rules in `src/styles/global.css`), and reusable parts in `src/components/ui/`, with Radix for the sheet
* **Content:** Astro content collections, validated with Zod at build time
* **Map:** Leaflet with Supercluster
* **Newsletter API:** Hono in a Cloudflare Worker, which also serves the static files, and Resend for the mailing list
* **Tests:** Vitest and Playwright

## Setup

You need Node 24 (see `.node-version`) and pnpm 11 (see `packageManager` in `package.json`).

```bash
pnpm install --frozen-lockfile
```

The browser tests need Chromium. Install it one time:

```bash
pnpm exec playwright install chromium
```

## Development

Start the development server on `http://localhost:4321`:

```bash
pnpm dev
```

Parks and field reports are Markdown files in `content/parks/<park>/`. `index.md` is the park, and `<date>.md` is a field report. The rules for the front matter are in `src/lib/schemas.ts`. The build stops when a file breaks a rule.

## Build

Make the static site in `dist/`, and look at it on `http://localhost:4321`:

```bash
pnpm build
pnpm preview
```

## Newsletter API

`worker/` has the API for the signup form. `pnpm dev` and `pnpm preview` do not start it. To start the built site together with the API on `http://localhost:8787`, make a local file for the secrets and start the Worker:

```bash
cp .dev.vars.example .dev.vars
pnpm build
pnpm exec wrangler dev
```

Git ignores `.dev.vars`. The example values are not real. With them, a signup with a correct address still sends a request to Resend, and Resend refuses it.

After a change in `wrangler.jsonc`, make the types again:

```bash
pnpm exec wrangler types worker/worker-configuration.d.ts
```

## Deploy

A merge does not deploy the Worker. [`docs/cutover.md`](docs/cutover.md) has the steps to move the domain to Cloudflare, and the rollback. This command packages the Worker without a deploy and without an account:

```bash
pnpm deploy:dry
```

A second Worker can show the site at a test address, without the newsletter. `pnpm build:preview` makes its files in `dist-preview/`, and `pnpm deploy:dry` also packages it. [The preview steps](docs/cutover.md#preview-at-a-test-address) have the deploy (`pnpm deploy:preview`), the update and the removal (`pnpm delete:preview`).

## Checks

Run all checks before you open a pull request:

```bash
pnpm verify
```

This command runs these checks in sequence, and stops at the first failure:

| Command | Check |
| --- | --- |
| `pnpm check` | Types of the site and the Worker |
| `pnpm test` | Unit and component tests |
| `pnpm build` | Content rules and build |
| `pnpm build:preview` | Build of [the preview](docs/cutover.md#preview-at-a-test-address), without the newsletter |
| `pnpm check:baseline` | URLs, metadata, heading ids, links, sitemap and share images, compared with `tests/baseline` |
| `pnpm test:e2e` | Browser tests against the local Worker with the files in `dist/`, and against the local preview with the files in `dist-preview/` |
| `pnpm deploy:dry` | Package of the Worker and of the preview, without a deploy |
