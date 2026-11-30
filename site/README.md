# norcalcarbmobile.com — Cloudflare Worker site

Static, no-build copy of the NorCal CARB Mobile site. Plain HTML/CSS. The Worker in
`../worker/index.js` serves `site/` as assets and handles `POST /api/contact`.

```
site/
├── index.html              # Homepage (hash-locked — do not edit without a lock bump)
├── contact.html            # Contact + booking (served at /contact)
├── assets/styles.css       # All styles (navy #012241 · green #4ab94e)
├── _headers                # Cache + security headers
└── assets/img/             # Photos
```

## Contact form (live wiring)

`POST /api/contact` is `worker/contact.js` on the Worker — not a Pages Function and **not Resend**.

1. **Email:** Cloudflare Email Routing + the Worker `send_email` binding (`EMAIL`). Primary inbox is `carb@norcalcarbmobile.com`; fallback is `fsu9913@gmail.com`. From address is `website@norcalcarbmobile.com` (must be on the zone).
2. **Durable backup:** KV binding `LEADS` (`id` `9fc15964a49045859784c84b4ce7b4a9`). Every valid lead is stored with `env.LEADS.put` before the email send. If email fails but KV wrote, the customer still gets success.
3. **Honeypot:** hidden field `name="website"`. The visible company/fleet field is `name="company"` and is a real lead field.

Do not set `RESEND_API_KEY` for this form. Do not `wrangler deploy` from an agent — merge to `main`; Workers Builds deploys.

## Editing content

- Text/pricing/areas: edit the matching HTML under `site/` (not `index.html` unless Bryan approved a lock bump).
- Review count / rating: keep in sync with `../config/reviews.json`.
- Photos: drop files in `assets/img/` and reference them, e.g. `<img src="/assets/img/truck.jpg">`.
- Phone lock: `(916) 890-4427` only.

## Notes

- Tap-to-call and mailto work with no backend. Form delivery needs the Email Routing destination + `EMAIL` binding.
- KV `LEADS` is the backup if send_email throws.
- `site/.assetsignore` keeps `README.md` from being web-served.
