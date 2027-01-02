# Design

## Context

See `proposal.md` for the reason. A trial in a temporary copy, with wrangler 4.177.0, confirmed these facts. A small server on the same computer took the place of the Cloudflare API. Nothing went to Cloudflare.

- `wrangler deploy` with the present `wrangler.jsonc` stops: "The following required secrets have not been set: RESEND_API_KEY, RESEND_AUDIENCE_ID". It sent a request for the static files before this, but not the upload of the Worker. **`wrangler deploy --dry-run` does not check the secrets.**
- `wrangler deploy --config wrangler.preview.jsonc` uploads without a secret.
- The header rule of decision 3 works for pages, redirects, images and the 404 page. It is absent with the host name `parkingparents.com`.
- The tests of decision 4 pass, and fail with faults 1, 4 and 5.

Not confirmed: a real deploy, and the look of the footer without the card, because a browser does not start in the sandbox of the planner.

## Goals / Non-Goals

**Goals:** a person can open the full site at a test address. No visitor can find a form that fails. The launch stays as strict as now.

**Non-Goals:** a launch, a staging system, a deploy from GitHub.

## Decisions

### 1. A separate configuration file

| Solution | Result |
| --- | --- |
| **`wrangler.preview.jsonc`, static files only** | Selected. No code runs, so there is no API, no secret and no request limit. `wrangler.jsonc` and the Worker types do not change. |
| `env.preview` in `wrangler.jsonc` | Rejected. It takes `main` from the top level, so the API is there without its secrets. In the trial, the types of the two secrets and the limiter became optional for the site also, and wrangler gave a warning about `ratelimits`. |
| Remove `secrets.required` until the launch | Rejected. The launch then does not stop without the secrets. |
| Secrets with values that are not real | Rejected. The form is there and always fails. |

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  // The test address: static files only, without the newsletter. The site itself is in wrangler.jsonc.
  "name": "parking-parents-preview",
  "compatibility_date": "2026-12-01",
  "send_metrics": false,
  "workers_dev": true,
  // No extra addresses for old versions
  "preview_urls": false,
  "assets": {
    "directory": "./dist-preview",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "404-page"
  }
}
```

At the launch, the domain goes to the Worker `parking-parents`, and not to the preview. The two Workers have different names and different folders, so a deploy of one cannot replace the other.

### 2. Newsletter off in the build

- `"build:preview": "astro build --mode preview --outDir dist-preview"`.
- `Footer.astro` shows the card only when `__NEWSLETTER__` is true. `astro.config.ts` sets it from the mode of the command. The full card goes away, with no text in its place (question 2).
- `--mode` is a part of the command, and no variable of the computer changes it. `import.meta.env.MODE` was rejected: `MODE` in the shell or in `.env` replaces its value, and could remove the form from the real site. `check:baseline` also counts the forms in the real build.
- `dist-preview/_astro/` still has the script file of the form. No page loads it. Accepted.
- `POST /api/newsletter` gives 405 and `GET` gives 404, both from the static files.
- Add `dist-preview` to `.gitignore` and to `exclude` in `tsconfig.json`.

### 3. Search engines

`public/_headers`:

```txt
https://:version.:subdomain.workers.dev/*
  X-Robots-Tag: noindex
```

- This is the example of the Cloudflare documentation. The rule compares the host name, so it has no effect on the real domain. Nobody must remove it at the launch.
- The file is in the two builds. The site Worker also has a `workers.dev` address during the cutover, and it is protected too.
- `robots.txt` does not change. A search engine must read a page to see the header.
- A rule without a host (`/*`) would remove the real site from search engines. Fault 4 and the new launch check protect against this.

### 4. Tests

- `tests/unit/wrangler-config.test.ts` reads the two files with `parseConfigFileTextToJson` of `typescript`. It checks the two required secrets, the two names, the two folders, `workers_dev` and `preview_urls`, and that the preview has no `main`, `secrets`, `vars`, `env`, `route` or `routes`.
- `tests/e2e/preview.test.ts` uses only `request`, no page. It reads the 15 paths and a path that does not exist, and sends the header `Host` with the two host names to the two servers.
- `playwright.config.ts`: `webServer` becomes a list. The second server is `wrangler dev --config wrangler.preview.jsonc --port 4322`, with its own inspector port, state folder, log folder and registry folder, as the first server has.
- `verify`: `pnpm build:preview` comes directly after `pnpm build`. `deploy:dry` also packages the preview.
- If a present test fails, correct the code, not the test.

### 5. What a person sees at the test address

| Thing | At the test address |
| --- | --- |
| Pages, menus, map | Complete. All links in the site stay on the test address. |
| Newsletter | Not there |
| Link in a message | Title and description, but probably no picture. The picture address is on the real domain, where the old site gives 404 until the launch. |
| Canonical link, sitemap, search data | They have the real domain. A visitor does not see them. |
| Filter links and "Share this list" (BAD-80) | They have the test address, and work. They stop when the preview is removed. |
| Saved parks | They stay in the browser for the test address only, and do not move to the real domain. |

All of this becomes correct on the real domain without a change.

### 6. Text for `docs/cutover.md`

Add this section before "Before the merge":

````markdown
## Preview at a test address

The preview is a second Worker, `parking-parents-preview`. It has the site without the newsletter. It does not use the domain, DNS or the old host. Each person with the address can open it. Do not write the address or the account name in this repository, which is public.

1. In the Cloudflare dashboard, open "Workers & Pages" in the correct account, and look at the `workers.dev` subdomain. It is a part of the test address and applies to the full account. If there is none, select one now. If you do not, wrangler can register a name that you did not select.
2. Get a clean copy of `main`. The last command must print nothing.

   ```bash
   git switch main
   git pull --ff-only
   pnpm install --frozen-lockfile
   git status --short
   ```

3. Log in. A person must do this in a browser. Then make sure that the account is correct. If there is more than one account, set `CLOUDFLARE_ACCOUNT_ID` in the shell, and not in a file. wrangler also reads an account and a token from a `.env` file in this folder, and sends the token to Cloudflare, so make sure that no such file has them.

   ```bash
   pnpm exec wrangler login
   pnpm exec wrangler whoami
   ```

4. Build, examine and deploy. This command makes a new `dist-preview`, and always uses the preview Worker. It stops if a path, the `noindex` rule or the build is not correct. To try it without a deploy, add `--dry-run`.

   ```bash
   pnpm deploy:preview
   ```

5. Check the address that the command prints. These commands only read.

   ```bash
   base=https://REPLACE-WITH-THE-TEST-ADDRESS
   # 15 lines, and each starts with 200
   while read -r route; do
     curl -s -o /dev/null -w "%{http_code} $route\n" "$base$route"
   done < tests/baseline/routes.txt
   # x-robots-tag: noindex
   curl -sI "$base/" | grep -i x-robots-tag
   # 0
   curl -s "$base/" | grep -c 'id="email"'
   # 200: the live site did not change
   curl -s -o /dev/null -w "%{http_code}\n" https://parkingparents.com/
   ```

   Then open the home page and the map on a phone. The map must show its streets.

**Cost:** none. Cloudflare does not charge for static files, and the preview has no code. The free plan is sufficient.

**Update:** a merge does not change the preview. After each merge, do steps 2, 4 and 5.

**Remove:** do this after step 7 of the launch, or at any time. The command shows the name of the Worker, and you must write that name. Without a terminal, it stops.

```bash
pnpm delete:preview
```
````

Change these launch steps:

- Step 3: "The first command asks if it must make the Worker. Answer yes."
- Step 6: "Add the domain to `parking-parents`, and not to `parking-parents-preview`, which has no newsletter."
- Step 7: "`curl -sI https://parkingparents.com/ | grep -i x-robots-tag` must print nothing. If it prints `noindex`, search engines remove the site."

Also add `pnpm build:preview` to the table and to "Deploy" in `README.md`, with a link to this section.

### 7. Content that is not final

Each person with the address sees this. The change does not correct it.

| Where | What |
| --- | --- |
| All parks | No photos |
| Branchton, Cross Creek | The text is only "deets coming soon" |
| Highland, Julian B Lane | The park page has only a link to Google Maps |
| Flatwoods | Errands that nobody confirmed: a cafe with its name, a post office, a grocery |
| Julian B Lane | Marked as shaded, but the report says 10% shade. The description of the report is from a different visit. |
| Julian B Lane | A health statement about the sun, in quotation marks, without a real source |
| Two field reports | From February 2026. Opening times and facilities can be different now. |
| The Kit | The tips are general. The copied list ends with "Shared from ParkScout". |
| Footer | "2022" |

## Questions for the owner

1. Can each person with the address open the test site, with the content of decision 7? **Default: yes.** It is not in search engines, but it is not private. Alternative: a Cloudflare login for persons that you name.
2. Is the newsletter area fully absent at the test address? **Default: yes.** Alternative: the line "The newsletter starts soon."
3. Which Cloudflare account, and which `workers.dev` subdomain? **Default: the account that will have the domain, with its present subdomain.** The subdomain is visible in the test address. Do not write the answer in this repository.

## Faults that the validator must seed

Seed one fault at a time, run the command, and restore the file. Each command must fail. E2E is `pnpm build && pnpm build:preview && pnpm test:e2e`.

| # | Fault | Command |
| --- | --- | --- |
| 1 | `Footer.astro`: show the card always | E2E |
| 2 | `package.json`: remove `--mode preview` from `build:preview` | E2E |
| 3 | `astro.config.ts`: use `===` and not `!==` | E2E |
| 4 | `public/_headers`: use `/*` and not the host rule | E2E |
| 5 | Delete `public/_headers` | E2E |
| 6 | `wrangler.preview.jsonc`: remove `not_found_handling` | E2E |
| 7 | `wrangler.jsonc`: remove one name from `secrets.required` | `pnpm test` |
| 8 | `wrangler.preview.jsonc`: use the name `parking-parents` | `pnpm test` |
| 9 | `wrangler.preview.jsonc`: add `"main": "worker/index.ts"` | `pnpm test` |
| 10 | `wrangler.preview.jsonc`: use the folder `./dist` | `pnpm test` |
| 11 | `wrangler.preview.jsonc`: remove `preview_urls` | `pnpm test` |

## Risks / Trade-offs

- [A person uses wrangler without `--config`] → After the launch, this changes or deletes the real site. The preview steps use only `pnpm deploy:preview` and `pnpm delete:preview`, which always name the preview.
- [The preview becomes old] → The update is three commands. An automatic deploy is in the follow-up list.
- [A person sends the test address to others] → Question 1, and remove the preview at the launch.

## Follow-up list

- An automatic preview deploy after each merge. It needs a Cloudflare token in GitHub.
- Correct the content of decision 7, first the health statement and the errands.
- A newsletter area that the owner can switch on without a new build, only if the Resend account comes after the launch.
