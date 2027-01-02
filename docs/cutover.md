# Cutover to Cloudflare

This list moves `https://parkingparents.com` from the old host to the Cloudflare Worker. The reasons are in the migration plan in [`design.md`](../openspec/changes/refactor-to-astro/design.md), which also names the old host.

A person with access to the accounts does these steps. No check in this repository makes a deploy, and the only script that does is `pnpm deploy:preview`, for the preview.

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

## Before the merge

Stop automatic publishing on the old host. If you do not, a merge to `main` can replace the live site. After you stop it, the live site stays on its last deploy.

## Steps

1. Merge the PR. It has the site and the API.
2. Record all present DNS values of the domain. The rollback needs them. Then select the Cloudflare account, and make sure that `parkingparents.com` is a zone in it. If it is not, this step moves the name servers: first copy all DNS records to the new zone, also those for email.
3. Set the two secrets. Use a new Resend key with full access, because a key that can only send email gets status 401 for contacts. Delete the old key after the cutover. The first command asks if it must make the Worker. Answer yes.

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
6. Add the custom domain to the Worker. Cloudflare refuses it while the name has a CNAME record, so delete that record first. A short interruption is possible. Add the domain to `parking-parents`, and not to `parking-parents-preview`, which has no newsletter. The redirects do not move with the domain:
   - For `www`, make a proxied DNS record and a redirect rule to `https://parkingparents.com`.
   - For `http`, set the zone to always use `https`.
7. On the domain, check the 11 pages, `/sitemap.xml` and one old share image, for example `/_og/s/o_71oqtw.png`. `curl -sI https://parkingparents.com/ | grep -i x-robots-tag` must print nothing. If it prints `noindex`, search engines remove the site.
8. Send the sitemap again in the search console.
9. After one week without problems, delete the site on the old host and its secrets.

## Rollback

Before step 9, remove the custom domain from the Worker. Then put back the DNS values that you recorded in step 2. The last deploy is still on the old host.
