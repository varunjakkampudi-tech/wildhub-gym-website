# Domain configuration — wildhubgym.in

Canonical live site: https://wildhubgym.in/
Client sign-off: [CLIENT_SIGNOFF.md](CLIENT_SIGNOFF.md).

Repository URLs use the canonical domain: canonical link,
Open Graph/Twitter URLs and image, JSON-LD URLs,
`public/sitemap.xml`, the `public/robots.txt` sitemap line,
`src/config/gym.ts` `siteUrl`, README and docs live links.
The manifest `start_url`/scope stay relative. Keep the Google
verification file (`public/google2ac5b2cae5fd9afd.html`) deployed —
it must stay reachable; do not rename or reformat it.

## 1. Registration and renewal

1. Keep **wildhubgym.in** registered in the client's name/details so
   ownership and renewal stay with the client. First year as
   agreed; **client renews from year 2** — set a renewal reminder
   30 days before expiry and confirm the auto-renew choice with the
   client.
2. Decline add-ons (hosting, email, privacy upsells beyond the
   included WHOIS privacy) unless the client asks.
3. Keep registrar lock and two-factor authentication enabled on the
   account.

## 2. DNS records (GitHub Pages)

In the registrar DNS for `wildhubgym.in`, remove parking records,
then set:

| Type  | Name | Value                          |
| ----- | ---- | ------------------------------ |
| A     | @    | 185.199.108.153                |
| A     | @    | 185.199.109.153                |
| A     | @    | 185.199.110.153                |
| A     | @    | 185.199.111.153                |
| AAAA  | @    | 2606:50c0:8000::153            |
| AAAA  | @    | 2606:50c0:8001::153            |
| AAAA  | @    | 2606:50c0:8002::153            |
| AAAA  | @    | 2606:50c0:8003::153            |
| CNAME | www  | varunjakkampudi-tech.github.io |

Verify the GitHub Pages IP addresses against GitHub's current
documentation before saving. TTL: 3600 (lower to 600 during a
change window if a quick rollback might be needed). The `www`
CNAME target is the GitHub Pages host; it is not the canonical
site URL.

## 3. GitHub Pages settings

1. Add `public/CNAME` containing exactly one line:
   `wildhubgym.in`
2. Repo → Settings → Pages → Custom domain: `wildhubgym.in`,
   Save. Wait for the DNS check to pass (minutes to a few hours).
3. When the certificate is issued, enable **Enforce HTTPS**.
4. Confirm `https://www.wildhubgym.in` redirects to
   `https://wildhubgym.in`.
5. Run the full gate (`npm run check`, visual, a11y, e2e) on
   `develop`, then sync to `main` (production/deploy only) and
   confirm all four workflows green.

## 4. Search and sharing updates

1. Google Search Console: add a **Domain property** for
   `wildhubgym.in` (DNS TXT verification at the registrar) and
   submit `https://wildhubgym.in/sitemap.xml`.
2. Update the website link on the Google Maps / Business Profile
   listing, WhatsApp business profile, and any social profiles
   the client supplies.
3. Test the WhatsApp share preview with the canonical URL (title,
   description, 1200×630 image) on a real phone.

## 5. Verification checklist

- [ ] `https://wildhubgym.in` loads with valid HTTPS, no warning
- [ ] `www` redirects to the canonical domain
- [x] Canonical, sitemap, robots, OG and schema URLs use the domain
- [ ] Search Console domain property verified, sitemap read OK
- [ ] PageSpeed re-run on the domain (target 100s, CLS 0)
- [ ] Call / WhatsApp / Directions still work from the live page

## 6. Rollback

If anything fails: remove the custom domain in Settings → Pages,
delete `public/CNAME`, revert the URL change on `develop` and
sync `main`. DNS records can be left in place or removed at the
registrar. No content or data is lost — the site is fully static.
