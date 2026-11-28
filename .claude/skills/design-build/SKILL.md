---
name: design-build
description: Build step of /design — scaffolds projects/<slug>/site/ from studio-starter, ports the approved direction's tokens, builds pages with direction fidelity and composition that follows content, responsive 375/768/1440, hover/focus/disabled, reduced-motion, application states with fake data, and a hand-off README. Use after Content, and for the remaining pages after Gate C.
---

Input: slug, and the mode: **first page** (sections 1–5: scaffold, shared layer, the first P0 page), **remaining pages** (section 6, only after Gate C is `approved`), or **hand-off** (section 7). Do not read other projects. Every step here follows the Step contract in `.claude/commands/design.md` (Build verify = `lint:tokens` + `build`/`typecheck`; Hand-off verify = `verify -- handoff`; at most 2 fix rounds, the 3rd failure → `waiting for user`; never relax a check). Gate failures are not a Build failure: they belong to Critique.

Read: `ledger.md` (approved direction, intentional deviations, conflicts), `brief.md` (page inventory, states), `content.md` (copy, image plan), `directions/<approved>/index.html` + `direction.md` + the images `directions/shots/<approved>-index.html/`, the track pack in the ledger if any (Mandatory UX checklist), `studio-starter/README.md`.

Paths: `S=<abs>/projects/<slug>/site`, `Q=<abs>/projects/<slug>/qa`, `D=<abs>/projects/<slug>/directions/<approved>/index.html` (same as `design-critique`). Run commands in `$S` unless a command says it runs from the studio repo root. Bash needs `dangerouslyDisableSandbox: true` for: Chromium/Playwright (shoot, gates, check:composition), `npm ci` (network), `git init`/`git commit` in `site/` (the sandbox blocks copying git's template hooks). Servers use only ports **4400–4499**; shut down the server you opened when done with `kill $(lsof -tiTCP:44NN -sTCP:LISTEN)` — the process is renamed `next-server` so `pkill -f "next start"` does not catch it.

## 1. Scaffold (first time only — skip if `site/package.json` already exists)

```
rsync -a --exclude node_modules --exclude .next --exclude 'qa/output' --exclude 'qa/iter-*' --exclude test-results \
  studio-starter/ projects/<slug>/site/
cd projects/<slug>/site
# Client sites never ship the starter's fake-sample demo: its S1–S6 would reach gates.ts (meta.samples) and break verify -- handoff
rm -rf 'app/%5F%5Ffixtures/sample-badge'
# Site language (the ledger's "Site language"): SITE_LANG is SampleBadge's default label language ('en' | 'vi'); keep <html lang> in app/layout.tsx the same
sed -i.bak "s/SITE_LANG: SampleLang = '[a-z]*'/SITE_LANG: SampleLang = '<en|vi>'/" lib/site.ts && rm lib/site.ts.bak
# a language not in SAMPLE_LABELS (components/shared/SampleBadge.tsx): add its label there now (shared layer, before it is locked)
# (also set <html lang="…"> in app/layout.tsx here, at scaffold, before the layout is locked)
# Reuse the starter's node_modules when the lock is identical (fast, no network needed); different → npm ci
if cmp -s package-lock.json ../../../studio-starter/package-lock.json && [ -d ../../../studio-starter/node_modules ]; then
  cp -Rc ../../../studio-starter/node_modules ./node_modules 2>/dev/null || cp -R ../../../studio-starter/node_modules ./node_modules
else npm ci; fi
npm run build
git init -q && git add -A && git commit -qm "scaffold from studio-starter"   # the site's own repo (projects/ is not in the studio repo)
```
(`cp -c` uses an APFS clone on macOS — takes almost no disk space; the starter's `.gitignore` already excludes `node_modules`.)
Check `grep -n "SITE_LANG:" lib/site.ts` shows the site language and `ls app/%5F%5Ffixtures` no longer lists `sample-badge` (the other `__fixtures` stay). The build MUST succeed **before adding any page**. Error → fix the environment, do not continue. Record the starter version (`version` in `package.json`) in the ledger (the "Starter kit version" line). The pages to build come from the "In build scope" column of `brief.md`; update the ledger's "Pages in build scope" table when starting/finishing each page.

**Shared layer + page 1 first, by ONE agent** (the lead, or a single `page-builder` — never several): after porting tokens (section 2) build the shared layer (tokens, `app/layout.tsx`, header/footer with links to **every** in-scope route, `components/shared/**` including `SampleBadge`, anything several pages will reuse) together with the first page (the first P0 page). When it is done the shared layer is **locked**: write the "Locked shared files" section of the ledger — `site/styles/tokens/**`, `site/app/layout.tsx`, `site/components/shared/**` (incl. `SampleBadge`: page-builders import it, never edit it), plus any other shared path this project added (for example `site/lib/states.ts`, `site/qa/*.json`). Only the lead changes a locked file afterwards, and writes the change in the ledger Decision log.

## 2. Port tokens (the single source)

```
npm run tokens:use -- $D
npm run tokens:verify -- $D   # MUST exit 0
```
The command extracts `<style id="tokens">` intact into `styles/tokens/tokens.css`; `tokens:verify` confirms the file matches the approved tokens (ignoring comments/whitespace) and is rerun at the start of every Critique round — a difference not in the ledger's Conflicts table makes that round fail. MUST NOT edit token values. If a problem (for example contrast) can only be fixed by changing a token → record it in "Conflicts with approved decisions" in the ledger, tell the user with options, and wait. The direction's `--x-*` tokens are kept.

Components use only `var(--…)` and the mixins in `styles/_mixins.scss`. No hardcoded colors or font sizes. Check: `npm run lint:tokens` MUST exit 0 (reports `file:line:col` on violations).

## 3. Build the page

- **Copy and images** come from `content.md`; evidence placeholders keep the "Needed from client: …" text (written in the site language, as in `content.md`). Images follow the image plan: no image yet → a placeholder frame art-directed like the direction (ratio, tone, description). MUST NOT use images from `research/shots/`.
- **Sample values** (design-content section 4): every `"value" [SAMPLE Sx]` in `content.md` renders as `<SampleBadge id="Sx">value</SampleBadge>` (always a literal `id="S1"`; a computed id is not allowed because the grep below and the gates must see it; `lang` comes from `SITE_LANG`, or pass it explicitly), which gives `data-sample="Sx"` + the visible "Sample"/"Mẫu" label. Never strip the marker or write a sample value without it. Values in attributes (`alt`, `placeholder`, `aria-label`, option text) cannot be wrapped: avoid sample values there, or put `data-sample="Sx"` on the nearest element that carries a visible label. `[Needed from client: …]` and `[Policy text needed from client: …]` placeholders stay visible placeholders (they are not samples). Self-check from `projects/<slug>/` (the two lists must be identical; the ids of the fixtures are gone because the demo was deleted):
  ```
  grep -oE '\[SAMPLE S[0-9]+\]' content.md | grep -oE 'S[0-9]+' | sort -u > $TMPDIR/ids-content.txt
  grep -rhoE '(id|data-sample)=("S[0-9]+"|\{"S[0-9]+"\}|\{'"'"'S[0-9]+'"'"'\})' site/app site/components site/lib | grep -oE 'S[0-9]+' | sort -u > $TMPDIR/ids-site.txt
  diff $TMPDIR/ids-content.txt $TMPDIR/ids-site.txt && echo sample ids match
  ```
  (After the first page the site list only holds the ids used so far; after the remaining pages and at hand-off it must equal the content list. `verify -- handoff` re-checks it on the rendered DOM.)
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

Build's verify (Step contract) is: `lint:tokens` + `build` + `typecheck`, MUST all exit 0 (a failure → fix, count a fix round). The 375-first smoke below is a quality aid for the builder; a gate failing in a smoke or in Critique is handled by Critique's own loop, not as a Build fix attempt.

```
npm run tokens:verify -- $D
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

Quality aid only: the smoke commands write to `$TMPDIR`; the gates of record are Critique's.

## 6. Remaining pages (parallel) — only after Gate C `approved`

Precondition: Gate C is `approved` (the user's explicit approval). **Never** start this while Gate C is `pending`, not even to get ahead; Gate C `skipped` (1 page in scope) → there are no remaining pages, mark the row `skipped`, go to section 7. The pages come from the ledger's "Pages in build scope" table (minus page 1).

0. **Commit the lead's own edits first**: any change the lead made since the last commit (qa configs, locked-file fixes) is committed (`git -C projects/<slug>/site add -A && git -C projects/<slug>/site commit -qm "lead edits" --allow-empty`) so the ownership check never flags lead edits.
1. **One `page-builder` per page** (a page and its detail routes may share one builder only when the brief says they are one page). For each builder write the **allowed paths** list: `site/app/<route>/` and `site/components/<route>/` (plus `site/lib/fixtures/<route>/`, a new directory, when the page has application states with fake data). The root route `/` has no `app/<route>/` directory: its allowed paths are the exact files `site/app/page.tsx` and `site/app/page.module.scss` (plus any other files it directly needs, listed explicitly) and `site/components/home/` (page slug `home`). Nothing else: tokens, `app/layout.tsx`, `components/shared/**`, `lib/states.ts`, `qa/*.json` are locked and lead-only.
2. **Snapshot** the site repo so the check below is exact: `git -C projects/<slug>/site add -A && git -C projects/<slug>/site commit -qm "pre-fan-out" --allow-empty` (`site/` is its own git repo, created at scaffold — `projects/` is git-ignored in the studio repo, so always use `git -C projects/<slug>/site`, never the studio repo; Bash `dangerouslyDisableSandbox: true` for git here).
3. **Fan out in ONE message**: one `page-builder` call per page, all at once (never one by one). Each prompt contains: slug and absolute repo path, the route(s) it owns, the content of **its pages only** (copied from `content.md`, with the `[SAMPLE Sx]` markers and the sample table rows it uses), the approved direction (`directions/<x>/direction.md`, `index.html`, the shots), the brief rules for its pages (priority, primary action, states, track pack checklist) and the **exact allowed paths**. Builders never call agents, never build/start servers, never write `ledger.md`.
4. **Ownership check** after all builders return (before building anything): from the studio repo root run
   ```
   git -C projects/<slug>/site status --porcelain --untracked-files=all
   ```
   (covers modified, deleted and untracked files; the baseline is the `pre-fan-out` commit, so it is exact without timestamps). `git status` prints paths relative to `site/`: compare them with the `site/` prefix removed from the allowed paths (and use the same relative path in `checkout`). Every path in the output MUST start with one of the builders' allowed paths, and a path under builder X's directories MUST be in X's returned file list (and X's list MUST stay inside X's allowed paths). Any other path — tokens, `layout.tsx`, `components/shared/**`, another builder's directory, `qa/`, `package.json`, `lib/states.ts`… — is a **violation**: reject that builder's result, undo only the violating paths (`git -C projects/<slug>/site checkout -- <path relative to site/>`; `rm` an untracked one), and re-assign that builder with the exact violation list; this counts as a fix round for that page (Step contract; the 3rd failure → `waiting for user`). A builder that reports it needs a shared change: the lead makes it itself in the locked layer (ledger Decision log), then re-runs the affected builders. Accepted results: `git -C projects/<slug>/site add -A && git -C projects/<slug>/site commit -qm "remaining pages"`.
5. **Verify**: section 5 checks (`lint:tokens`, `build`, `typecheck`) once for the whole site. Then the lead adds every new page to `qa/shoot.config.json` and `qa/gates.config.json` (section 4; locked file, lead only), **commits those edits** (`git -C projects/<slug>/site add -A && git -C projects/<slug>/site commit -qm "qa configs"`) before any later fan-out, and writes each page's row in the ledger (Build done).
6. Then run `design-critique` for the remaining pages (its §1 reuses the build just made when no source changed since, so there is no second back-to-back `next build`): one build + one server for all of them, shots/gates per page sequentially, one `design-critic` per page in parallel (see that skill).

## 7. Hand-off (every page in scope has passed Critique; Gate C is `approved` or `skipped` — with 1 page the hand-off view is the approval of that page)

Run in `$S` (browser commands need `dangerouslyDisableSandbox: true`, plus `STUDIO_QA_CHANNEL=chrome` in front when Playwright's bundled Chromium is missing). Steps, in this order:

1. **`site/README.md`**, written in the client's language (default English if the ledger does not say). It **opens with the sample table as its FIRST `##` section** — the heading is `## Sample values to replace` (English) or `## Giá trị mẫu cần thay` (Vietnamese); `verify -- handoff` only accepts a first `##` heading matching `sample values|giá trị mẫu`, so nothing (no other `##`) may come before it (the `#` title and an intro line are fine). The table has an `ID` column (header exactly `ID`) and a `Value` column, plus Location (page · section) and Real source needed (what the client must supply), with **the same ids as `content.md`** and the ledger's sample table, one row per value still on the site (the row count equals the number of distinct `data-sample` ids in the code). No samples → one row whose ID cell is `none`. A mismatch is fixed on the site (wrap the missing value with `SampleBadge`), not by editing the table; only a row for a value deliberately removed from the site is deleted (note it in the ledger Sample values Status). Then the other sections: run dev / build / start; the directory structure; **tokens** (`styles/tokens/tokens.css`, token groups, changing theme with `tokens:use`, the no-hardcoding rule + `lint:tokens`); **components** (main components and where they are used; how to remove a `SampleBadge` once the real value arrives); application states and how to open them (`?state=`); images that are still placeholders and content still needed from the client; the **final gate report** (step 3, summarised as PASS/FAIL per gate).
2. **Final full gates on every page**, so each page's last `gates.json` has `meta.samples`, `pass: true` and `complete: true`: `npm run tokens:verify`, `npm run lint:tokens && npm run build`, then ONE server (`node node_modules/next/dist/bin/next start -p 44NN`, background; `STUDIO_QA_ROUTES=1` only if a gated route needs it), and for each page sequentially, with `NN` = the largest `qa/iter-*` number + 1 shared by all pages of this final run (page slug rule in `design-critique` section 0):
   ```
   mkdir -p $Q/iter-NN/<page>
   npm run gates -- --base-url http://localhost:44NN --routes "<the page route and every ?state= URL of it in qa/gates.config.json, comma-joined, quoted>" --out $Q/iter-NN/<page>/gates.json
   ```
   Full run: no `--only`, `--no-lighthouse`, `--allow-partial`. All `?state=` URLs of the page are included so that a sample value shown only in one state is seen (`meta.samples`). Stop the server. A page that fails here → handle as a Critique failure for that page (`design-critique`, rounds counted per page), not by editing a threshold.
3. **Copy the final gates** to the client report: `mkdir -p qa-report/<page> && cp $Q/iter-NN/<page>/gates.json qa-report/<page>/gates.json` (from `$S`, so the copy lands in `site/qa-report/<page>/gates.json`) for every page (`verify -- handoff` accepts `site/qa-report/gates.json` or this per-page layout; use the per-page layout so each page keeps its own file). The hand-off report MUST be a version where every gate passes; if not passing, do not mark it handed off.
4. **Verify**: `npm --prefix studio-starter run verify -- handoff --project projects/<slug>` (run from the studio repo root; add `STUDIO_QA_CHANNEL=chrome` only if a browser rule needs it). It checks the README's opening sample table, that the union of `meta.samples` ids over each page's final gates.json equals the table's ids, that every page's latest `qa/iter-NN/<page>/gates.json` is passing and complete, and the `qa-report` copies. Failure → Step contract: re-assign with the exact failure list (README table wrong → fix the table or the site; `no meta.samples` → rerun step 2; a page fails → Critique), the lead increments Fix attempts for Hand-off in the ledger, at most 2 fix rounds, the 3rd → Hand-off `waiting for user`. Never relax a check. **Accepted-with-note failures:** if a page's failing gate was accepted by the user ("Decision at Critique" in `.claude/commands/design.md`), its final `gates.json` still fails, so `verify -- handoff` cannot pass: set Hand-off `waiting for user`, cite that accepted decision (Decision log row) and the failing gate, and ask; never edit a `gates.json` result.
5. **After hand-off**: `/design` runs section 5b (propose at most 3 anonymized lessons into `design-knowledge/lessons/candidates.md`) and then asks the user whether to deploy a preview; build does not write lessons, does not put lessons in the client's README, and **does not deploy**.

## 8. Finishing

Ledger (lead only): first page → which page Build is done for, intentional deviations, conflicts (if any), "Locked shared files", `Current step` = Critique; remaining pages → each page's Build status; hand-off → Hand-off `done` with the verify result. Do not run Gate C yourself.
