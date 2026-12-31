# Cutover to Cloudflare

This list moves `https://parkingparents.com` from the old host to the Cloudflare Worker. The reasons are in the migration plan in [`design.md`](../openspec/changes/refactor-to-astro/design.md), which also names the old host.

A person with access to the accounts does these steps. No script and no check in this repository makes a deploy.

## Before the merge

Stop automatic publishing on the old host. If you do not, a merge to `main` can replace the live site. After you stop it, the live site stays on its last deploy.

## Steps

1. Merge the PR. It has the site and the API.
2. Record all present DNS values of the domain. The rollback needs them. Then select the Cloudflare account, and make sure that `parkingparents.com` is a zone in it. If it is not, this step moves the name servers: first copy all DNS records to the new zone, also those for email.
3. Set the two secrets. Use a new Resend key with full access, because a key that can only send email gets status 401 for contacts. Delete the old key after the cutover.

   ```bash
   pnpm exec wrangler secret put RESEND_API_KEY
   pnpm exec wrangler secret put RESEND_AUDIENCE_ID
   ```

4. Deploy to the `workers.dev` address, and request the 15 paths there. Each line must start with 200.

   ```bash
   pnpm verify
   pnpm exec wrangler deploy

   base=https://REPLACE-WITH-THE-WORKERS-DEV-ADDRESS
   while read -r route; do
     curl -s -o /dev/null -w "%{http_code} $route\n" "$base$route"
   done < tests/baseline/routes.txt
   ```

5. Make one signup with an address that you control, two times. Check the contact in Resend. Check that the second signup shows "You're already on the list!". Nobody knows the real answer of Resend for a duplicate. If the message is different, correct the rule in `worker/newsletter.ts`.

   Then unsubscribe this contact in Resend, and make one more signup. Record the message, and record if the contact is subscribed again. If the result is not acceptable, correct the API before step 6.
6. Add the custom domain to the Worker. Cloudflare refuses it while the name has a CNAME record, so delete that record first. A short interruption is possible. The redirects do not move with the domain:
   - For `www`, make a proxied DNS record and a redirect rule to `https://parkingparents.com`.
   - For `http`, set the zone to always use `https`.
7. On the domain, check the 11 pages, `/sitemap.xml` and one old share image, for example `/_og/s/o_71oqtw.png`.
8. Send the sitemap again in the search console.
9. After one week without problems, delete the site on the old host and its secrets.

## Rollback

Before step 9, remove the custom domain from the Worker. Then put back the DNS values that you recorded in step 2. The last deploy is still on the old host.
