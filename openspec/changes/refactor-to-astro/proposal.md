# Proposal

## Why

Ticket BAD-48 asks for a change from Nuxt on Netlify to Astro on Cloudflare, with Hono for the server functions. Tickets BAD-49 (new UI theme with shadcn/radix) and BAD-50 (new layout) depend on it, because shadcn/radix needs React.

## What Changes

- Replace Nuxt 3, Vue and Nuxt UI with Astro 7, TypeScript strict and React 19 islands. All pages are static files.
- Keep each public URL, each heading anchor and the page metadata. A command compares the new build with the recorded baseline.
- Move the content to Astro content collections. Astro applies the zod rules at build time. Nuxt Content did not, and all 7 files in `content/parks` break the present rules.
- Replace `nuxt-og-image` with PNG files that the build makes.
- Replace `server/api/newsletter.ts` with a Hono route in one Cloudflare Worker. The Worker also serves the static files.
- Limit abuse of the newsletter route: content type, body size, zod validation and a rate limit for each IP address.
- **BREAKING** for operations: remove the Netlify module. The site needs a Cloudflare Worker to serve the API.
- Remove packages that have no user. Pin Node 24 and pnpm.
- Add tests for the logic that moves.
- Correct the defects that this move touches. `design.md` lists each defect and each visible difference.

Not in this change: a deploy, a DNS change, a change in Netlify, BAD-49, BAD-50 and new product functions.

## Capabilities

### New Capabilities

- `site-pages`: public URLs, redirects, the 404 page, navigation and page layout.
- `park-content`: the content files, their validation rules and heading anchors.
- `seo-metadata`: titles, descriptions, canonical links, JSON-LD, sitemap, robots and share images.
- `park-map`: map, clusters, filters, search as the map moves, and the park preview.
- `park-details`: the park page, field reports, recent update alert, nearby parks and favorites.
- `kit-checklist`: the kit page with its table of contents and copy buttons.
- `newsletter-signup`: the signup form and its API.
- `site-delivery`: the Worker, secrets, pinned tools and the checks before a release.

### Modified Capabilities

None. The repository has no specs before this change.

## Impact

- Code: all Vue files, `nuxt.config.ts`, `content.config.ts` and `server/` go away. New code is in `src/` and `worker/`.
- Content: `content/parks/**` stays in its folder, with small front matter corrections. `content/pages/*` moves into Astro pages.
- API: `POST /api/newsletter` keeps its path and its `{ ok, message }` body.
- Dependencies: see the version table in `design.md`.
- Operations: a merge to `main` can start a Netlify build of the live site. Read "Migration Plan" in `design.md` before a merge.
