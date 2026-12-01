# Gillis memo — creator → Cursor → review → Git (money sites)

**To:** Everyone working with Bryan on any Gillis / Silverback / NorCal company seat  
**From:** Cursor (ops seat) · for Bryan GO only  
**Date:** 2026-11-21 (America/Los_Angeles) · **amended 2026-12-01 PT** (Copilot highs on #205)  
**Status:** Company law on `main` via #205; this amendment answers Copilot’s two high findings. **Not** a live deploy instruction. Cloudflare API re-auth was **declined** — confirm Workers Builds / WAF in the dashboard (or with Cloudflare Team), not from agents.  
**Related:** `docs/GITHUB-TEST-NOT-DEPLOY.md`, `docs/CLOUDFLARE-ACCOUNT-SPLIT.md`, `docs/LOGIN-BRYAN-NORCAL-CF.md`, `.cursor/rules/edits-norcal.mdc`, Agent SDK GitHub channel (`/agent-sdk-github`)  
**Prior PR:** https://github.com/BelichickGillisMusk/norcal-squarespace-updates/pull/205 (merged; Copilot highs left open)

---

## One sentence

Creator work becomes a PR; Cursor (or Copilot) may edit and test; a formal review must pass; **no merge until production push-to-main / Workers Builds auto-deploy is confirmed disabled or frozen**; GitHub merge still is not the live ship; Bryan `GO` deploys only the Worker he names; **customer apex is not “updated” until cutover + routing checks in `CLOUDFLARE-ACCOUNT-SPLIT` are done** — never agent straight-to-live, never Gillis thrash tokens on the money zone.

---

## Why this memo exists

Bryan paid **Cloudflare (Team)** to help deploy `norcalcarbmobile.com`. The ask is a clean pass-off:

**creator → Cursor → review → Git**  
(or Git then Bryan ship — **not** agent → apex)

…without bringing back old issues (dropped landers, wrong phone, wrong account, auto-ship on merge).

This memo is the company law for agents, Copilot, and humans. It must survive Bugbot or Security review before anyone wires Agent SDK / Copilot deploy automation.

---

## The only approved handoff (money site)

| Step | Who | What | Evidence / gate |
|------|-----|------|-----------------|
| 0. Freeze auto-ship | Bryan (+ Cloudflare Team if needed) | Confirm **all** production push-to-main / Workers Builds / deploy-hooks that can write the live money Worker are **disabled or frozen** on Gillis **and** empty accounts | Dashboard screenshot or Bryan chat: `auto-deploy OFF`. **Prerequisite for every merge** (including docs) while dual-path remains unresolved |
| 1. Create | Human or named writer | Content or code on a **feature branch** | No `wrangler deploy`, no `deploy-content.mjs --go` |
| 2. Cursor | Ultra seat / cloud agent | Edit, validate, open **PR** | Site-lock + CI Test Only green; **do not merge `main` from the agent** |
| 3. Review | Bugbot **or** Security Review (pick one per change) | Accuracy + deploy-path check | Review must cite this memo + `GITHUB-TEST-NOT-DEPLOY` |
| 4. Git | Owner `bgillis99` (or Bryan) | Merge **only after** Step 0 is true **and** review + Bryan chat GO for *merge* | Merge updates GitHub only — must not trigger live ship |
| 5. Ship Worker | Bryan in Actions UI | **Deploy NorCal CARB Mobile** · `bryan_go=GO` · `confirm_worker` = **current live worker** (see Ship destinations) | Secrets match the account that owns that worker |
| 6. Declare apex updated | Bryan only | Only after Step 5 **and** cutover + routing checks (below) | Apex 200 in a real browser; Gillis custom domains detached if empty account is live |

**Forbidden shortcuts**

- Agent `wrangler deploy` / local ship to apex  
- “Straight to norcal” from Cursor, Copilot, Grok, or Claude  
- Merging while Workers Builds / push-to-main production auto-deploy is still on or unknown  
- Calling empty-account `norcalcarbmobile-prod` “live” before zone cutover + route detach  
- Using Gillis `CLOUDFLARE_API_TOKEN` to write the empty Bryan account  
- Pointing production at `*.grok-sandbox.com`  
- Changing live phones `916-890-4427` / `628-999-3912` without Bryan GO  
- Unlocking boardroom Access without Bryan **GO**  
- Re-prompting Cloudflare MCP auth after Bryan **declined** — use dashboard / Team ticket instead

If the change is an EDITS-style site ask and Bryan has not said GO: write the five-line card (Site / Change / Stays / Phone / Ship) and stop. Do not merge.

---

## Ship destinations (do not confuse)

Per `docs/CLOUDFLARE-ACCOUNT-SPLIT.md` and `docs/GITHUB-TEST-NOT-DEPLOY.md` (authoritative until Bryan marks cutover done):

| Destination | Account | When it updates the **customer** site |
|-------------|---------|----------------------------------------|
| `norcal-squarespace-updates-gillis` | Gillis Institute (`bafa242…`) | **Still the documented live path** until cutover completes |
| `norcalcarbmobile-prod` | Empty Bryan / Norcal account | **Staging or future live only** — deploy alone does **not** move DNS, custom domains, or detach Gillis routes |

**Cutover + routing checks before “site updated” (copy from account-split)**

1. Empty-account zone Active for `norcalcarbmobile.com` (+ www)  
2. Secrets `CF_GROK_KEY_NCM` + `NORCAL_PROD_CF_ACCOUNT_ID` set (never Gillis id)  
3. Deploy `norcalcarbmobile-prod` with Bryan `GO`  
4. Point nameservers / routes so apex serves the empty Worker  
5. On **Gillis**, remove custom domains norcalcarbmobile.com / www from `norcal-squarespace-updates-gillis`  
6. Browser-check apex + `/blog` share links (not bot curl alone)

Until 1–5 are done, Step 5 with `confirm_worker=norcalcarbmobile-prod` is a Worker ship, **not** a claim that customers see it.

---

## Main barrier (Cloudflare) — dual ship path

### What the repo says (two stories)

1. **Intended law** (`docs/GITHUB-TEST-NOT-DEPLOY.md`, `.github/workflows/deploy-norcal.yml`):  
   Push and PR **do not** ship. Live ship = manual workflow + `bryan_go=GO` + site-lock.

2. **Second path still named in ops history** (many `change_log.md` entries through Nov 2026):  
   “Workers Builds deploys from main” after owner merge. The stale `worker/index.js` header that taught agents that lie is corrected in this amendment.

### Why that is the slowdown / regression engine

Documented pattern (2026-10-06, Jennifer SEO): Harvest/Construction **Workers Builds** dropped six landing pages that had been live 2026-10-04 — incomplete tree vs live Worker injection.

**Copilot #205 (high):** Merging before auto-deploy is confirmed off can ship production without a separate deploy GO — including “docs-only” merges if Workers Builds is attached. **Step 0 is mandatory.**

**Ask Cloudflare Team / Bryan dashboard (no agent API):**

1. Confirm whether **Workers Builds** (or deploy hooks) is still attached to production for Gillis worker and/or `norcalcarbmobile-prod`.  
2. **Disable or freeze auto-deploy on merge** until the only production trigger is GitHub **Deploy NorCal CARB Mobile** with Bryan `GO`.  
3. Confirm empty-account cutover secrets and that Gillis tokens cannot write money DNS/Worker.  
4. Check bot / WAF challenge on `/blog` — non-browser curl gets Cloudflare **“Just a moment…” / 403**, which blocks automation verification.

Until (2) is done, **HOLD merges** (Step 0).

---

## Blog portal “share button” — current evidence

| Source | Finding |
|--------|---------|
| Repo `site/blog.html` / `site/blog/index.html` | Sidebar **Share with fleet** → `/for-clients` + GBP `share.google/…` (present since portal design commit `1112872`, 2026-07-29) |
| Repo `site/for-clients.html` | Dedicated share-with-fleet page |
| Git history | No `navigator.share` / `btn-share` control ever landed — portal “share” is the **Share with fleet** link |
| Live Playwright (2026-11-21 PT) | `/blog` shows **Share with fleet** and **Google Business Profile** — share UI **is live** |
| Bot/curl barrier | Same URL with non-browser UA → CF challenge HTML — automation falsely reports share “gone” |
| Proven incomplete-ship class | Workers Builds dropped six live landers (change_log 2026-10-06) |

**Verdict**

1. **Verification barrier:** Managed Challenge / Bot Fight hides share UI from agents and curl.  
2. **Regression risk:** Workers Builds / push-to-main while GO-only is the written law.  
3. Do **not** invent a second share control until Bryan says he meant something other than **Share with fleet** (already live).  
4. Fix: Step 0 + dashboard WAF review — not a hot live patch from Cursor.

---

## Agent SDK GitHub / Copilot — only open main-site repos

Skill / channel: **`/agent-sdk-github`** (`githubChannel` + `cursorAccount` + `serve --cursor-events`). Prefer Cursor-signed events over public webhooks.

### Open for money / main sites (automation may attach **read** or **pr-write** only)

| Repo / surface | Role | Agent SDK / Copilot may |
|----------------|------|-------------------------|
| `BelichickGillisMusk/norcal-squarespace-updates` | NorCal money site ops + Worker source | Open PRs, comment, run fixtures/replay; **no contents-write merge-box ship**; **no** deploy secrets in agent env |
| Explicit Bryan-named sister main sites when he marks them open | Only after he lists them | Same gates as NorCal |

### Closed to Agent SDK deploy wiring (do not put in `cursorAccount.repos` for ship bots)

- Gillis thrash brands unless Bryan opens that repo by name  
- Locked money domains without GO: `norcalcarbmobile.com`, `mobileovitest.com`, `mobilecarbsmoketest.com` **live deploy**  
- Empty-account API token `CF_GROK_KEY_NCM` in Cursor / Copilot / shared agent secrets  
- Any channel with `permissions: "contents-write"` aimed at production Worker  
- Cloudflare MCP account API after Bryan declines auth

### Copilot handoff after gates are real

1. Land this amendment → review.  
2. Bryan confirms Step 0 (auto-deploy OFF) before merge.  
3. Owner merges.  
4. Wire Copilot / Agent SDK **PR bots** with `pr-write` / `read` only.  
5. Deploy remains Actions + Bryan `GO`. Copilot must not call `wrangler deploy`.  
6. Do not claim apex updated until cutover checklist passes.

---

## Cloudflare Team ticket language (paste)

> We need a single production ship path for norcalcarbmobile.com: GitHub workflow_dispatch Deploy NorCal CARB Mobile with bryan_go=GO. Confirm and disable Workers Builds / deploy-hooks / any push-to-main production auto-deploy on both the legacy Gillis worker `norcal-squarespace-updates-gillis` and empty-account `norcalcarbmobile-prod` so merges cannot overwrite live assets. Until zone cutover and Gillis custom-domain detach are complete, treat Gillis as live; deploying norcalcarbmobile-prod alone must not be reported as customer apex updated. Separately, diagnose WAF/Bot challenges on /blog that return 403 to automation (share UI is present in a real browser). Do not point production at grok-sandbox hostnames. Agent Cloudflare API access is declined — dashboard / Team confirmation only.

---

## EDITS five-line card (this amendment)

- **Site:** norcalcarbmobile.com (ops docs + worker header comment — no HTML ship)  
- **Change:** Copilot #205 highs: merge requires auto-deploy OFF; empty Worker ≠ apex until cutover; share evidence + no CF MCP  
- **Stays:** Phones, prices, bindings, live HTML untouched  
- **Phone:** (916) 890-4427 public lock unchanged  
- **Ship:** Docs/comment PR only — **no** wrangler, **no** Deploy workflow, **no** main merge from agent  

---

## Review checklist (for Bugbot or Security)

- [x] Codex code review on #205 — completed, no findings  
- [x] Copilot on #205 — two highs; answered in this amendment (auto-deploy-before-merge; cutover-before-apex)  
- [ ] Bryan-chosen Bugbot **or** Security Review on the amendment PR before Copilot deploy wiring  
- [ ] Handoff never allows agent → apex  
- [ ] Step 0 auto-deploy OFF required before merge  
- [ ] Empty-account ship ≠ customer apex until cutover checklist  
- [ ] Deploy secrets named, not inlined; empty account ≠ Gillis  
- [ ] Share claim evidence-bound (Playwright present; bot curl 403)  
- [ ] Agent SDK repos list is allowlist-only  
- [ ] No instruction to merge `main` from Cursor  
- [ ] No Cloudflare MCP after Bryan declined  

---

*End of memo. Bryan edits win.*
