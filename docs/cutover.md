# Cutover to Cloudflare

This list moves `https://parkingparents.com` from the old host to the Cloudflare Worker. The reasons are in the migration plan in [`design.md`](../openspec/changes/refactor-to-astro/design.md), which also names the old host.

A person with access to the accounts does these steps. No script and no check in this repository makes a deploy.

## Before the first merge

Stop automatic publishing on the old host. If you do not, a merge to `main` starts a build of the live site there. The live site then stays on its last deploy.

## Steps

1. Merge both parts. Keep the time between the merges short.
2. Select the Cloudflare account. Make sure that `parkingparents.com` is a zone in it.
3. Set the two secrets. Use a new Resend key, and delete the old key after the cutover.

   ```bash
   pnpm exec wrangler secret put RESEND_API_KEY
   pnpm exec wrangler secret put RESEND_AUDIENCE_ID
   ```

4. Deploy to the `workers.dev` address, and run the route checks against it: each path in `tests/baseline/routes.txt` has status 200.

   ```bash
   pnpm verify
   pnpm exec wrangler deploy
   ```

5. Make one signup with an address that you control, two times. Check the contact in Resend. Check that the second signup shows "You're already on the list!". Nobody knows the real answer of Resend for a duplicate. If the message is different, correct the rule in `worker/newsletter.ts`.
6. Add the custom domain to the Worker. Keep the redirects from `www` and `http`.
7. On the domain, check the 11 pages, `/sitemap.xml` and one old share image, for example `/_og/s/o_71oqtw.png`.
8. Send the sitemap again in the search console.
9. After one week without problems, delete the site on the old host and its secrets.

## Rollback

Before step 9, point the domain back to the old host. The last deploy is still there.
