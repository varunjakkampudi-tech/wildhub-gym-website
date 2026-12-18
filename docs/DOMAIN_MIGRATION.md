# Domain migration plan — wildhubgym.in

Prepared and ready to execute **after client approval**
([CLIENT_SIGNOFF.md](CLIENT_SIGNOFF.md)). Nothing here is
purchased or changed until then. The site stays live on
https://varunjakkampudi-tech.github.io/wildhub-gym-website/
throughout; there is no downtime window.

## 1. Purchase (GoDaddy, after approval)

1. Register **wildhubgym.in** in the client's name/details so
   ownership and renewal stay with the client. First year as
   agreed; **client renews from year 2** — set a renewal reminder
   30 days before expiry and confirm auto-renew choice with the
   client.
2. Decline add-ons (hosting, email, privacy upsells beyond the
   included WHOIS privacy) unless the client asks.
3. Enable registrar lock and two-factor authentication on the
   account.

## 2. DNS records (GitHub Pages)

In GoDaddy DNS for `wildhubgym.in`, remove parking records, then:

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
documentation at execution time before saving. TTL: 3600 (lower
to 600 during the change window if a quick rollback might be
needed).

## 3. Repository changes (develop → main)

1. Add `public/CNAME` containing exactly one line:
   `wildhubgym.in`
2. Update every absolute URL from the github.io address to
   `https://wildhubgym.in/`: canonical link, Open Graph/Twitter
   URLs and image, JSON-LD `url`, `public/sitemap.xml`,
   `public/robots.txt` sitemap line, manifest `start_url`/scope
   if absolute, README live link, docs links.
3. Keep the Google verification file
   (`public/google2ac5b2cae5fd9afd.html`) deployed — it must stay
   reachable; do not rename or reformat it.
4. Run the full gate (`npm run check`, visual, a11y, e2e) on
   `develop`, then sync to `main` (production/deploy only) and
   confirm all four workflows green.

## 4. GitHub Pages settings

1. Repo → Settings → Pages → Custom domain: `wildhubgym.in`,
   Save. Wait for the DNS check to pass (minutes to a few hours).
2. When the certificate is issued, enable **Enforce HTTPS**.
3. Confirm `https://www.wildhubgym.in` redirects to
   `https://wildhubgym.in` and the old github.io URL redirects
   to the custom domain (GitHub does this automatically once the
   custom domain is set).

## 5. Search and sharing updates

1. Google Search Console: add a **Domain property** for
   `wildhubgym.in` (DNS TXT verification at GoDaddy), submit
   `https://wildhubgym.in/sitemap.xml`, and use Change of
   Address from the old URL-prefix property if offered. Keep the
   old property; do not delete it.
2. Update the website link on the Google Maps / Business Profile
   listing, WhatsApp business profile, and any social profiles
   the client supplies.
3. Test the WhatsApp share preview with the new URL (title,
   description, 1200×630 image) on a real phone.

## 6. Verification checklist

- [ ] `https://wildhubgym.in` loads with valid HTTPS, no warning
- [ ] `www` and old github.io URL redirect to the domain
- [ ] Canonical, sitemap, robots and OG URLs all use the domain
- [ ] Search Console domain property verified, sitemap read OK
- [ ] PageSpeed re-run on the domain (target 100s, CLS 0)
- [ ] Call / WhatsApp / Directions still work from the live page

## 7. Rollback

If anything fails: remove the custom domain in Settings → Pages,
delete `public/CNAME`, revert the URL commit on `develop` and
sync `main`. The github.io address serves the site again
immediately; DNS records can be left in place or removed at
GoDaddy. No content or data is lost — the site is fully static.
