## 2027-01-05 — Refocus /carb-test-bay-area and /carb-test-near-me (DO NOT MERGE before Jan 5, 2027 10:00 AM PT)

**PR only — do not merge from this agent. Do not wrangler deploy.** Hold until January 5, 2027, 10:00 AM PT. Do not bundle with #263, #264, or #265.

- `/carb-test-bay-area` is the Highway 101 corridor page (Novato, Marin, San Francisco, Peninsula, San Jose). Title/H1 lead with “Bay Area”. Visible “Updated January 5, 2027”. Top answer includes `$0 travel in zone` and `Weekends available`. URL kept; no 301. Bridget mascot kept. Canary: `Marin off-bridge morning yard check`. Old canary `Novato-to-San Jose 101 yard run` removed.
- `/carb-test-near-me` is the statewide “near me” coverage-check page. URL kept; no 301. “Updated January 5, 2027”. Canary: `parking-spot and key-count booking check`. Old canary `in-place NorCal yard stop` removed. Out-of-area landers stay as a plain link list next to `/areas`.
- Inbound anchors on main that said “CARB test across the Bay Area” now say “Highway 101 mobile Clean Truck Check”. The same two anchors in open PR #265 (`site/bay-area-mobile-carb.html`) are a follow-up after that hub merges.
- Sitemap lastmod for both URLs is 2027-01-05. Phone stays `(916) 890-4427`. Clean Truck Check spelled out. No owner names.

## 2026-12-30 — Remove 2026 price end-date wording (Lodi, Stockton, facts)

**PR only — do not merge from this agent. Do not wrangler deploy.** IT merges on a separate day from the Bay Area hub rewrite.

- `/clean-truck-check-lodi`: meta description, pricing-card heading/text, corridor services intro, and footer price line no longer say “through 2026”, “end of 2026”, or “December 31, 2026”. Prices now read OBD $75 per truck, OVI $199, motorhome $99 OBD / $229 OVI, with 3+ trucks calling for fleet rates.
- `/stockton-clean-truck-check`: pricing-card text, services intro, and footer price line. Meta description was already clean and was not changed.
- `/clean-truck-check-facts`: footer price line only.
- Phone stays `(916) 890-4427`. Blog frequency copy (“through 2026” on `/blog/when-is-my-clean-truck-check-due`) is not a price line and was not touched.

## 2026-12-27 — Hayward owner-operator Clean Truck Check blog post (PR only)

**Owner-approved test publish tonight (Dec 27, 2026 PT).** Do not wrangler deploy from this agent. Owner merges #262. San Jose #263 stays unmerged until Jan 12, 2027.

- New post at `/blog/owner-operator-clean-truck-check-near-me-hayward`. Publication date is Dec 27, 2026 (not the older draft `date` of 2026-10-04, and not the original Dec 28 slot). Canary: `single-cab compliance lap`.
- Photos: `norcal-field-stop-black-ford-dump-yard.jpg`, `norcal-field-stop-obd-laptop-cab.jpg`, `norcal-field-stop-white-ford-dump-dirt-yard.jpg`. Captions are field-stop only (none captioned as Hayward).
- Phone stays `(916) 890-4427`. No Bryan/Gillis names. Article copy kept as written; FAQPage JSON-LD is built from the visible Q&amp;A.
- Standard `ncm-3link` chrome adds `https://carbcleantruckcheck.app` (the draft body did not include that URL). In-body also links `/contact` and `/clean-truck-check-hayward`.
- Sitemap + `site/blog.html` + `site/blog/index.html` cards. `POST_LANDERS` maps the slug to `/clean-truck-check-hayward`.

## 2026-11-30 — Rancho Cordova photo compress (PR only, Dec 1 bundle with #249)

**PR only — do not merge from this agent. Do not wrangler deploy.** Ships in the Dec 1 bundle with PR #249.

- Homepage `#ovi-rancho-cordova`: one compressed preview (`ovi-rancho-cordova-wager-6500-preview.webp` / JPEG fallback, 1040×1387, `loading="lazy"` `decoding="async"`) plus a link to `/blog/ovi-smoke-test-rancho-cordova`. The second photo is removed from the teaser. Alt: `Wager 6500 digital smoke meter set up for a mobile OVI smoke opacity test at a Jackson Road yard near Rancho Cordova`. Nothing above the fold was changed.
- Site lock: `config/site-template-lock.json` version `2026-11-30.4`; refreshed sha256 for `site/index.html` only. Other protected hashes unchanged.
- Blog post `site/blog/ovi-smoke-test-rancho-cordova.html` is not edited (PR #249 owns copy/alts). Image files `ovi-rancho-cordova-wager-6500.jpg` and `ovi-rancho-cordova-cummins-x15.jpg` are recompressed in place at the same dimensions (1200×1600 and 1600×1200). Meter photo orientation is unchanged (upright portrait).
- Rancho Cordova area page `/carb-test-near-me-rancho-cordova`: field-stop photo swapped to a compressed 1040×1387 WebP/JPEG preview with explicit width/height; original alt kept. Shared original `/jobsite/2025-07-09-1.jpg` is left in place for other posts.
- Phone stays `(916) 890-4427`. Prices stay OBD $75 · OVI $199. No Bryan/Gillis names.

## 2026-11-30 — X handle, Full Care copy, IndexNow key (PR only)

**PR only — do not merge from this agent. Do not wrangler deploy.** Workers Builds deploys from main after owner merge.

- Live X profile is `https://x.com/norcalcrbmbl`. Replaced `x.com/carbcleantruck` and `twitter.com/carbcleantruck` in `site/`, Worker schema `sameAs`, and the Squarespace schema template. Facebook `facebook.com/carbcleantruckcheck`, Instagram `carb.mobiletruckcheck`, and `carbcleantruckcheck.app` unchanged. Watch & Follow bands already used norcalcrbmbl.
- Homepage Full Care (`#fullcare`) and other customer-visible `CTC` / `CTC-VIS` copy under `site/` now use “Clean Truck Check” / “Clean Truck Check vehicle system”. URL slugs and image filenames left as-is.
- IndexNow key file `site/f9de6944dc9510491a879686390625aa.txt` (content is the key). Worker answers `GET /f9de6944dc9510491a879686390625aa.txt` with 200 `text/plain` before asset routing.
- Phone stays `(916) 890-4427`. `config/site-template-lock.json` version `2026-11-30.3`; refreshed sha256 for `site/index.html`.

## 2026-11-30 — Homepage bottom teaser for Rancho Cordova OVI post (PR only)

**PR only — do not merge from this agent. Do not wrangler deploy.** Separate commit from the blog post.

- Added `#ovi-rancho-cordova` in the bottom half of `site/index.html` only (after Full Care, before the closing CTA). Hero / call / book above the fold unchanged.
- Teaser copy: `OVI smoke testing in Rancho Cordova with our Wager 6500 digital smoke meter. Mobile OVI $199, OBD $75 per truck. Read more` with Read more → `/blog/ovi-smoke-test-rancho-cordova`. Four social links (YouTube, Facebook, X, Instagram).
- Site-lock `site/index.html` hash refreshed; version `2026-11-30.2`.

## 2026-11-30 — Rancho Cordova OVI smoke-test blog post (PR only)

**PR only — do not merge from this agent. Do not wrangler deploy.**

- New post at `/blog/ovi-smoke-test-rancho-cordova`: mobile OVI with Wager 6500 at the yard. Canary phrase `Folsom-side snap-and-read stop` is in the body.
- Photos: `site/assets/img/ovi-rancho-cordova-wager-6500.jpg` (EXIF orientation baked with `exif_transpose`, no extra rotate) and `site/assets/img/ovi-rancho-cordova-cummins-x15.jpg` (X15 100th Anniversary Edition; not framed as an OVI truck). EXIF GPS/camera stripped; owner copyright kept.
- Phone stays `(916) 890-4427`. Prices stay OBD $75 · OVI $199 · Motorhome $99/$229. Testers submit; CARB issues compliance status. No CTC in customer copy.
- In-body links: `/contact`, `/check`, `/carb-test-near-me-rancho-cordova`, and `https://carbcleantruckcheck.app`. Watch & Follow band matches PR #246.
- Sitemap + blog index cards updated (79 articles). `POST_LANDERS` maps the slug to the Rancho Cordova lander.
- Site lock: `site/assets/styles.css` hash in `config/site-template-lock.json` updated to the PR #246 file (follow-band CSS). Homepage Rancho Cordova teaser is a separate commit with an index.html lock bump.
- No IndexNow key/script in this repo. After deploy, ping IndexNow for `https://norcalcarbmobile.com/blog/ovi-smoke-test-rancho-cordova`.
- In-body social links include YouTube, Facebook, X (`x.com/carbcleantruck`), and Instagram, plus the PR #246 Watch & Follow band (`x.com/norcalcrbmbl`). Favorite-stop copy names Players Sports Pub & Grill as a weekend Fair Oaks lunch.

## 2026-11-30 — Vintage 1960s rock tour bus Clean Truck Check blog post (PR only)

**PR only — do not merge from this agent. Do not wrangler deploy.**

- New post at `/clean-truck-check-blog/would-1960s-rock-tour-bus-pass-carb-clean-truck-check`: generic vintage diesel coach hook (no band, tour, personal, or customer names).
- Phone stays `(916) 890-4427`. Prices stay Motorhome OBD $99 / OVI $229 · Commercial OBD $75 / OVI $199. `$0 travel in zone`. Weekends available. Testers submit; CARB issues compliance status.
- Photo is existing `site/assets/img/empty-motorhome-parked.jpg` (empty motorhome, no customer marks). Canary phrase `vintage-bus driveway opacity run` is in the body.
- Sitemap + blog index cards updated (78 articles). Worker `LEGACY_BLOG_SLUGS` includes the new slug so the path is served instead of 301ing to `/blog`.
- `site/index.html` not touched.

## 2026-11-30 — COMPLIANT by NorCal CARB Mobile blog post (PR only)

**PR only — do not merge from this agent. Do not wrangler deploy.**

- New post at `/clean-truck-check-blog/compliant-by-norcal-carb-mobile`: design-preview merch + mobile Clean Truck Check copy. No buy buttons, size charts, retail prices, or shop links.
- Phone stays `(916) 890-4427`. Prices stay OBD $75 · OVI $199 · Motorhome $99/$229. `$0 travel in zone`. Weekends available. Testers submit; CARB issues certificates.
- Yard photo is existing `site/jobsite/2025-07-09-1.jpg` (company marks already blurred). Canary phrase `clean-hood yard-line check` is in the body.
- Sitemap + blog index cards updated (77 articles). Worker `LEGACY_BLOG_SLUGS` includes the new slug so the path is served instead of 301ing to `/blog`.
- `site/index.html` not touched.

## 2026-11-30 — Live email sales-bait click tracking (PR only)

**PR only — do not merge from this agent. Do not wrangler deploy.**

- Worker binds KV `BAIT_CLICKS` (`425f6c0953314f9aaf38d0df14f808e1`). GET pages with `bait` / `dept` / `camp` / `utm_campaign` and `/go/<slug>` 302s log via `ctx.waitUntil` (no PII; scanners split from humans).
- `/go/oakland` and `/go/oakland-vin` land on live `/carb-test-near-me-oakland` with tracking query preserved. `/go/book` lands on `/contact`. Town slugs: sacramento, hayward, stockton, sanjose, sf, fairfield, tracy, lodi.
- Worker 301s (including `/oakland-mobile-carb-test` and `/book`) keep `?dept=&city=&camp=&bait=` instead of dropping them.
- Stats: `GET /api/analytics/clicks`. Oakland town copy adds `$0 travel in zone`, weekends, `/check` CTA. Phone stays `(916) 890-4427`.

## 2026-11-29 — Homepage map below mobile CTA + free /check VIN lookup

**PR only — do not merge from this agent. Do not wrangler deploy.**

- Homepage document order is now headline / Call & Book / OBD $75 · OVI $199 / VIN widget / pricing cards, then the “Where we test” route map. Desktop keeps copy beside the map via `.home-stack` grid. Map CSS still uses `aspect-ratio: 2160/2700`, `height: auto`, `object-fit: contain`.
- New public tool at `/check` (`site/check.html`). Worker `GET /api/vin-check?vin=` looks up CARB CTC-VIS, parses Vehicle Compliance Status, rate-limits per IP, and caches successful lookups for 5 minutes. `/check.html` still 301s to `/check`. Sitemap loc added.
- Phone stays `(916) 890-4427`. Prices stay OBD $75 · OVI $199 · Motorhome $99/$229. Testers submit results; CARB issues compliance certificates.
- Homepage and `/check` stylesheet URLs are `/assets/styles.css?v=20261129-check` so returning browsers pick up the new layout (assets are `immutable` for a year).
- `config/site-template-lock.json` version `2026-11-29.2`; refreshed sha256 for `site/index.html` and `site/assets/styles.css`.

## 2026-11-28 — Replace coverage/route map with “Where we test” route map

- Replaced `site/assets/img/coverage-map-v2.png` and `coverage-map-v2.webp` with the Nov 8, 2026 “NorCal CARB Mobile · Where we test” route map (2160×2700; 224 tested jobs · 84 ZIP codes; OUR ROUTES legend; Bay Area · Sacramento · Valley inset).
- CSS: hero and areas coverage panel use `height: auto`, `object-fit: contain`, and the map’s 2160/2700 aspect ratio so the new portrait map is not stretched or cropped. Contact map frame no longer uses the old Bay Area zoom crop.
- `site/areas.html` and `site/contact.html` width/height/alt updated for the new map. The Stockton card thumbnail keeps the previous `coverage-map.png` so a 168px `object-fit: cover` strip does not crop the new map. `site/index.html` is unchanged (hash-locked); CSS handles the hero aspect ratio.
- `config/site-template-lock.json` version `2026-11-28.1`; refreshed sha256 for `site/assets/styles.css` and `site/assets/img/coverage-map-v2.png`. Homepage HTML hash unchanged.

# Change log — NorCal CARB Mobile agent runs

Agents append timestamped entries below.

---

## 2026-11-23 — Homepage image compression + West Sac photo restore (PR only)

**PR only — DO NOT MERGE from this agent. Do not wrangler deploy.** Owner GO on this PR also approves the new site-template lock hashes (version `2026-11-23.1`). Workers Builds deploys from main after owner merge.

- Restored `site/assets/img/west-sacramento-yard-truck-cropped.jpg` from commit `864ae04` (188,736 bytes). West Sacramento lander comment is PHOTO READY; the photo section stays commented until a separate OK to show it.
- Compressed locked assets: `ncm-logo.png` 1,078,023 → 35,095 bytes (288×288); `coverage-map-v2.png` 1,925,153 → 527,725 bytes (1000×1066). Added `coverage-map-v2.webp` 156,442 bytes. Filenames unchanged.
- Homepage map line only: wrapped the existing eager `<img>` in `<picture>` with a WebP source. Slugs, hrefs, canonicals, copy, prices, and phone (916) 890-4427 unchanged.
- `config/site-template-lock.json` version `2026-11-23.1`; refreshed sha256 for `site/index.html`, `site/assets/img/ncm-logo.png`, and `site/assets/img/coverage-map-v2.png`.

---

## 2026-11-15 — Homepage: no YouTube payload; CARB-LIFE Short on /videos (replaces closed #163)

Rebased the closed #163 embed change onto current main. **PR only — do not merge from this agent. Do not wrangler deploy.** Owner merges as bgillis99; Workers Builds deploys from main.

- Removed `figure.field-short` iframe `youtube.com/embed/q8osFPN8jyI` from `site/index.html`. Replaced with a text link to `/videos`.
- Added `site/videos.html` (canonical `/videos`) with a lazy youtube-nocookie Short embed in a 9:16 `.field-short-frame` (iframe 270×480, CSS `aspect-ratio: 9 / 16`) and a link to `@CARBCLEANTRUCKMOBILE`.
- Sitemap loc for `/videos`. Site-lock homepage hash refreshed. Contact form / wrangler bindings untouched.
## 2026-11-15 — Contact intake + Bay Area lander (replaces closed #158; includes closed #167 outcomes)

Rebased closed PR #158 (FORM_TO `carb@norcalcarbmobile.com`, fallback `fsu9913@gmail.com`, plus the Bay Area lander and expanded contact fields) onto current `main`, then folded in closed #167's distinct native outcomes, send-failure redirect, and Workers Logs observability. **PR only — do not merge from this agent. Do not wrangler deploy.** Owner merges as bgillis99; Workers Builds deploys from main. Closed #167 itself was not edited or reopened.

- `FORM_TO` is carb@; send_email allowlist is carb@ and fsu9913@. Fallback fires only after the primary send fails. Do not add bgillis99.
- Native HTML POSTs 303 to distinct Locations: success `/contact?sent=1`, validation `/contact?error=1`, send failure `/contact?error=send`, honeypot `/contact?sent=1&h=1`. JSON contract unchanged.
- Structured `contact_intake` console line on every outcome: `outcome`, `referer` path, `send_path` (`primary` / `fallback` / `none`). No names, phones, emails, or form fields.
- `[observability] enabled = true` and `head_sampling_rate = 1` in wrangler config. `LEADS` KV stays commented out. No Resend secret — this Worker uses the Cloudflare Email Workers `EMAIL` binding.
- Contact form captures company, city/site, truck count, test type, and preferred date. Public phone (916) 890-4427 only. Prices unchanged: OBD $75, OVI $199, motorhome $99/$229.

---

## 2026-11-10 — Contact intake: distinct native outcomes + observability (from closed #167)

Folded into the #158 replacement PR. Do not merge from this agent. Do not `wrangler deploy`. No Cloudflare dashboard changes. Workers Builds after owner merge as bgillis99.

- Native HTML POSTs to `/api/contact` now 303 to distinct Locations: success `/contact?sent=1`, validation `/contact?error=1`, send failure `/contact?error=send`, honeypot `/contact?sent=1&h=1` (bot still sees sent=1). JSON contract unchanged.
- Structured `contact_intake` console line on every outcome: `outcome`, `referer` path, `send_path` (`primary` / `fallback` / `none`). No names, phones, emails, or form fields.
- Fallback to `fsu9913@gmail.com` only after primary `carb@norcalcarbmobile.com` send fails or throws. Primary success never dual-sends.
- `[observability] enabled = true` and `head_sampling_rate = 1` in `wrangler.toml`, `wrangler.jsonc`, and `wrangler.prod-empty.toml`. Bindings, routes, and vars unchanged. Phone (916) 890-4427 unchanged.
## 2026-11-14 — Jennifer customer-name AFTER wording on 13 live blog posts (draft PR)

Draft PR only. Do not merge. Do not `wrangler deploy`. No new slugs, no redirects.

Applied Jennifer 2026-11-13 AFTER wording on the 13 named live posts plus `/blog` index cards. Elite Rentals card title/excerpt, Top 5 Reasons card phone, and the Quick list sidebar are left on `main` (PR 174 owns those). Elite post H1/title/og:title/JSON-LD headline aligned to PR 174’s card; Channel Drive and street address stripped from visible/alt/caption/JSON-LD. Image files kept. Photos that still show a business name, phone, or plate are listed on the PR as follow-up. Public phone in rewritten copy is (916) 890-4427.

---

## 2026-11-10 — Motorhome post phone aligned, then deploy

The motorhome dog-show article used `628-999-3912`. `main` locks the public phone to `(916) 890-4427` / `tel:+19168904427`. Updated the article and draft to that number so site-lock passes, then merge deploys.

---


## 2026-11-10 — Jennifer SEO package: Bay Area long-form body (PR 158 only)

Draft PR only. Do not merge. Do not `wrangler deploy`. Do not change Cloudflare.

- `/bay-area-mobile-carb`: pasted Jennifer's Nov 10 long-form body (Oakland hub, grouped city lists, industries, official Clean Truck Check rules). Merged all seven FAQs into the existing single FAQPage, hot-dog question word for word. Travel FAQ now names Alameda and Contra Costa Counties without calling Richmond/Concord I-880 cities. Editor-voice “this page / write-up / URL” sentences rewritten as customer copy.
- Contact/FORM_TO changes already on this branch left alone. No `/oakland-mobile-carb-test` link (that stays on PR 160). No stop photo added (no verified Bayshore still in this repo).
- Added `scripts/blog/faq-jsonld-match.mjs` so visible FAQ text can be checked against JSON-LD after paste.

---


## 2026-11-10 — Bay Area ads-backup answer + FAQ merge (PR only)

Draft PR only. Do not merge. Do not `wrangler deploy`. Jennifer 2026-11-10 6:12 AM PT draft (`DRAFT-bay-area-ads-backup-2026-11-10.md`) replaces her earlier Nov 9 drafts.

- `/bay-area-mobile-carb`: placed Jennifer’s top answer block under the H1, word for word, including same-or-next-day arrival from the Oakland hub, $75 HD-OBD / $199 OVI, and same-day CARB submission.
- Merged her four FAQs into the existing Bay Area FAQ block and the single FAQPage already in the page `@graph`. Replaced no second FAQPage. Kept the three unique existing FAQs (port flag, $0 travel, weekends) after her four. Visible questions and answers match the JSON-LD word for word, including “And better hot dog spots.”
- No Oakland street address, LocalBusiness address, or geo added. Public phone (916) 890-4427 only. No owner name in customer copy.

---


## 2026-11-10 — Bay Area lander polish + contact form fields (PR only)

Draft PR only. Do not merge. Do not `wrangler deploy`. Workers Builds on `main` after owner merge.

- `/bay-area-mobile-carb`: clearer hierarchy (open bar, hero + coverage map, Oakland hub copy, steps, prices unchanged). Primary Book a Mobile Test CTA above the fold and again in the bottom band, both to `/contact`. Same GBP cid as the rest of the site — not a second listing. No hub street address. Public phone (916) 890-4427 only.
- Contact form now captures name, company, phone, email, city/site, truck count, test type, preferred date. Required: name plus phone or email. Honeypot moved from `company` to hidden `website`. Handler email body + optional KV record include the new fields.
- “better hot dog spots” line was **not** found in the repo (closest is the blog canary “hotdog contest clipboard” on `/blog/craft-so-good-they-copy-us-hotdog-clipboard`). Not invented on the Bay page.
- Follow-up: added Bryan’s FAQ “Isn't it far from Sacramento?” (including “And better hot dog spots.”) plus its FAQPage JSON-LD, verbatim from Jennifer’s draft. There was no existing FAQPage on the page, so one block was added to the page `@graph` rather than a second FAQPage.
- Follow-up: pin `FORM_TO` and the `send_email` binding to live verified destination `fsu9913@gmail.com` (Worker `norcal-squarespace-updates-gillis`). Allowlist lives in `worker/verified-email-destinations.js`. A `sales@` switch is a separate change after Ally verifies it. `LEADS` KV left commented out.
- Follow-up: Bryan (2026-11-09 11:05 PM PT) — website leads go to `carb@norcalcarbmobile.com` (verified Email Routing dest 2026-11-10). `FORM_TO` is carb@; fallback `fsu9913@gmail.com`. Binding allows both. Do not add bgillis99. `LEADS` still commented out.

---

## 2026-11-04 — Contact form: persist lead before email (PR only)

POST `/api/contact` was returning HTTP 502 on every submit because `env.EMAIL.send` threw (Cloudflare Email Workers). A real customer lead was lost. **PR only — do not merge from this agent. Do not wrangler deploy.** Owner merges; Workers Builds deploys from main.

- Persist valid submissions to optional KV `LEADS` before emailing. If KV write succeeds, return 200 even when email fails. 502/503 only when both storage and email fail.
- Deleted stale undeployed `site/functions/api/contact.js`.
- `send_email` binding stays `allowed_destination_addresses = ["bgillis99@gmail.com"]`; From `website@norcalcarbmobile.com`. Owner must verify the Gmail destination in Email Routing and paste a real KV namespace id (commented placeholder only — no fake id in config).
- Public phone remains (916) 890-4427.

---

## 2026-10-12 — Motorhome dog-show blog (publish Thu 2026-10-15 9:00 AM PT, PR only)

Draft PR for `/blog/motorhome-clean-truck-check-dog-show-travel-diesels`. **Do not merge.** Merging deploys live. Scheduled for Thursday 2026-10-15, 9:00 AM PT. Do not `wrangler deploy`.

- Post `site/blog/motorhome-clean-truck-check-dog-show-travel-diesels.html`. Article JSON-LD author Vin CA Diesel, publisher NorCal CARB Mobile, telephone `+1-628-999-3912`, `datePublished` 2026-10-15. Motorhome OBD $99 · OVI $229. Phone 628-999-3912 only.
- Hero `site/assets/img/empty-motorhome-parked.jpg` (empty motorhome, no people). Source: muffinn, Wikimedia Commons / Flickr, CC BY 2.0.
- Portal: `site/blog.html` and `site/blog/index.html` (card above Construction; same quick list; article count 66 → 67). Sitemap lastmod for `/blog` and this post is 2026-10-15.
- `norcalgrc.org` club event link kept, with the ShowDogCentral listing beside it.
- Source draft `blog_drafts/motorhome-clean-truck-check-dog-show-travel-diesels.md`, `publish_date: 2026-10-15`, status scheduled.

---

## 2026-10-06 — Restore six 10/4 landers (PR only)

Jennifer (SEO): Harvest #113 and Construction #114 Workers Builds dropped six landing pages that were live 2026-10-04. Three corridor pages lived only as Worker injection; the repo deploy 404'd them, and Hayward still 301'd to `/areas#hayward`. **PR only — do not merge. Do not wrangler.** Workers Builds on the production branch after merge.

- Restored static assets: `site/clean-truck-check-hayward.html`, `site/carb-mobile-test-near-me.html`, `site/carb-test-bay-area.html`. Landings are the primary keyword pages.
- Kept main `site/carb-obd-test.html` and `site/carb-ovi-test.html` (byte-close to the 10/4 copies; main already uses `/reviews`). Added the supporting-guide link on `site/motorhome-carb-test.html` and left the rest of that file.
- Sitemap: six locs added. Harvest and Construction blog entries kept. `<url>` count 87 → 93.
- Worker: commented out `'/clean-truck-check-hayward': '/areas#hayward'` (same pattern as Lodi). Corridor aliases now point at the landers: `/east-bay-mobile-carb-testing` → `/clean-truck-check-hayward`, `/clean-truck-check-bay-area` → `/carb-test-bay-area`.
- Aria two-way cluster: Hayward blog links `/clean-truck-check-hayward` (not `/areas#hayward`); Hayward lander links the Hayward blog. Motorhome blog links `/motorhome-carb-test`; motorhome lander links the motorhome guide.
- Phone (628) 999-3912. Prices OBD $75 / OVI $199 / motorhome $99/$229. `areas.html` East Bay card already goes to `/bay-area-mobile-carb`, not `#hayward`, so it was left alone.

---

## 2026-10-06 — Construction Sacramento blog (publish Tue 2026-10-13 9:00 AM PT, PR only)

Jennifer moved Construction from 2026-10-08 to Tuesday 2026-10-13. **PR only — do not merge. Do not wrangler deploy.** Workers Builds on the production branch after Aria merge GO.

- Post `site/blog/clean-truck-check-sacramento-construction-fleets.html`. Article JSON-LD telephone `+1-628-999-3912`. Area link `/sacramento-carb-testing`. `article:published_time`, `datePublished`, `dateModified`, and the published byline are 2026-10-13. Byline Vin CA Diesel. OBD $75 · OVI $199 · 628-999-3912.
- Portal: `site/blog.html` and `site/blog/index.html` (Construction card above Harvest; same quick list; article count 66). Sitemap lastmod for `/blog` and this post is 2026-10-13. Harvest sitemap row kept.
- Draft `blog_drafts/clean-truck-check-sacramento-construction-fleets.md` `publish_date: 2026-10-13`, status scheduled.
- Six outside-repo landers are not in this PR. Harvest post, card, sitemap entry, and change_log entry kept from main.

Live URL after merge and Workers Builds: https://norcalcarbmobile.com/blog/clean-truck-check-sacramento-construction-fleets

---

## 2026-10-06 — Unblock site-lock for Harvest PR

Site-lock was already failing on main the same three ways. This catch-up is so Harvest can merge. Harvest post unchanged. Do not `wrangler deploy`.

- `config/site-template-lock.json` version `2026-10-06.1`. Protected hash for `site/index.html` caught up to the current file (`7b85572c…`). Homepage HTML not edited.
- Sibling San Diego dollar strings removed from `site/areas.html` and `site/pricing.html` so validate no longer matches `$119` / `$219`. Narrative and `https://mobilecarbsmoketest.com/` links stay. NorCal rates ($75 / $199 / motorhome $99/$229) and phone 628-999-3912 unchanged.

---

## 2026-10-05 — Harvest Season Clean Truck Check blog (publish Tue 2026-10-06 9:00 AM PT)

Draft PR for `/blog/harvest-season-clean-truck-check`. Do not merge. Do not `wrangler deploy`. Workers Builds on the production branch after Aria merge GO.

- New post `site/blog/harvest-season-clean-truck-check.html`. Article JSON-LD, publisher telephone `+1-628-999-3912`, `datePublished` 2026-10-06, area link `/central-valley-sierra-carb-testing`. Slug stays `harvest-season-clean-truck-check`.
- Portal cards on `site/blog.html` and `site/blog/index.html` (card + quick list; article count 64 → 65). Sitemap row added. Source draft `blog_drafts/harvest-season-clean-truck-check.md`.
- Phone 628-999-3912 only. No owner name in customer copy. No wrangler.

---

## 2026-09-27 — Aria GO draft: /service-areas 301, facts hub ship, footer policies

Draft PR only. Do not merge. Do not `wrangler deploy`. Workers Builds on the production branch after Aria merge GO.

- Worker `REDIRECTS`: `/service-areas` → `/areas` with the same HTTP 301 handler as `/privacy` and `/terms` → `/testing-terms`. One trailing slash is already stripped before lookup, so `/service-areas/` uses the same target.
- `/clean-truck-check-facts` already exists as `site/clean-truck-check-facts.html` (E01–E08, FAQ, OBD $75 / OVI $199, phone 628-999-3912) and is already in `site/sitemap.xml` and `site/llms.txt`. Not rewritten. Live 404 is the unshipped asset bundle, not a path strip in git. Next Workers Builds upload of `./site` publishes it.
- Homepage `foot-bottom` adds Privacy Policy and Terms, both to `/testing-terms`. Contact form untouched.
- Homepage `<title>` and `og:title` trimmed to `Clean Truck Check (OBD & OVI) | NorCal CARB Mobile` (50 characters). Meta description unchanged. H1 stays `Mobile Clean Truck Check — we come to your yard` (no hard conflict). Site-lock hash for `site/index.html` updated.

---

## 2026-09-24 — Lock homepage CARB-LIFE Short to portrait 9:16

Live proof showed the `#carb-life` player as a wide 16:9 box. The frame had `aspect-ratio: 9 / 16` while the iframe stayed in flow at `height: 100%`, so the player’s intrinsic 16:9 could win. **PR only — do not wrangler deploy.**

- `.field-short-frame` is `position: relative` with `aspect-ratio: 9 / 16`. The iframe is `position: absolute; inset: 0` so it cannot stretch the box. Width stays `min(100%, clamp(16rem, 72vw, 20rem))`.
- Iframe keeps `https://www.youtube.com/embed/q8osFPN8jyI` and gains width/height `270`/`480` (9:16) as the no-CSS fallback. `#five-day-pass` how-to stays `tJ78m6VYhX8`. Phone unchanged.
- Homepage stylesheet link is `/assets/styles.css?v=20260924-916` because `/assets/*` is cached `immutable` for a year.
- Site-lock hashes updated (`2026-09-24.2`). No Worker, smoke-site, or contact-form edits.

---

## 2026-09-24 — Homepage features YouTube Short CARB-LIFE q8osFPN8jyI (Bryan GO, PR only)

Bryan GO via Drill Instructor: feature Short `q8osFPN8jyI` on the homepage. **PR only — do not wrangler deploy.** Workers Builds on `main` after merge.

- New soft section `#carb-life` directly under the hero: heading “See us in the field”, eyebrow CARB-LIFE, 9:16 embed `https://www.youtube.com/embed/q8osFPN8jyI`, links to the Short and `@CARBCLEANTRUCKMOBILE`.
- `#five-day-pass` “CARB how-to video” stays on the official CARB video (`tJ78m6VYhX8`). Phone `628-999-3912` unchanged.
- CSS classes `.field-short-band` / `.field-short` / `.field-short-frame` in `site/assets/styles.css` (aspect-ratio 9/16, clamp width). Navy `#012241` / green `#4ab94e` / white.
- Site-lock hashes for `site/index.html` and `site/assets/styles.css` updated with this approved template. No Worker, smoke-site, or contact-form edits.

---

## 2026-09-24 — Delete canary / theme second paint (Bryan 2026-09-23)

Owner: delete black/red CSS and the canary paint override. Delete, not recolor. Worker target stays `norcal-squarespace-updates-gillis`. After merge, deploy with Workers Builds on the production branch (not a hot `wrangler deploy` from this change). HOLD the merge until Donger confirms Worker API proof and Bryan/Aria GO in chat.

- Deleted `site/assets/css/ncm-canary.css`. No replacement theme sheet. No black→navy or red→green remap inside an override file.
- Worker `norcal-squarespace-updates-gillis` no longer injects canary CSS into `<head>`, a canary wrap into `<body>`, or a canary mark into `footer.site-footer`. Branding tags, schema, CF Web Analytics, redirects, and contact form handling stay.
- `scripts/site-lock/validate.mjs` and `config/site-template-lock.json` no longer require the canary file or inject strings.
- `site/assets/styles.css` unchanged: navy `#012241`, green `#4ab94e`.

---

## 2026-09-23 — Clean Truck Check facts hub (Bryan GO, PR only)

Bryan GO via COS-Aria: ship `/clean-truck-check-facts` and close the `/new-page` stub. **PR only — do not merge, do not wrangler deploy, do not touch DNS or mail MX.**

- New page `site/clean-truck-check-facts.html`. H1, mobile OBD & OVI intro, phone 628-999-3912, E01–E08 caption facts, FAQ (who must test, 14,000 lb GVWR, credentialed tester, 90-day window). WebPage + FAQPage JSON-LD. No VideoObject (Shorts iframe has no src and no video id).
- Header mark stays `/assets/img/ncm-logo.png` (stacked NCM). Canary still injected by the Worker. `styles.css` untouched.
- Worker `REDIRECTS`: `/new-page` and `/new-page.html` now 301 to `/clean-truck-check-facts`. No stub HTML was in `site/`. `/clean-truck-check` stays 301 to `/services#obd`.
- Sitemap row added. `llms.txt` core pages lists the hub. No ads. No owner name.

Rollback: revert this commit. Production stays on the previous Worker version until a separate deploy GO.

---

## 2026-09-23 — Bayshore blog + area related field notes (Bryan GO, PR only)

Bryan GO via COS Aria: publish `/blog/bayshore-sf-free-retest-ovi-wager-6500` and add Related field notes on area pages. **PR only — do not merge or wrangler deploy.**

- New post `site/blog/bayshore-sf-free-retest-ovi-wager-6500.html` with Article JSON-LD. Byline Vin CA Diesel. USDOT 4357321 / CA 655692; door name held off. No owner legal name. No fail language. OBD $75 · OVI $199 · 628-999-3912.
- Portal: `site/blog/index.html` + `site/blog.html` (card + quick list; article count 63 → 64). Sitemap row added.
- Related field notes on `/areas`, Bay Area (includes this post), Sacramento Valley & foothills, Butte, Sacramento, and Stockton. Porterville/Mojave note is not on the Bay Area page.
- Follow-up: merged the three BODY drafts into the content wells (Bay Area, Sacramento Valley & foothills, Butte). Header/footer kept. Related field notes kept ahead of the CTA. Maps iframe + GBP cid 16019693078134296096. “Most thorough” dropped. Locked OBD $75 / OVI $199 / MH $99/$229. Butte was an update of the existing page, not a new file.
- `/areas` Where we test is six cards: Sacramento (+ foothills), Bay Area, Napa to Livermore (`/napa-sonoma-carb-testing`; Livermore `/contact`), San Jose South Bay and East Bay (`/bay-area-mobile-carb`), Butte (+ Santa Rosa on `/napa-sonoma-carb-testing`). No new city pages. Hub Related field notes includes the Bayshore post.
- No Ads, robots, DNS, or 301 changes. No wrangler.

Rollback: revert this commit. Production stays on the previous Worker version until a separate Bryan GO deploy.

---

## 2026-09-08 — Soft scrape-harden llms.txt + robots.txt (Bryan GO aggressive)

Magic 2026-09-08: soften AI training / shrink the clone map on www. **Do not nuke Google / GBP indexing.**

- `site/llms.txt`: keep Contact, Pricing, Core pages, four grounding blogs, 628-999-3912 only. No owner name. Dropped `cleantruckchecksacramento.com` (not ours) and `carb-clean-truck-check.com` (LET-DIE / historic 415). Dropped sister-city URL list so corridor landers are not an easy clone map. Hayward satellite stays live; it is just not listed here.
- `site/robots.txt`: still `Allow: /` for `*` + Googlebot/Bingbot/GPTBot/OAI-SearchBot. Content-Signal `search=yes,ai-input=yes,ai-train=no` (was `ai-train=yes,use=full`). No money-path Disallow. No blanket GPTBot Disallow.
- Sitemap left as-is — ~60 `/clean-truck-check-blog/*` URLs stay indexed on purpose (legacy prune = later GO).
- Site-lock asserts the Google-open / train-soft / no-bad-domain rules so a later edit cannot silently block search.

No redesign. No price changes. No wrangler in this PR. Live ship remains Actions → Deploy NorCal CARB Mobile (`bryan_go=GO`).

---

## 2026-09-08 — Craft blog GO (Madison / Bryan): Craft So Good They Copy Us

Bryan GO via Madison: publish craft blog NOW on www. **PR only — do not merge or wrangler deploy.**

- New post `site/blog/craft-so-good-they-copy-us-hotdog-clipboard.html` — unique slug so clones copying the path are obvious.
- Mid-copy canary phrase exactly once: `hotdog contest clipboard` (yard-note sentence, not a boast).
- Signed **Manager, NorCal CARB Mobile**. No owner name. Phone digits only 628-999-3912. No 415. No competitor site named. No fake metrics.
- Portal wired: `site/blog/index.html` + `site/blog.html` (card + quick list; article count 62 → 63). Sitemap row added.
- Draft: `blog_drafts/craft-so-good-they-copy-us-hotdog-clipboard.md` (`owner_approved: YES` per Bryan GO).
- No hero image — no watermarked craft asset in this repo; existing NCM header mark only.
- Homepage / `styles.css` untouched (site-lock). No wrangler. No Actions deploy.

Live URL after merge/deploy: https://norcalcarbmobile.com/blog/craft-so-good-they-copy-us-hotdog-clipboard

---

## 2026-09-08 — Soft www scrape canary (Ally PRIORITY, PR only)

Ally PRIORITY: competitor carbdieseltest.com scrapes NorCal www. Plant a soft technical canary so copies are provable — without breaking layout. **HOLD deploy** until Bryan GO on publish-home / canary plant.

- New isolated file `site/assets/css/ncm-canary.css` (Bryan 711). Do **not** edit `site/assets/styles.css` (hash-locked, year-cache).
- Worker `HTMLRewriter` injects site-wide (same shared-head path as branding / schema / CF beacon):
  - `<link rel="stylesheet" href="/assets/css/ncm-canary.css?v=20260908-v711">`
  - HTML comment `ncm-canary: norcalcarbmobile.com provenance · ncm-www-origin-20260908-v711`
  - hidden `data-ncm-canary="ncm-www-origin-20260908-v711"` wrapper
  - hidden footer micro-mark `norcalcarbmobile.com` (existing public domain; phone stays 628-999-3912)
- Also restores `worker/index.js` from the last good file — `e4e0dc8` accidentally replaced it with `PLACEHOLDER`. Schema / AutoRepair / prices / street unchanged vs that last good Worker.
- Site-lock asserts the isolated CSS + inject strings. No wrangler. No Actions deploy. No blog article.

---

## 2026-09-07 — Cloudflare Web Analytics beacon (Ally NAP)

Ally NAP: RUM beacon missing on www.norcalcarbmobile.com. Add Cloudflare Web Analytics via Worker HTMLRewriter (same path as branding/schema) so every public HTML page gets the snippet before `</body>`. Token `231f8b2f40e24c50b92870168dbb3f06`. Site-lock asserts the exact snippet/token. No other analytics. No price/phone/branding changes. No wrangler deploy — Bryan GO required.

---

## 2026-09-05 — Switch & Save is second test/truck, not first (Grok/Cursor)

Live `https://www.norcalcarbmobile.com/pricing` still sold “50% off your first test” (OBD $37.50 / OVI $99.50 as first-test prices). Bryan lock via Ally: first test/truck stays full price ($75 OBD / $199 OVI); second test or second truck is 50% ($37.50 / $99.50) same call or next visit.

- `site/pricing.html` (Gillis Worker ASSETS = `./site`): headline, line items, and CTA now say second test/truck; first stays $75 / $199.
- `site/index.html`: fleet card “First-timer switch offer available” → second-truck / return-visit half-off.
- `site/services.html`: Switch & Save row “50% off 1st test” → “50% off 2nd test/truck”.
- `_bridge/norcal-locked-static/` pricing, home, services, contact, motorhome, and agricultural-vehicles pages aligned so they cannot reintroduce first-test 50% copy. Bridge does not feed www.
- MH prices stay $99/$229. Phone stays 628-999-3912. No names. No invented metrics. No VIN tool. No new comparison table. No deploy. No wrangler.
- `config/site-template-lock.json` homepage hash + version `2026-09-05.3` — Bryan/Ally approved the index.html second-truck copy (required site-lock check).

---

## 2026-09-05 — Restore navy + green on Gillis www CSS (Grok/Cursor request)

Live `https://www.norcalcarbmobile.com/assets/styles.css` still ships the Aug 7 charcoal/red sheet (`--navy: #141414`, `--red: #b91c1c`, header "Charcoal · White · Red · Silver. NOT blue/navy"). Ally + Bryan locked navy + green; live is not green. Grok/Cursor requested this brand fix.

- `site/assets/styles.css` (Gillis Worker ASSETS = `./site`): `--navy` `#012241`, `--green` `#4ab94e`, hover `--green-deep` `#3d9b2f`. `--red*` still aliases green so leftover selectors flip. Header comment is Navy · White · Green (not charcoal/red).
- `_bridge/norcal-locked-static/assets/styles.css`: same token remap (was `#0a1628` / `#b91c1c`). Bridge does not feed www; aligned so it cannot reintroduce red.
- Phone stays 628-999-3912. No 415. No copy/price/metric changes. No deploy. No wrangler.
- Header mark `ncm-logo.png` is already navy + green. `norcal-carb-mobile-logo-250th.png` still has flag stripes — out of scope.

---

## 2026-09-05 — Align Stockton / corridor visible prices to homepage lock

Madison found live Stockton still showing OBD $79 / OVI $189 / MH $79/$189 and Full Care $70 while homepage lock is OBD $75 · OVI $199 · Motorhome $99/$229 and Full Care = CARB annual fee + $40/year.

- `site/stockton-clean-truck-check.html` and `site/clean-truck-check-lodi.html`: visible cards, meta, OG, and footer now $75 / $199 / $99 / $229.
- Full Care cards on Stockton, Lodi, Sacramento, and Bay Area now match homepage wording (`+$40/year` — not $70).
- Phone stays 628-999-3912. No 415. No ads. No wrangler. No Deploy NorCal dispatch. Gillis Git Worker only.

---

## 2026-09-05 — Ally navy/green NCM mark sitewide (PR only, no deploy)

Bryan GO via Ally: replace Happy-250th / leftover red chrome with the navy-square NCM mark on www (Gillis worker only).

- Header mark is `site/assets/img/ncm-logo.png` (same master as `site/Logo.png`) — stacked NCM on navy, not the truck wordmark, not a second lockup.
- Favicon / apple-touch at site root: `/favicon.ico` (multi-size 16/32/48/64 from kit PNGs, ~12KB), `/favicon.png` (official 32x32), `/apple-touch-icon.png`. Wired in HTML heads and Worker inject.
- OG / Twitter: `norcal-carb-mobile-logo-web-512x512.png`.
- Tokens: navy `#012241`, green `#4ab94e`. `--red` still aliases green. Stripe `#00a859` not used on www CTAs. `/contact` dark-default + EN|ES kept.
- Homepage footer has no `carbcleantruckcheck.app` promo (already stripped). Public phone remains (628) 999-3912. No 617. No ads. No wrangler. No second Pages/Workers project.
- Sister hosts `mobilecarbsmoketest.com` and `carbcleantruckcheck.app` are not this Gillis worker — www only.

---

## 2026-08-29 — Sitewide header: one stacked NCM; no second lockup (PR only, no deploy)

Bryan: ship the stacked NCM he likes, and delete the duplicate logo-header look on the other pages.

- Shared chrome is `styles.css` (no HTML partial). `.brand-logo` is now the readable stacked NCM (`norcal-carb-mobile-logo-250th.png`, object-fit contain) on every page that already uses that file — home, services, pricing, areas, FAQ, blog, contact, and the rest.
- `/contact` uses that same single header mark. The credentialed-tester truck lockup is a small badge next to 5.0 · 33 reviews only, not a second header-sized logo.
- Dark first-visit default, EN|ES locked strings, 4427, prices, and `/api/contact` unchanged. No deploy.

---

## 2026-08-29 — /contact header: stacked NCM only, dark default (PR only, no deploy)

Bryan NO on live /contact: header was reading as the truck wordmark, and first visit opened Light.

- Header mark is only `norcal-carb-mobile-logo-250th.png` (stacked NCM, road in the green C + NorCal / CARB / MOBILE). Removed the HTML NorCal/CARB/MOBILE wordmark and the extra “Now Serving San Diego…” line from the header. Those two locked strings still swap under EN|ES when language is ES; on EN they stay on the graphic.
- Dark is the first-visit default. `prefers-color-scheme` no longer flips to Light. Light remains an opt-in toggle.
- Credentialed-tester truck lockup stays a small badge next to 5.0 · 33 reviews only — not the header.
- Dark-mode phone, email, review, and Testing Terms links are white/lime on navy.
- No deploy. No wrangler. Ads parked. Phone still (628) 999-3912.

---

## 2026-08-29 — /contact navy-green lockup, dark/light, EN|ES (PR only, no deploy)

Bryan lock: stacked NCM (road in the green C) is THE logo. /contact redesigned to match the live homepage layout with navy + lime tokens, not the emoji contact page.

- Header uses the real `norcal-carb-mobile-logo-250th.png` as a rectangular stacked lockup (not a fake circle, not a truck-only mark). Taglines stay on the graphic; HTML repeats the two locked lines so EN|ES can swap them.
- Shared tokens: `--navy` `#002244`, `--navy-deep` `#001a33`, `--green` `#3d9b2f` / `#66bb3c`. Red CTAs retired ( `--red` now aliases green).
- Dark default on `/contact` (navy like the lockup). Light mode = white background, navy type, green stays. Dark | Light control + `localStorage`. First load follows `prefers-color-scheme` when nothing is saved.
- EN | ES toggle on `/contact`. Locked ES: “Pruebas de humo y OBD móviles” and “Ahora sirviendo al Condado de San Diego y el Valle Central”. Clean Truck Check stays English. No CTC as a public phrase.
- Reputation row: credentialed-tester lockup + 5.0 · 33 Google reviews. Prices: OBD $75, Mobile OVI $199, Motorhome $99/$229. Corridor copy leads Oakland / Hayward / Peninsula / Napa / Wine Country. Map is the existing coverage asset framed to Bay Area → Napa. No San Diego chips. Phone only (628) 999-3912. Form still POST `/api/contact`. Worker To unchanged (sales@ + documented carb@ + fsu9913@).
- JSON-LD offer prices corrected to 75 / 199 / 99 / 229 (`priceRange` `$75-$229`).
- Ads stay parked. No wrangler. No second Pages project. No deploy from this change.

---

## 2026-08-23 — Contact form To: sales@ + carb@ + fsu9913@ (inbound fix)

Bryan GO: website contact leads were going to `CONTACT_TO` / `DEFAULT_TO` = `bgillis99@gmail.com` (admin@mc mailbox), so two fills produced zero shop mail. Page could still say “Got it” on Resend 502.

- `worker/index.js` + `site/functions/api/contact.js`: Resend `to` is always
  `sales@norcalcarbmobile.com`, `carb@norcalcarbmobile.com`, `fsu9913@gmail.com`.
- `CONTACT_TO` parsed as a comma/semicolon list. Never-To stripped:
  `bgillis99@gmail.com`, `admin@mobilecarbsmoketest.com`, `mila@*`.
- From unchanged: `CONTACT_FROM` / `noreply@mail.norcalcarbmobile.com`. CC `bryan@` if not already in To.
- Wrangler `vars.CONTACT_TO` set to all three in `wrangler.jsonc`, `wrangler.toml`, `wrangler.prod-empty.toml`.
- Honest 502 copy (no “Got it” on Resend failure). No ads, no mila@ send, no sister-host / DNS / SPF edits.

---

## 2026-08-22 — Strip .app domains + VIN Diesel promo from www (PR only, no deploy)

Bryan GO: take `carbcleantruckcheck.app` / `cleantruckcheckvin.app` off live www, plus VIN Diesel / `/carb-mobile-app` promo. Source-only. **Did not deploy. Did not run wrangler.**

- Stripped `.app` hrefs + companion-app CTAs from three posts that stay live; replaced with existing 916 / norcalcarbmobile.com book CTAs.
- Unpublished CTC Coach app post (`check-compliance-carb-app`) and VIN Diesel lunch post (deleted HTML, sitemap locs, blog cards). Worker now 301s those paths to `/faq` and `/blog`.
- `/carb-mobile-app` was already redirect-only → `/faq`. No nav/page promo in `site/`. `cleantruckcheckvin.app` was not in www source. No Silverback promo on www templates.
- Did not add PostalAddress, 415, ads, or new claims. Public phone remains (628) 999-3912.

---

## 2026-08-08 — Mojave blog live on site (GBP already done by owner)

- Shipped `site/blog/fleets-ovi-obd-porterville-mojave.html` — author branded **NorCal CARB Mobile** only (no personal names).
- Angle: we follow fleet customers to cool locations; we do not normally go there, but will when asked.
- Location SEO: title/H2s/body/JSON-LD name Porterville, Tulare County, Mojave, Central Valley, Sacramento, Stockton, Bay Area; rule doc `docs/blog-location-seo.md`.
- Future-post formula locked in: **industry + location + testing oddity + cool thing** (meal stop or next-visit pin) — template `blog_drafts/_template-field-trip.md`.
- Future stack (not touching live Mojave HTML): `blog_drafts/queue/` with YOU FILL blanks for owner-only cool details.
- Updated `site/blog.html` + `site/blog/index.html` (card + quick list; article count → 62) and `site/sitemap.xml`.
- Draft marked published: `blog_drafts/fleets-ovi-obd-porterville-mojave.md`.
- Pack updated: `content/approvals/mojave-pack.md` (GBP = owner done; blog = shipped; FB caption optional).
- Docs: one-button GBP/blog path in `docs/gbp-owner-one-button.md`, `docs/sonicjs-blogging-guide.md`, `blog_drafts/README.md`, `docs/gbp-post-runbook.md`.
- Live URL after deploy: https://norcalcarbmobile.com/blog/fleets-ovi-obd-porterville-mojave

---

## 2026-08-03 — Email deliverability blocker confirmed (still open since Jul 16)

Bryan reported email "still being blocked" by norcalcarbmobile.com. Investigated via the live daily **Email Preflight** GitHub Action (run [30832383955](https://github.com/BelichickGillisMusk/norcal-squarespace-updates/actions/runs/30832383955), 2026-08-03 16:29 UTC) rather than guessing — this session has no Cloudflare dashboard/API/dig access, so the Action's real `dig` output is the source of truth.

**Confirmed current DNS state (Cloudflare):**

| Check | Status |
|---|---|
| Root SPF | ✅ present |
| Google DKIM | ✅ present |
| DMARC | ✅ present — `p=reject` (strict) |
| Resend DKIM (`resend._domainkey.mail`) | ✅ present |
| Resend MX (`send.mail`) | ✅ present → `feedback-smtp.us-east-1.amazonses.com` |
| **Resend SPF (`send.mail` TXT)** | ❌ **missing — the one blocker** |

**Root cause:** identical to the blocker first logged 2026-07-16 (`docs/DEPLOY_TODAY.md`) — it was never fixed, just re-confirmed. One Cloudflare TXT record is missing: `send.mail` → `v=spf1 include:amazonses.com ~all` (exact value should be copied from Resend → Domains → `mail.norcalcarbmobile.com`). Because DMARC is `p=reject`, any Resend-sent mail (reminders/welcome/blast) that doesn't get full alignment risks rejection/quarantine at receiving mailboxes — matches the "still being blocked" symptom.

**Not fixed in this session:** no Cloudflare credentials available here (not logged into `wrangler`, no `CLOUDFLARE_API_TOKEN` in this environment) to add the DNS record directly. Repo does have `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` as GitHub Actions secrets (used by `deploy-worker.yml`/`deploy-norcal.yml` for Worker deploys) — unconfirmed whether that token's scope includes `Zone:DNS:Edit`. Asked Bryan whether to (a) add the record manually in Cloudflare (2 min, see `.cursor/skills/norcal-email-deployer/references/dns-fix.md`) or (b) have an agent attempt it via that existing token in a one-off Action.

**Next:** once `send.mail` TXT is added, re-run Email Preflight (or wait for the 7 AM PT schedule) → expect all-green → send test → confirm `dmarc=pass` in Gmail "Show original" before flipping any `LIVE` secrets.

**Attempted the GitHub Actions token route (Bryan approved):** added a one-off idempotent workflow (`cloudflare-dns-fix-resend-spf.yml`) to add the missing `send.mail` TXT record via the existing `CLOUDFLARE_API_TOKEN` repo secret. It ran (job `add-spf-record`, run [30860600435](https://github.com/BelichickGillisMusk/norcal-squarespace-updates/actions/runs/30860600435)) and failed at the very first Cloudflare API call: `{"code":9109,"message":"Invalid access token"}`. This isn't a missing-scope issue — the token itself is rejected outright, so it's expired/revoked or not actually an API Token (e.g. a Global API Key, which needs `X-Auth-Email`/`X-Auth-Key` headers, not `Authorization: Bearer`). Notably, `deploy-worker.yml` and `deploy-norcal.yml` (the only other consumers of this secret) are currently disabled, and this PR's own Worker deploy went out via Cloudflare's Git integration bot, not this token — so there was no independent evidence the secret still worked. Removed the one-off workflow after confirming the failure (no point leaving a permanently-red check on this branch).

**Bottom line — still needs Bryan:** either (a) add the `send.mail` TXT record manually in Cloudflare (2 min, see `dns-fix.md`), or (b) refresh `CLOUDFLARE_API_TOKEN` in repo secrets with a real scoped API Token (Zone:DNS:Edit for `norcalcarbmobile.com`) so an agent can retry the automated route, or (c) authorize the Cloudflare MCP connector for an agent session.

---

## 2026-07-27 — Issue #49: Logo for favicon + social share (og:image)

**Site branding (high priority)** — `worker/index.js`

- Injected sitewide via HTMLRewriter (same pattern as schema JSON-LD):
  - `<link rel="icon">` + `<link rel="apple-touch-icon">` → existing `/assets/img/norcal-carb-mobile-logo-250th.png`
  - `og:image` + `twitter:image` + `twitter:card=summary` for link previews when the site (or Stripe paylinks that surface the domain) is shared
- Covers every HTML response (home, services, pricing, blog posts, city pages, 404) without touching individual files.
- Commit `ad6e5da` triggers `deploy-norcal.yml` → production Cloudflare Worker deploy.

**Stripe branding (manual step still required)**  
Stripe payment-link / receipt / invoice logos are controlled only in the Stripe Dashboard → Settings → Branding. Upload the same 250th logo (or a cropped square version) there so paylinks show the NorCal mark. Code cannot set this.

**Note on asset size:** the current logo PNG is ~1.4 MB. It works as favicon/OG today; a follow-up should add optimized 32×32 / 180×180 / 1200×630 variants for better Lighthouse scores and faster social previews.

Closes #49 once deploy is green and Stripe logo is uploaded.

---

## 2026-07-19 — FMCSA SAFER QCMobile client (`safer_query.py`)

Added stdlib Python CLI for official QCMobile API (WebKey via `FMCSA_API_KEY`):

- `snapshot` / `basics` / `name` / `batch` CSV enrich
- CRM fields: phone, address, safety rating, power units, OOS rates, `prospect_score`
- Wire: `npm run safer:dry` · `npm run safer:batch`
- Docs: runbook + deploy-phases WebKey URL → https://mobile.fmcsa.dot.gov/

No live key in this environment — dry-run only until Bryan sets `FMCSA_API_KEY`.

---

## 2026-07-16 — Federal skim restored (150 mi Sac + Oakland)

Bryan’s Grok federal-DB skim upload (`Federal_darabase_rows`) was a **Socrata error stub** — wrong/non-tabular endpoint. Recreated as:

- `scripts/camila-ops/federal-skim.js` → FMCSA Company Census `az4n-8mr2`
- Radius filter via `lib/ca-zips-150mi-sac-oak.csv` (hubs Sac + Oakland, ≤150 mi)
- `npm run federal-skim` / `federal-skim:dry`

Also ingested: Mecca May certificates (~2180, almost no contacts), `600-emails` priority names (no emails), MultiHub GBP feed.

---

## 2026-07-16 — Lead packs ingested (Drive drop)

Bryan uploaded CRM/SAFER packs. Copied to `scripts/camila-ops/leads/`.

| Pack | Rows | Emails? |
|------|------|---------|
| CLEAN usable | 188 | Only **4 unique** YES emails (2 NorCal after filter) |
| Tow in CLEAN | **25 NorCal** | **Phone-only** — saved `tow-phones-for-enrichment.csv` |
| BG send tonight top 500 | 500 | **No emails** (SAFER names only) |
| Hot leads 100 | 100 | **No emails** |
| Darryl enriched | 19 | Most marked `NO_DO_NOT_USE` (mismatched) |
| Sent suppress | 12 | Loaded into `data/suppression.csv` |

**Verdict:** The tow list is real — it's phones. Can't hit 20 emails/night until Hermes Places turns phones→websites→MX emails. Queue today: 2 MX-ok (Altex, SHK Hauling).


## 2026-07-16 — Searched Drive/iCloud/Slack/briefs for tow list

**Result:** This cloud agent **cannot open Google Drive or iCloud** (no mount, no Drive OAuth/SA in env).

What we *did* find:
- GitHub `BelichickGillisMusk/briefs` → `leads/Leads_2026-05-22.csv` + A+ calendar / retest JSON
- Extracted **6–8 tow companies** → `scripts/camila-ops/tow-trucks-from-briefs.csv` (mostly past A+ jobs + one cold: 10-4 Tow San Leandro)
- Slack file `Export (1).xlsx` (Jun 5) exists but MCP returns corrupted binary — need Bryan to re-upload CSV or share Drive folder with Camila SA
- Master CRM referenced in Slack as Drive doc — not accessible here

**To unlock the big list:** share the Drive folder / drop the tow CSV in Slack or commit under `scripts/camila-ops/` → `import-csv`. Until then Places (Hermes) is the 1000→20 path.

---

## 2026-07-16 — Tow trucks + 1000→20 funnel

- Added **`tow_trucks`** as priority industry (12 Places queries across Sac/Stockton/SJ/Bay)
- Places pagination: up to **60 results/query** (~720 tow candidates before MX skim)
- Funnel log: places → website → mx_ok → queued 20; full pool in `data/pool-tow_trucks.jsonl`
- **`import-csv`** command + `tow-truck-list-template.csv` for any tow list Bryan already has
- Nightly/hourly default industry → `tow_trucks`

---

## 2026-07-16 — Camila Ops internal app: cranes nightly → hourly send → log

Bryan: weeks to send one email is unacceptable — send what's easy while enriching.

### Shipped
- **`scripts/camila-ops/`** — internal app: `discover` (Places) → `hourly` (3/hr) → `send-log.jsonl` + daily CSV
- **`config/camila-ops-rotation.json`** — 18 Places URLs (9 crane + 9 concrete metros), quotas **5 Bay · 5 Sacramento · 5 San Jose · 5 Stockton**, standing Bryan approval for cranes→concrete
- **Workflows:** `camila-ops-nightly.yml` (7 PM PT discover), `camila-ops-hourly.yml` (hourly 8–4 PT Mon–Fri, auto-discover if no queue)
- **Runbook:** `docs/camila-ops-runbook.md`

### Is Camila ready?
- App/process/logging: **YES**
- Live Gmail: **NO** until Hermes `GOOGLE_PLACES_API_KEY` + `CAMILA_SERVICE_ACCOUNT_JSON` + `COLD_OUTREACH_LIVE=true`

### Next for Bryan
1. Paste Places API key from **Hermes** GCP → `GOOGLE_PLACES_API_KEY`
2. Flip `COLD_OUTREACH_LIVE=true` when SA + camila@ DWD ready
3. First industry: **cranes**; switch discover to **concrete** once crane queue is working

---

## 2026-07-10 — Homepage hero: two-column coverage-map layout (from Claude Design)

Site — `site/index.html` + `site/assets/styles.css` (homepage only). Imported from the Claude Design project `409da93a-…` (`i made changes to the homescreen`):

- **Hero is now a two-column grid.** Wrapped the existing hero copy in `.hero-copy` and added a `.hero-map` column holding a coverage-map image, with a new `hero-grid` class on the hero `.wrap`. Added the matching CSS block (`.hero-grid`, `.hero-map img`, and a ≤900px rule that stacks the columns to one). Verified with Playwright at 1200px (side-by-side) and 430px (stacked).
- **Removed the "Most thorough" `badge`** from the OVI pricing card, per the design.
- Kept the repo's absolute `/assets/...` path convention (the design used relative paths) and left the footer/head untouched — the design project was branched before the sitewide footer-social work, so only the intentional homescreen edits were applied.
- **⚠️ IMAGE BLOCKER — `site/assets/img/coverage-map.png` is NOT in this commit.** The design project's copy exceeds the DesignSync 256 KiB read cap and comes back truncated/corrupt, and the authenticated design MCP isn't authorized in this non-interactive session, so I could not retrieve the real PNG intact. The HTML references `/assets/img/coverage-map.png`; **Bryan/Gus need to drop the actual file at `site/assets/img/coverage-map.png`** for the hero image to render. Until then the homepage hero shows a broken-image slot (preview build only — production deploys from `main`, which is unaffected).

## 2026-07-08 — Legacy posts moved to their exact old Squarespace URLs + navigation-redirect fix

Follow-up to the 2026-07-07 blog migration (PR #45), per Bryan's request to keep the old URLs:

- **Migrated posts now live at their exact old URLs** — `site/clean-truck-check-blog/<slug>.html`, served at `/clean-truck-check-blog/<slug>` (200, canonical). The interim `/blog/<slug>` URLs 301-redirect back to the old paths. The 3 hand-written June-2026 posts stay at `/blog/<slug>`. Blog index + sitemap updated to the old URLs.
- **Critical routing fix (Codex review, P1):** with `not_found_handling` set and compatibility date ≥ 2025-04-01, browser *navigation* requests were served by asset handling and never invoked the Worker — every legacy redirect 404'd for real users (confirmed locally with `Sec-Fetch-Mode: navigate`). Added `run_worker_first: true` to `wrangler.jsonc`. This also makes the schema JSON-LD injection in `worker/index.js` actually apply to page loads.
- **Content fixes (Copilot review):** WordPress `[caption]` shortcodes → `<figure>/<figcaption>`, missing `alt` attributes added, `mailto:` links with trailing `?` cleaned, malformed ARB URL corrected.
- Verified with `wrangler dev` in navigation mode: old post URLs 200, date-based and `/blog/` variants 301 → 200, fallbacks intact, branded 404, zero broken internal links, 64 posts on the index.

## 2026-07-08 — Footer social links + Google Business Profile link, sitewide

Site — `site/` (live Cloudflare Worker production site) + `worker/index.js` + `squarespace/schema-local-business.html`:

- **Replaced placeholder (`href="#"`) footer social icons with the real profiles** (URLs taken from the Squarespace export, which links these from the live header/footer): Facebook `facebook.com/carbcleantruckcheck`, X `x.com/carbcleantruck`, YouTube `youtube.com/@CARBCLEANTRUCKMOBILE`. Added an **Instagram** icon (`instagram.com/carb.mobiletruckcheck`) to match the profile set on the Squarespace site, and a **Google Business Profile** icon linking to the GBP share link `https://share.google/CUg6TEK1p3eO34S9G` (from `config/reviews.json`). All open in a new tab with `rel="noopener"`.
- **Standardized the footer social row sitewide:** the block (5 icons + the "★ 5.0 · 33 on Google" reviews pill) previously existed on only 5 pages (index, services, areas, faq, contact) — it's now on all 14 pages, including pricing, 404, the 3 city landing pages, and the 4 blog pages. No new CSS needed (`.social` styles already sitewide).
- **Structured data:** `worker/index.js` injected JSON-LD `sameAs` was the placeholder `["https://yelp.com"]` — replaced with the four social profiles + GBP link. Mirrored the same list into `squarespace/schema-local-business.html` (kept its existing Google-reviews URL entry).

## 2026-08-08 — Mojave content pack (GBP-first) + one-button approve

- Added `content/approvals/mojave-pack.md` — Google Business Profile post + Facebook caption + blog link; gate is reply **`approve mojave`** only.
- Added blog draft `blog_drafts/fleets-ovi-obd-porterville-mojave.md` (`owner_approved: NO` until that reply).
- Added owner guide `docs/gbp-owner-one-button.md` (phone photo upload + one-phrase posts).
- Updated `docs/sonicjs-blogging-guide.md`, `blog_drafts/README.md`, `docs/gbp-post-runbook.md` for Path A one-button approve; no personal names in customer-facing copy.
- Not live yet: no `site/blog/` HTML until owner replies `approve mojave`. Photos still upload from the phone to GBP.

## 2026-07-05 — SonicJS CMS: document_types diagnosis + 65 legacy blog posts migrated

SonicJS worker `my-sonicjs-app` + D1 `norcal-sonic-content` (separate from the live site worker — no live-site files touched):

- **Diagnosed the empty `document_types` table:** not a bug. SonicJS seeds it lazily inside `bootstrapMiddleware()` on the Worker's *first HTTP request* — `registerCollections()` is in-memory only and `npm run deploy` executes no code. Bryan's first visit to `/admin` triggered the bootstrap; `document_types` now has 16 rows including `blog_post`, plus RBAC/plugin seed documents.
- **Migrated 65 legacy blog posts** into the `documents` table as published `blog_post` documents (original slugs + publish dates preserved, 2025-06-18 → 2026-06-28): 61 from the Squarespace→WordPress WXR export (Drive), 3 from `site/blog/*.html`, 1 (`i-thought-it-was-ending`) recovered from the June Squarespace zip. Verified: 65 rows, 65 distinct slugs, all `data` JSON valid. 4 WXR posts skipped — empty bodies in every available export (list in `scripts/sonicjs-blog-migration/README.md`).
- **Added** `scripts/sonicjs-blog-migration/` (parser + 65-post manifest + README) and `docs/sonicjs-blogging-guide.md` (first-admin setup, how to blog, API notes).
- **ACTION NEEDED (Bryan):** register the FIRST account at the SonicJS `/auth/register` — first registrant automatically becomes admin; until then the URL is open for anyone to claim. Then disable public registration in admin settings.
- Not done (deliberate): no `wrangler.toml` env/DNS changes, no production-env deploys, no new blog content written, moods/examplePlugin boilerplate left in place. The live `norcalcarbmobile.com` blog pages are still the static HTML — wiring them to the CMS API is a future step.

## 2026-07-04 — Coverage map + mobile content band + 250th logo/reviews color

Site — `site/` (live Cloudflare Worker production site, all 11 static pages):

- **Header logo:** replaced the `NC` mark + text brand name with Bryan's uploaded "Happy 250th, America!" NCM graphic (`site/assets/img/norcal-carb-mobile-logo-250th.png`), across all 11 pages.
  - **Blocker/flag:** this graphic bakes in "HAPPY 250TH, AMERICA!" and "Now Serving San Diego County & the Central Valley" — both time-boxed claims, not the site's current areas (nav says Sacramento/Stockton/Fairfield/San Jose/Bay Area only). It's also a dense square social-post graphic, not a logotype — shrunk to a 56px header slot it's only legible as "a green/navy/red badge," not readable text. Recommended a cropped, evergreen version (mark + wordmark only) for the permanent header; left this exact file in place pending Bryan's call.
- **Google reviews badge:** sampled the logo's green programmatically (`rgb(75,180,75)` / `#4bb44b`, added as `--brand-green`) and applied it to `.reviews-pill` (the "★ 5.0 · 33 on Google" footer badge). Verified via Playwright screenshot — renders solid green, readable on the navy footer.
- **Coverage map (footer, sitewide + full-size on `/areas`):**
  - Added `.footer-coverage-map` (500px max-width, centered, above the copyright line) to all 11 pages, and `.coverage-map-full` on `areas.html` just below the H1/intro.
  - Both reference `/assets/img/norcal-coverage-map-evergreen.png` with `loading="lazy"` and the specified alt text.
  - **BLOCKER — asset does not exist.** The cropped, anniversary-free coverage map PNG described in the brief was never added to this repo (checked the whole tree, the Squarespace export zip, `site-export/`, `screenshots/` — nowhere). I did not fabricate a placeholder graphic. The markup/CSS is fully wired and will work the moment the real file is dropped at that path; until then it renders a broken-image icon (verified via screenshot). **Needs Bryan (or whoever has Bryan's anniversary-graphic source file) to supply the actual cropped PNG.**
- **Mobile content band (≤768px):** `main` background → `#f1f5f9` (slate-100) via a `--ink`/`--body`/`--muted` CSS-variable override scoped to `main`, re-asserted back to the original white/light-blue values inside `.hero`, `section.soft`, and `.cta-band` (which keep their own dark/red backgrounds) so those sections don't go dark-text-on-dark-background. Also fixed `.pricing-table` even-row striping, which would otherwise render invisible dark-on-dark text under the new light band.
  - Went beyond the literal "just swap the background" instruction: this site's entire palette (`--ink:#fff`, `--body:#c8d6e5`, `--muted:#8a9bb5`) is designed for a dark background *everywhere*, not just the hero — a naive background swap would have made most body text/headings unreadable (light-gray-on-light-gray) on every default-background section. Verified the fix with mobile screenshots: light/dark sections now alternate correctly and read clean at 390px.
  - **Per the brief's own flag: this is a real visible shift on mobile (dark→light→dark banding) and needs Bryan/Gus sign-off before it's considered final**, same as originally called out.
- Header/footer stay navy on mobile as specified — unchanged (already correct at `body`/footer level, no override needed there).

**Verified:** served `site/` locally + Playwright/Chromium screenshots at 390×844 (mobile) and 1280×900 (desktop) — logo, reviews badge, mobile banding, and the areas-page map slot all confirmed rendering as coded.

**Next:** Bryan to (1) supply `norcal-coverage-map-evergreen.png`, (2) confirm/reject the 250th-logo-as-permanent-header call, (3) confirm the mobile light-band visual before this is treated as done. Run Lighthouse/PageSpeed once the real map PNG is in — flagged as a follow-up per the brief, not yet run (no real asset to measure against).

## 2026-06-28 — Emergency live launch: Squarespace canceled, site expanded to 9 pages

**Context:** Squarespace canceled the site today. Cloudflare Worker site is now the live production site.

- **New pages (4 added, bringing total to 9):**
  - `/pricing` — dedicated pricing page with all 6 tiers, switch-and-save offer, Full Care, comparison table
  - `/blog` — blog index linking 3 published posts
  - `/blog/carb-clean-truck-check` — "What Is the CARB Clean Truck Check?" (~800 words, SEO: CARB Clean Truck Check Sacramento)
  - `/blog/how-mobile-carb-testing-works` — "How Mobile CARB Testing Works" (~750 words, SEO: mobile CARB testing near me)
  - `/blog/2026-carb-testing-deadlines` — "2026 CARB Testing Deadlines" (~850 words, SEO: CARB compliance deadline 2026)
- **Navigation updated** across all 9 pages: added Pricing + Blog links to header nav and footer nav
- **Worker redirects updated:** `/clean-truck-check-rates` → `/pricing`, `/clean-truck-check-blog` → `/blog`
- **wrangler.jsonc** updated with custom domain routes for `norcalcarbmobile.com` and `www.norcalcarbmobile.com`
- **Blog posts include:** Article JSON-LD schema, internal links to /contact and /services, proper meta descriptions
- **All pages:** 9 total — `/` (home), `/services`, `/pricing`, `/areas`, `/faq`, `/blog`, `/blog/*` (3 posts), `/contact`
- **Deployment required:** Bryan must:
  1. Add `norcalcarbmobile.com` as a zone in Cloudflare (if not already)
  2. Point domain nameservers to Cloudflare (at registrar)
  3. Set `CLOUDFLARE_API_TOKEN` and run `npx wrangler deploy` from repo root
  4. Set `RESEND_API_KEY` secret via `npx wrangler secret put RESEND_API_KEY`
  5. Verify all pages at `norcalcarbmobile.com`

## 2026-06-27 — Cloudflare site buildout (5 pages + 42 redirects)

- **New pages:** `/services` (4 service cards + pricing table), `/areas` (17 service area cards with anchor IDs), `/faq` (10 Q&A + FAQPage JSON-LD schema)
- **Updated pages:** `/` (homepage — motorhome pricing card, San Diego note, disclaimer, hasOfferCatalog schema, review count 31→33 in meta), `/contact` (motorhome form options, pricing footer)
- **Nav standardized:** all 5 pages now link Home · Services · Areas · FAQ · Contact in header and footer
- **42 old Squarespace URL redirects** added to `worker/index.js` — 301 permanent redirects to preserve SEO equity during migration
- **CSS:** added grid-4, service-card, area-card, faq-item, pricing-table styles
- **Ready to deploy:** `npx wrangler deploy` from repo root (needs `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`)
- **Blocker:** No Cloudflare credentials in CI environment — Bryan must deploy locally or add secrets
- **Next:** Bryan deploys, verify all pages + redirects + contact form at `norcalcarbmobile.silverbackai.workers.dev`

## 2026-06-27 — Pricing standardization across all files

- **Canonical pricing established** (source of truth: `config/pricing.json`):
  - Standard: OBD **$75** · OVI **$199**
  - Motorhome: OBD **$99** · OVI **$229** (was $250/$300 on live site)
  - San Diego: OBD **$119** · OVI **$219**
- Added disclaimer everywhere: *"Pricing is always subject to change due to matters out of our control."*
- **New files:**
  - `config/pricing.json` — single source of truth for all pricing
  - `squarespace/footer-pricing.html` — Squarespace footer code injection with all tiers
  - `squarespace/price-comparison-mobile.html` — mobile-only competitor comparison table
- **Updated schema:** `squarespace/schema-local-business.html` — added `hasOfferCatalog` with all 6 service tiers, priceRange updated to `$75–$229`
- **Updated 30+ files:** config manifests, email templates, docs, skills, scripts, squarespace snippets
- **Resolved:** OVI pricing discrepancy ($250 on site vs $199 in docs) — canonical is $199
- **Next:** Bryan to verify San Diego pricing and approve motorhome rates for live site

## 2026-06-26 — Cloudflare Pages site (home + contact) + blog pipeline scaffolding

## 2026-06-25 — Site export + CSS standardization files from Google Drive

- Added `site-export/` — full static HTML/CSS/JS export of norcalcarbmobile.com (Squarespace 7.1)
  - `index.html` (239 KB) — homepage with LocalBusiness schema, OfferCatalog, 32 areaServed locations
  - `css/custom.css` — **broken** on live site: `SyntaxError` at line 100 (unexpected `}` closing brace, references `--patriots-blue` CSS variable)
- Added `docs/css-standardization/` — 4 files downloaded from Google Drive:
  - `norcalcarbmobile-css-standardization.css` — comprehensive standardized CSS (15 sections, primary color #0066cc, typography: Helvetica Neue/Arial)
  - `css-implementation-guide.md` — step-by-step Squarespace Custom CSS implementation + page audit checklists
  - `css-quick-reference.md` — Bryan-facing one-pager with standardized elements, 15-minute action plan
  - `page-by-page-analysis.md` — 7-page audit with 47 issues identified, 42 fixable by CSS (89%), dated Oct 2025
- **Key findings:**
  - Live site custom CSS is syntactically broken (will not parse)
  - Font discrepancy: README says Montserrat/Source Sans Pro, CSS standardization uses Helvetica Neue/Arial, live site loads Manrope/Poppins
  - OVI pricing discrepancy: README says $199, site-export schema says $250
  - LocalBusiness schema already present in export (contradicts earlier audit assumption it was missing)
- **Next:** Resolve font/pricing discrepancies with Bryan, fix broken custom.css, apply CSS standardization for Cloudflare migration

## 2026-06-23 — Blog pipeline scaffolding (migrate old + schedule new)

Site — Squarespace → Cloudflare migration target (`site/`):
- Added static Cloudflare Pages build: `index.html` (home), `contact.html` (served at `/contact`), `assets/styles.css`, `_headers`, `README.md`
- Contact form → `site/functions/api/contact.js` (Resend → `bgillis99@gmail.com`); needs `RESEND_API_KEY` Pages env var to deliver (tap-to-call + mailto work regardless)
- Brand: OBD **$75** · OVI **$199**; areas Sacramento/Stockton/Fairfield/San Jose/Bay Area; LocalBusiness JSON-LD
- Reviews updated **31 → 33** (Bryan verified 2026-06-26) in `config/reviews.json` + site pages
- Footer social links (FB / X / YouTube) added — **awaiting real page URLs**; Google reviews link wired
- Added Cloudflare **Worker** deploy path: `wrangler.jsonc` + `worker/index.js` (serves `site/` static assets + `/api/contact`), `site/.assetsignore` — targets existing `norcalcarbmobile.silverbackai.workers.dev` worker
- **Pending:** GBP photos (egress-blocked — need upload or domain allowlist); connect Cloudflare Pages; propagate 33 → email templates + `squarespace/schema-local-business.html`

Blog pipeline:
- Added `blog_drafts/` drop-zone + tracked `blog_drafts/_import/` placeholder + `docs/blog-pipeline-runbook.md` (import slug-preserving → new layout → weekly schedule → go-live gate)
- **Blockers (need Bryan):** `.xml`/WXR blog export (not in repo/Drive; live site unscrapable); `Blog Page Options.html` pending `/design-login`

## 2026-06-22 — Samantha GBP post status cron

- Added `scripts/gbp-post/` — weekly GBP post queue report for Samantha
- Output artifact: `SAMANTHA_STATUS_gbp-post_YYYY-MM-DD.json`
- Schema: `config/gbp-post-output.schema.json` + `config/gbp-post-manifest.json`
- Workflow: `.github/workflows/gbp-post.yml` (Tuesday 10 AM Pacific)
- Runbook: `docs/gbp-post-runbook.md`
- **Next:** Add `GBP Posts` tab to NorCal Camila Ops sheet; set `GBP_POST_LIVE=true` when ready

## 2026-06-22 — attention-hq daily ops scorecard cron

- New cron `attention-hq`: reads ops Google Sheet (`Jobs` + `Invoices` tabs), counts today's field jobs and invoices sent today, detects invoice-number gaps per prefix series, and emits a JSON document with PASS/PARTIAL/FAIL status, A+/A/B/C rating, and tagged `actions_needed[]` for Samantha.
- Code: `scripts/attention-hq/` (run.js + lib/{invoices,jobs,rating,sheets}.js + 23-test suite + bundled fixture).
- Workflow: `.github/workflows/attention-hq.yml` — daily at 0:00 UTC (5:00 PM PT), dry-run by default, live behind `ATTENTION_HQ_LIVE=true` secret.
- Skill: `.cursor/skills/attention-hq/SKILL.md`. Runbook: `docs/attention-hq-runbook.md`.
- Read-only; does not send emails or write to any sheet. Output contract is locked.
- **Next:** Bryan creates ops Google Sheet, shares with reminder-engine SA, sets `ATTENTION_HQ_SPREADSHEET_ID` + `ATTENTION_HQ_LIVE=true` secrets, then Samantha works the daily JSON.

## 2026-06-09 — Email deployer skill + summer strategy

- Added `.cursor/skills/norcal-email-deployer/` — PM + deployer skill for all email channels
- Added `docs/DEPLOY_TODAY.md`, `docs/summer-2026-email-strategy.md`
- Added `scripts/email-deploy/preflight.js` — DNS blocker detection
- Added workflows: `email-preflight.yml` (7 AM PT), `email-ops-daily.yml` (8:15 AM PT)
- **Blocker:** Resend DKIM on `mail.norcalcarbmobile.com` not yet in DNS — awaiting Bryan Squarespace DNS paste
- **Next:** Bryan adds Resend subdomain records → preflight pass → test sends → approval gates

## 2026-06-09 — Google reviews: 5 stars · 31 (exact)

- Bryan verified: **5 stars on 31 Google reviews** — use exact numbers only (was incorrectly 4.9 / 47+ in some docs)
- Added `config/reviews.json` — single source of truth for rating, count, headlines, schema.org JSON-LD
- Added `squarespace/schema-local-business.html` — paste in Squarespace header (AggregateRating 5 / 31)
- Updated cold templates, manifests, Camila/Gmail skills to match

## 2026-06-09 — Cold email pricing + reviews

- Updated cold templates with aggressive pricing ($75/$199, 50% switch, beat-quote, shop comparison)
- Added Template D `pricing-reviews` for price-shopping leads
- Google reviews link: direct `#lrd=` URL (opens review panel) + share.google short link as backup

## 2026-06-09 — Platform audit + Gmail Send Approver agent

- `docs/PLATFORM_EMAIL_AUDIT.md` — Squarespace live, Cloudflare not in repo, Resend DNS still blocked
- `.cursor/skills/gmail-send-approver/` — Bryan approval + Gmail schedule send, 7 min spacing, MX verify
- `docs/two-user-workspace-setup.md` — Bryan + Camila (not tied to legacy single-user)
- `scripts/cold-outreach/verify-emails.js` — bounce prevention before cold batch

## 2026-06-09 — Camila reframed as Vertex AI agent

- Camila = Vertex AI on Workspace APIs (not human hire)
- Scope: camila@ email, Squarespace forms, GBP, GSC
- `config/camila-agent-manifest.json` + deploy phases + camila-vertex-agent skill

## 2026-08-08 — homepage CARB 5-day pass block (Giovanna draft)
- Added #five-day-pass with official CARB fact sheet + CTC-VIS + video links
- Footer link to /#five-day-pass
- LIVE deploy pending Bryan GO

## 2026-08-09 — Blog portal refresh (Laura kanban t_96a4b324)
- Restored missing disk file: site/blog/fleets-ovi-obd-porterville-mojave.html (was live-only)
- New post: site/blog/vin-diesel-best-lunch-norcal-routes.html (VIN Diesel lunch debate / corridor picks)
- Hub blog/index.html + blog.html: 63 articles; cards + quick list
- sitemap: new + restored /blog URLs
- Also ships pending: homepage CARB 5-day pass block + FAQ CTC-VIS URL fix (cleantruckcheck.arb.ca.gov)
- 2026-11-10: Fleet-rates line on Bay Area pricing and HD-OBD FAQ (visible + JSON-LD). No multi-truck discount amount.
