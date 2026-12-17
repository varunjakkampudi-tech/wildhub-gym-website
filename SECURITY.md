# Security Policy

This is a static website with no backend, no accounts, no stored user data,
no cookies and no trackers. The enquiry form only composes a WhatsApp link
on the visitor's device.

## Hardening in place

- Content-Security-Policy meta: `default-src 'self'` with narrow allowances
  for Google Fonts, Pexels images and the Google Maps embed; no inline
  scripts/styles, so no `unsafe-inline`.
- All external links use `rel="noopener noreferrer"`.
- No secrets in the repository; CI uses least-privilege permissions
  (`contents: read`, Pages deploy scoped to `pages: write` + `id-token: write`).
- Dependabot watches npm and GitHub Actions dependencies.

## Reporting

Found a security issue (e.g. a way to inject content or misdirect the
WhatsApp number)? Please open a private report via GitHub Security Advisories
on this repository, or contact the maintainer directly. Do not open a public
issue for exploitable problems. We aim to acknowledge within 7 days.
