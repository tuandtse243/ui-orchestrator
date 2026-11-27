# Research sources — tested results (M0 · task 5.1–5.3)

This file replaces the estimated source list in `AI-UI-Design-System-Handover.md` (section *Stage 03 — Research sources*, around lines 360–400) with results **actually run** on 2026-11-26. Any source not in the tables below is **unverified** and must not be assumed usable.

Three access tiers per `design.md` D7 and the `design-research` spec:

| Tier | What it is | Default |
|---|---|---|
| 1 | Public sources: WebSearch, public galleries, Are.na API, `shoot.ts` capture of the original site, references given by the user | On |
| 2 | The user's logged-in browser (`browser-skill` or Orca browser) | Off; enabled only by a flag in the project's `ledger.md` |
| 3 | Any way around login, paywall, captcha, anti-bot | **Forbidden** |

---

## 1. Tier 1 — galleries tested (task 5.1)

Method: (a) `curl` the listing page HTML with a plain Chrome User-Agent and count outbound links; (b) `shoot.ts --viewports 1440 --no-sections` to capture the listing page; (c) pick 2 original-site links and run `shoot.ts --viewports 1440,375 --no-sections --timeout 45000`. No tricks were used to get past anti-bot walls.

Evidence: `design-knowledge/spike-evidence/sources/<source>/` (images downscaled to 720px wide) and `manifest-*.json` (status, HTTP code, title of each capture).

| Source | Listing page | Original-site links obtainable? | Original site capturable? | Time | Notes | Verdict |
|---|---|---|---|---|---|---|
| **Awwwards** `awwwards.com/websites/` | HTTP 200 (curl 2.8s, 609 KB HTML); `shoot` status `ok` | Yes — 31 outbound links right in the HTML (hrefs straight to the original site, alongside internal `/sites/<slug>`) | Yes — `deltacafes.com/en` ok 1440+375; `preymaker.com` ok 1440+375 | ~41s for 2 sites × 2 viewports | Listing is lazy-loaded: the full-page capture shows only the first 2 thumbnail rows, the rest blank (fine, links come from the HTML). Listing page is 1455px wide (horizontal overflow). Delta Cafés: cookie banner (Cookiebot) covers the hero. Preymaker: WebGL/scroll-hijack site, full page is only 1 viewport tall (900 / 812px) — only the hero is visible, plus a cookie banner | **Use** (URL discovery source for landing/creative). WebGL sites yield only the hero → note it on the card |
| **Land-book** `land-book.com` | **Blocked** — HTTP 403, Cloudflare "Performing security verification" (both curl and `shoot`'s headless Chromium) | No (cannot get in) | Not tried (no links) | 0.4s → blocked | `shoot` correctly recorded `status: blocked`, title "Just a moment...". No attempt to bypass | **Drop** at tier 1. May be revisited at tier 2 if the user opens it themselves in their browser |
| **Lapa Ninja** `lapa.ninja` | HTTP 200 (curl 1.4s, 374 KB); `shoot` `ok` | Yes — 25 links `https://<site>/?ref=lapaninja` in the HTML (strip `?ref=` before capturing) | Yes — `harbor.ai` ok 1440+375; `freckle.tech` ok 1440+375 | ~21s | Both original sites use reveal-on-scroll animation: the full-page images have **large blank areas** because content is still at opacity 0 (Harbor is ~16,000px tall, mostly blank; Freckle similar). Harbor has a cookie banner. Freckle overflows horizontally at 375 (image 380px wide). Listing is also partly lazy-loaded | **Use with conditions** — good links, but Framer/Webflow-style original sites need viewport/section capture or scrolling before capture; a single full-page image is likely to miss content |
| **Typewolf** `typewolf.com/site-of-the-day` | HTTP 200 (curl 1.5s, 32 KB); `shoot` `ok` | Yes but **2 steps**: the listing has only 9 links `/site-of-the-day/<slug>`; each detail page has 1 link out to the original site | Yes — `daylight-health.com` ok 1440+375; `heartandsoilflowers.com` ok 1440+375 | ~21s capture + ~1.5s/detail page | Original-site images are clean, fully rendered, no covering banner. Typewolf detail pages also name the fonts used on the site — ideal for typography cards | **Use** for typography / visual reference |

Total: 4 listing pages (3 ok, 1 blocked) + 6 original sites × 2 viewports (12/12 `status: ok`) = 16 captures. Only 10 images are kept in the repo (listing 1440 + one image per original site); 4/6 original sites have content problems to note (cookie banner, lazy/reveal animation, one-screen WebGL).

Lessons for `shoot.ts` when capturing external sites:
- Use `--hide` for common cookie banners (`#CybotCookiebotDialog`, `[id*=cookie]`, `[class*=cookie]`) when capturing original sites.
- Sites with reveal-on-scroll animation: capture viewport images instead of full-page, or scroll through the whole page before capturing (needs adding to `shoot.ts` in M1 if used often).
- WebGL/scroll-hijack sites: record only the hero; write "hero only" on the card, and do not infer page structure.
- Gallery links with referral parameters (`?ref=`, `?via=`): strip them before capturing and before writing them on the card.

---

## 2. Are.na (task 5.3)

The orchestrator tried it directly:

- The public API `https://api.are.na/v2/search/channels?q=...` works **without auth** (HTTP 200).
- `q=ui design` → 142 pages of channel results, e.g. the channel "UI design" has 492 blocks.
- `q=landing page` → has the channel "Lapa Ninja - Landing page design inspiration", 475 blocks, public.
- `q=dashboard ui` → only 7 pages, all small channels (≤ 11 blocks).
- Channel contents (`/v2/channels/<slug>/contents`) with `ui-design-r9uosibfwok`: 30/30 blocks are `Link`, with a source URL pointing to the original site → capturable with `shoot.ts`.
- Many channels have status `closed` but are still readable.

**Conclusion: use** for landing / creative as a tier-1 URL discovery source (partly replacing the blocked Land-book). **Do not use** for dashboard / app UX (too little data).

---

## 3. Mobbin / tier 2 (task 5.2)

The orchestrator tried it with `browser-skill` (`bsk open https://mobbin.com/browse/web/apps`) in the user's Chromium:

- **Not logged in**: redirected to the marketing page (`/?redirect_to=...`) with a "Log in" link.
- Evidence: `design-knowledge/spike-evidence/mobbin-not-logged-in.png`.
- Attempt 1 (2026-11-26), **not logged in**: could not get into the library.

Attempt 2 (2026-11-27), after the user logged in within their Chromium:

- `bsk open https://mobbin.com/discover/apps/web/latest --scope mobbin` → reached the Discover (Web) page while logged in. Evidence: `spike-evidence/mobbin-logged-in-discover.png`.
- Opened the Expensify app → could view a detail screen (Home, desktop 1512×945) with flow tags ("Onboarding", "Creating an…", +8) and empty states ("No recent expenses", "Chart unavailable"). Evidence: `spike-evidence/mobbin-logged-in-app.png`.
- **Free plan limit**: banners "Upgrade for full access beyond the 4 latest apps" and "Upgrade for full access to Expensify and 1,000 other apps" — only part of the screens of the 4 newest apps can be viewed. No attempt to get around the plan limit (rule 5).
- Operation: an overlay sometimes covers the link ("target is not currently actionable") → `bsk sync` then click the screenshot link again; do not click repeatedly and blindly.
- **Result: tier 2 is usable, with conditions.** Highest value for dashboard/app UX (empty states, onboarding, tables, filters) because tier 1 is weak there. On the Free plan the scope is only a few of the newest apps; choosing apps by the brief's needs requires the Pro plan — that is the user's decision.

### Rules for using tier 2

1. Use only when the project's `ledger.md` **enables the tier-2 flag**. Flag off → stop, record an open question for the user, do not enable it yourself.
2. **Read-only**: do not click save, like, follow, create a collection, submit a form, or change account settings.
3. Open and capture only the **few screens** needed for the research question at hand — at most about **10 images per project**.
4. **No scraping, no bulk download**, no calls to the site's internal API, no auto-scroll/auto-download scripts across many pages.
5. **Do not bypass** login, paywall, plan limits, captcha or anti-bot mechanisms. Page requires login and you are not logged in → record "not logged in", stop.
6. Each card states the access method clearly, e.g.: `tier 2 · browser-skill · logged-in user session`.
7. Screenshots are for **analysis only**; **never** use them as project assets (not in the site, the moodboard delivered to the client, or exported files).
8. **Close the session** of browser-skill/Orca when done (close the tabs you opened); do not leave a session running in the background.

---

## 4. Tier 3 — forbidden

Never do any of these, even when it looks like "just a test":

- Solving or evading captchas, Cloudflare/Turnstile challenges, anti-bot walls (fake User-Agent changes, stealth plugins, rotating proxies, captcha-solving services, headful human impersonation).
- Using accounts/cookies/tokens that are not the user's, or sharing a login session with other tools.
- Bypassing a paywall or plan limit (viewing paid content via cache, archive, hidden URLs, internal APIs).
- Bulk scraping or downloading a whole library (Mobbin, Pinterest, Dribbble, Behance…), whether or not logged in.
- Using screenshots from any source as assets in the product delivered to the client.

Hit a wall → record `blocked` (like Land-book above) and move on to another source.

---

## 5. Recommended workflow for the research skill

1. **Decompose the question** by topic (art direction, page structure, components, typography, states…) as the handover describes.
2. **Find URLs** (tier 1):
   - WebSearch per topic;
   - Are.na API (`/v2/search/channels` → `/v2/channels/<slug>/contents`, take `source.url` of `Link` blocks) for landing/creative;
   - HTML listings of Awwwards, Lapa Ninja (strip `?ref=`), Typewolf (2 steps via the detail page);
   - references given by the user.
3. **Filter** into a short list of original-site URLs (e.g. 6–12), remove duplicates, remove referral parameters.
4. **Capture the original sites** with `shoot.ts --url ... --viewports 1440,375` (add `--hide` for cookie banners; `--no-sections` when the site has no clear sections). Read `manifest.json`: `blocked` / `http-error` / `timeout` → drop that URL, do not try to bypass.
5. **Check the images**: if an image has large blank areas (reveal-on-scroll animation) or is only one screen (WebGL), note the limitation on the card instead of inferring the unseen parts.
6. **Write cards**: each card states the original-site URL, the discovery source (Awwwards / Are.na / WebSearch…), the tier + access method, capture date, image path, what was observed and what was **not** observed.
7. Only when app/dashboard UX patterns are needed that tier 1 cannot provide **and** the ledger enables the flag → use tier 2 under the rules in section 3.
