---
name: design-build
description: Build step of /design — scaffolds projects/<slug>/site/ from studio-starter, ports the approved direction's tokens, builds pages with direction fidelity and composition that follows content, responsive 375/768/1440, hover/focus/disabled, reduced-motion, application states with fake data, and a hand-off README. Use after Content, and for the remaining pages after Gate C.
---

Input: slug, the page to build (default: the first P0 page — Gate C needs one complete page). Do not read other projects.

Read: `ledger.md` (approved direction, intentional deviations, conflicts), `brief.md` (page inventory, states), `content.md` (copy, image plan), `directions/<approved>/index.html` + `direction.md` + the images `directions/shots/<approved>-index.html/`, the track pack in the ledger if any (Mandatory UX checklist), `studio-starter/README.md`.

Run commands in `projects/<slug>/site/`. Bash needs `dangerouslyDisableSandbox: true` for: Chromium/Playwright (shoot, gates, check:composition), `npm ci` (network), `git init`/`git commit` in `site/` (the sandbox blocks copying git's template hooks). Servers use only ports **4400–4499**; shut down the server you opened when done with `kill $(lsof -tiTCP:44NN -sTCP:LISTEN)` — the process is renamed `next-server` so `pkill -f "next start"` does not catch it.

## 1. Scaffold (first time only — skip if `site/package.json` already exists)

```
rsync -a --exclude node_modules --exclude .next --exclude 'qa/output' --exclude 'qa/iter-*' --exclude test-results \
  studio-starter/ projects/<slug>/site/
cd projects/<slug>/site
# Reuse the starter's node_modules when the lock is identical (fast, no network needed); different → npm ci
if cmp -s package-lock.json ../../../studio-starter/package-lock.json && [ -d ../../../studio-starter/node_modules ]; then
  cp -Rc ../../../studio-starter/node_modules ./node_modules 2>/dev/null || cp -R ../../../studio-starter/node_modules ./node_modules
else npm ci; fi
npm run build
git init -q && git add -A && git commit -qm "scaffold from studio-starter"   # the site's own repo (projects/ is not in the studio repo)
```
(`cp -c` uses an APFS clone on macOS — takes almost no disk space; the starter's `.gitignore` already excludes `node_modules`.)
The build MUST succeed **before adding any page**. Error → fix the environment, do not continue. Record the starter version (`version` in `package.json`) in the ledger (the "Starter kit version" line). The pages to build come from the "In build scope" column of `brief.md`; update the ledger's "Pages in build scope" table when starting/finishing each page.

## 2. Port tokens (the single source)

```
npm run tokens:use -- <abs>/projects/<slug>/directions/<approved>/index.html
npm run tokens:verify -- <abs>/projects/<slug>/directions/<approved>/index.html   # MUST exit 0
```
The command extracts `<style id="tokens">` intact into `styles/tokens/tokens.css`; `tokens:verify` confirms the file matches the approved tokens (ignoring comments/whitespace) and is rerun at the start of every Critique round — a difference not in the ledger's Conflicts table makes that round fail. MUST NOT edit token values. If a problem (for example contrast) can only be fixed by changing a token → record it in "Conflicts with approved decisions" in the ledger, tell the user with options, and wait. The direction's `--x-*` tokens are kept.

Components use only `var(--…)` and the mixins in `styles/_mixins.scss`. No hardcoded colors or font sizes. Check: `npm run lint:tokens` MUST exit 0 (reports `file:line:col` on violations).

## 3. Build the page

- **Copy and images** come from `content.md`; evidence placeholders keep the "Needed from client: …" text (written in the site language, as in `content.md`). Images follow the image plan: no image yet → a placeholder frame art-directed like the direction (ratio, tone, description). MUST NOT use images from `research/shots/`.
- **Direction fidelity**: the hero and the first section of the main page MUST keep the approved direction's layout, typography and palette — open the direction image and compare directly. Every intentional deviation (for example switching from a 2-column hero to 1 column at 768 because the content is longer) MUST be recorded in the ledger under "Intentional deviations from direction" with the reason. Not recorded = a direction fidelity error at Critique.
- **Composition follows content**: choose each section's layout by its purpose and content (sequential steps → timeline/numbered; comparison → table; one big idea → full-bleed; FAQ → accordion…). Put `data-section="<name>"` and `data-composition="<type>"` (for example `split-media`, `card-grid-3`, `steps`, `table`, `accordion`, `full-bleed`, `list`) on every section. The same `data-composition` MUST NOT appear more than **2 times** on a page. Check on the rendered page (counting sections generated from `map`/reused components too), with the server running (section 5):
  ```
  npm run check:composition -- --base-url http://localhost:44NN --routes <route>   # exit 1: repeated > 2 times or a section missing data-composition
  ```
- **Components**: extract a reusable component when the same UI appears ≥2 times; use the existing Radix wrappers in `components/ui/` for dialog, menu, tabs, popover, select; style with SCSS modules.
- **Responsive**: design deliberately at 375, 768, 1440 (not just shrinking); no horizontal overflow; touch targets ≥ 44px on mobile; text and content keep a margin ≥ 12px at 375 — only deliberately edge-bleeding images/backgrounds get `data-bleed`.
- **375 first** (all tracks, lesson L-001; supplements the Responsive bullet above): 375 is where gates fail first — text margin < 12px, horizontal overflow, the primary CTA outside the first screen, horizontal scroll regions lacking a focusable element. Visually hidden text uses the starter's `visually-hidden` mixin (a hand-rolled sr-only without clip is still counted by the gate as touching the edge). After building each section, look at it at 375 (server running, 375 frame) before refining 1440; before moving to Critique, run the "375 first" step in section 5.
- The page's **primary CTA** gets `data-primary-cta` and MUST be within the first screen at 1440 and 375 (the `layout` gate checks).
- **Interaction**: every interactive element has hover, a visible `:focus-visible` (use `--color-focus`, `--focus-ring-width`), and `disabled` where appropriate (submit button while submitting, out of stock…).
- **Motion**: follow the direction's motion level; decorative animation is off under `prefers-reduced-motion: reduce` (globals already shorten durations; JS/rAF motion must check `matchMedia` itself). Content must not start at opacity 0 without a reduced-motion alternative.
- **Application states** (every state the brief lists): read `?state=` with `parseState` in `lib/states.ts` (add custom values if needed, for example `out-of-stock`, `submitting`, `success`), fake data in `lib/fixtures/`, the state's root element has `data-state="<state>"`. Every state can be opened without a backend. Marketing forms use this mechanism for error/success too.
- **Application screens (tables, forms, states)** — when the brief has data screens/forms:
  - **Long tables**: take `components/data-table/OrdersTable` as the **starting point** (it already has: a horizontal scroll region `role=region`, the loading/empty/error `data-state` branches) — swap columns/fixtures and **add yourself** what the starter lacks: sticky header, sticky identifier column, right-aligned numbers + `tabular-nums`, `aria-sort` + a sort button on the header, labelled row-select checkboxes (`data-shoot="row-select"`), `data-shoot="row"`/`"sort"` for shoot, full keyboard support (Tab to the scroll region/rows/buttons, Enter/Space to activate). ≥200 rows: pagination or virtual scrolling, no infinite rendering without a sticky header. At 375 the table scrolls horizontally **inside** a `role="region"` with `aria-label` and `tabIndex={0}`; the page must not overflow horizontally (the `overflow` gate).
  - **Forms**: inline errors on blur/submit (client) plus a server-style error branch from the fake data (for example the value `taken` → error); an error summary at the top of the form with links to the fields, focus moves into the summary; the submit button is disabled while submitting.
  - **Every state openable with fake data**: `parseState(searchParams.state, [...])` with the screen's state list (at minimum `default`, `loading`, `empty`, `error`, `many` for a list), data in `lib/fixtures/` (`many` ≥200 rows generated by a function, not pasted by hand — the starter's `ORDERS_MANY` is 240 rows), each state's root element has `data-state="<state>"`. Do not use timers to make a state appear, so shooting is stable; `loading` renders a static skeleton. Detail routes also have `loading`/`error`.
  - **`/__states`** is the starter's QA index (lists states, opens only when `STUDIO_QA_ROUTES=1`): add the site's new screens/states to it (links to each `?state=`) so QA can open them quickly; it does not go to production.
  - **Wire into the shoot config (section 4)** so critique shoots everything: each screen route has `"states": [...]` exactly equal to the set of states built (`assertState` is on by default, a missing `data-state` → `state-missing`); `captures` run in every state of the route so split the route by state when captures differ; an element to shoot interactively gets `data-shoot="<name>"` (`row`, `sort`, `row-select`, `filters-toggle`); a capture that clicks an element shown at only some viewports has `"viewports": [...]`.
- **Track pack checklist** (if the ledger has a pack): go through the "Mandatory UX checklist", mark each item as done or give the reason it does not apply (record in `site/BUILD-NOTES.md` — this file is not sent to the critic).
- Replace the sample kit page `app/page.tsx` with the real page; delete the `components/kit/` demo if unused. Keep `qa/`, `lib/states.ts`, `/__fixtures` (opens only when `STUDIO_QA_ROUTES=1`, 404 in production). The `/__states` route uses `components/data-table/OrdersTable` and `lib/fixtures/orders.ts`: **keep all three together**, or if the site does not need the sample table, delete `app/%5F%5Fstates/` **at the same time** as `components/data-table/` and `lib/fixtures/orders.ts`, then remove the `/__states` route from `qa/shoot.config.json` and `qa/gates.config.json`. Do not delete half (the build will fail).

## 4. QA configuration for Critique

Update `qa/shoot.config.json` and `qa/gates.config.json` for the real pages:
- `routes`: every page built; `sections: "[data-section]"`; `interactions` hover + focus for the primary CTA (put `data-shoot="<name>"` on the CTA); `states` for every state the brief lists.
- Add the track pack's "Extra captures" section (if any) using exactly the config keys the pack names (`"viewport": true`, `"captures": [{ "name", "scrollY", "click" }]`, `interactions[].scrollY`, `states`) — see the Shoot section of `studio-starter/README.md`.
- `qa/gates.config.json`: keep the `layout` default (12px margin at 375; primary CTA via `data-primary-cta`); set `layout.primaryCta` only when all routes share the same selector.
- `baseUrl`: `http://localhost:44NN` (the port you will run on).

## 5. Checks before moving to Critique

```
npm run tokens:verify -- <abs>/projects/<slug>/directions/<approved>/index.html
npm run lint:tokens && npm run build && npm run typecheck   # build first: regenerates .next/types after deleting /__states, avoids TS2307 from stale types
STUDIO_QA_ROUTES=1 node node_modules/next/dist/bin/next start -p 44NN   # background; do not use `npx next start`
npm run check:composition -- --base-url http://localhost:44NN --routes <route>
```
**375 first** (L-001): with the server running, shoot 375 alone then run a quick gate; fix all 375 errors before checking 768/1440:
```
npm run shoot -- --out $TMPDIR/smoke-375 --viewports 375   # no --strict: a capture/interaction whose "viewports" excludes 375 is counted as a "share no width" issue when only 375 is shot
npm run gates -- --no-lighthouse --allow-partial --out $TMPDIR/gates-375.json   # every gate except Lighthouse, at every configured viewport; read the 375 entries first: layout (12px margin, CTA @375), overflow @375, axe/contrast @375
```
Read shoot's summary line (or `manifest.json`): `summary.failures` MUST = 0 (without `--strict`, shoot still exits 0 on `state-missing`/`http-error`). Open the 375 images (every state) and check margins, horizontal overflow, the CTA within the first screen.

Quickly open each route and state (curl or `npm run shoot -- --out $TMPDIR/smoke --strict`; use the config, not `--routes` since it drops `states`/`captures`) to make sure every route returns 200 and `data-state` is correct. Shut the server down when done. Any command fails → fix, do not move on.

## 6. Hand-off (when the last page has passed Critique and Gate C is approved)

`site/README.md` is written in the client's language (default English if the ledger does not say), and contains: run dev / build / start; the directory structure; **tokens** (the file `styles/tokens/tokens.css`, token groups, how to change theme with `tokens:use`, the no-hardcoding rule + `lint:tokens`); **components** (a list of main components and where they are used); application states and how to open them (`?state=`); images that are still placeholders and content still needed from the client; the **latest gate report**: copy the latest `qa/iter-NN/gates.json` to `site/qa-report/gates.json` and summarize PASS/FAIL of each gate in the README. The hand-off report MUST be a version where every gate passes; if not passing, do not mark it handed off. After hand-off, `/design` runs section 5b (propose at most 3 anonymized lessons into `design-knowledge/lessons/candidates.md`); build does not write lessons itself and does not put lessons in the client's README.

## 7. Finishing

Ledger: which page Build is done for, intentional deviations, conflicts (if any), `Current step` = Critique. Do not run Gate C yourself.
