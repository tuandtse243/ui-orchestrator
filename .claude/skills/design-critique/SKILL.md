---
name: design-critique
description: Critique step of /design — each round builds once and starts ONE server for every page in the round, takes systematic screenshots + runs all gates per page, has the tester turn gates.json into fixes.md, calls one design-critic per page in parallel with exactly the permitted inputs, filters out issues lacking evidence, fixes and reruns; a page stops when every gate passes, no high issues remain and the paired comparison is no worse; at most 3 rounds per page (counted separately), then reports to the user. Screenshots and gates are stored in projects/<slug>/qa/iter-NN/<page>/ (NN numbered globally).
---

Input: slug, and the page(s) just built: page 1 alone (right after the first Build), or all remaining pages together (after Gate C `approved`, never while it is `pending`), or a page the user granted extra rounds. Precondition: `site/` builds. Do not read other projects. Critique has its own loop (at most 3 rounds per page); gate failures are handled here, not by the Step contract's 2-fix-round rule in `.claude/commands/design.md`.

Read: `ledger.md` (profile, track pack — if the ledger says "none" but the profile's pack file now exists with a matching `applies_when`, load it and record it in the ledger per `/design` section 3 step 1b; approved direction, the "Critique per page" table, intentional deviations, conflicts), `site/qa/shoot.config.json`, `site/qa/gates.config.json`.

Paths: `S=<abs>/projects/<slug>/site`, `Q=<abs>/projects/<slug>/qa`, `D=<abs>/projects/<slug>/directions/<approved>/index.html`. Run commands in `$S`. Chromium needs Bash `dangerouslyDisableSandbox: true`; when Playwright's bundled Chromium is missing, prefix every browser command (`shoot`, `gates`, `check:composition`) with `STUDIO_QA_CHANNEL=chrome`. Ports 4400–4499; **one** server per round (never `next dev`: EMFILE on this machine); shut it down when the round's shots and gates are done.

**Page slug `<page>`** (the directory name under `qa/iter-NN/`): the route path without leading/trailing `/`, `/` → `-`, lowercase, `[`/`]` removed; the root route `/` is `home`. Examples: `/` → `home`, `/pricing` → `pricing`, `/blog/post` → `blog-post`, `/orders/[id]` → `orders-id`. Two routes giving the same slug → append `-2`. The ledger's "Critique per page" / "Pages in build scope" tables key rows by the route in their `Page (route)` column; the slug is only the directory name.

## 0. Round preparation

- **Pages of this round:** every requested page whose round count is below 3 (plus the extra rounds the user granted) and that has not passed yet. A page that already passed, or ran out of rounds, is not part of the round. No page left → go to section 6/7.
- **Global iter number:** `NN` = the largest number in `$Q/iter-*` + 1 (01 if none exist); **one `NN` for the whole round**, shared by its pages; each page writes only under `$Q/iter-NN/<page>/`. An iter directory is never overwritten (create `$Q/iter-NN/<page>/` fresh; if it exists, take a new `NN`), never use `--force`. A page's round count and its "Last iter" are recorded per page (section 5), so the same `NN` may appear for several pages and `NN` may skip a page.
- **Per-page limit:** read each page's row in the "Critique per page" table. Count ≥ 3 (plus any extra rounds the user has granted) → that page does not run, it is handled by section 6. The limit is counted per page: a page's rounds are never added to another page's.
- **Previous round** = the page's own "Last iter" (`$Q/iter-MM/<page>/`), not `iter-(NN-1)`. A page's rounds run strictly one after another (round 2 starts only after round 1's fixes).
- **Each page's shoot config MUST cover that page:** full-page 1440/768/375, each section (`[data-section]`), hover + focus of the main interactions, **every application state in the brief**, and the "Extra captures" section of the loaded track pack (if any). Missing → add to the config before shooting. The pack's "Extra captures" section is **mandatory**, not a suggestion: check it line by line against the config (for example the dashboard pack requires all of `default/loading/empty/error/many`); for any missing line, add the corresponding key, do not skip it. Config rules: `captures` run in **every** state of the route (need captures for only one state → split the route by state); a capture that clicks an element hidden at some viewports → add `"viewports": [...]` to that capture (otherwise `--strict` fails).
- **Per-page shoot config:** create `$Q/shoot-<page>.json` (absolute path, directly in `$Q`, outside the `iter-*` directories, keep it for auditing) as a copy of `qa/shoot.config.json` keeping only this page's route(s) (keep `states`, `captures`, `interactions` unchanged); shoot with `--config`. MUST NOT use `shoot --routes` — it replaces the config and so **drops** `states`/`captures`/`interactions`. (`gates` and `check:composition` use `--routes`.)
- **A page's gate targets** = its path plus every `?state=` URL of that route listed in `qa/gates.config.json` (so a sample value or state shown only at `?state=` is gated and recorded in `meta.samples`).

## 1. One build, one server, then shots and gates per page (all of it, no partial runs)

Once per round (not per page):
```
npm run tokens:verify -- $D
npm run lint:tokens && npm run build   # skip `build` when design-build §6 just built these exact sources and nothing changed since
STUDIO_QA_ROUTES=1 node node_modules/next/dist/bin/next start -p 44NN        # ONE server, background; do not use `npx next start`
```
Then for **each page of the round, one after another, against that same server** (`<page>` = the slug, `ROUTES` = the page's gate targets, comma-joined and **quoted** because `?` is a glob character in zsh):
```
mkdir -p $Q/iter-NN/<page>
npm run shoot -- --config $Q/shoot-<page>.json --out $Q/iter-NN/<page> --base-url http://localhost:44NN --strict
npm run check:composition -- --base-url http://localhost:44NN --routes <route> --out $Q/iter-NN/<page>/composition.json
cp styles/tokens/tokens.css $Q/iter-NN/<page>/approved-tokens.css   # matches approved tokens (tokens:verify) → input for the critic
npm run gates -- --base-url http://localhost:44NN --routes "ROUTES" --out $Q/iter-NN/<page>/gates.json
```
(`shoot --out DIR` writes into exactly that directory with no overwrite check, so `mkdir` it first and never reuse an existing one; `--iter` would put the shots in `iter-NN/` itself, not in a page subdirectory, so this skill does not use it.) Do **not** start one server per page, and never run two shoot/gates commands at the same time.
- **`tokens:verify` differs** (approved tokens were changed): if the difference is **not** in the ledger's "Conflicts with approved decisions" table with a status where the user has agreed → the round **fails** for every page of it immediately: record it in `$Q/report.md`, restore the tokens with `npm run tokens:use -- $D` (or tell the user if the change was intentional), do not shoot, do not call the critics.
- A `lint:tokens` error is a build error (hardcoded value) — fix it before shooting.
- `check:composition` fails (same composition > 2 times, or a section missing `data-composition`) → a medium-level issue for that page, criterion `composition`, put it straight into that page's `triage.md` with `composition.json` + the section screenshot as evidence.
- Gates run **in full** (axe, contrast, focus-visible, overflow, reduced-motion, layout, Lighthouse) for every page, so each page's `gates.json` is `complete: true` — the hand-off needs a complete final `gates.json` per page. MUST NOT use `--only`, `--no-lighthouse`, `--allow-partial`; MUST NOT loosen `budget`, `failImpacts`, `layout.minGutter`, add `axe.exclude`, put `data-bleed` on content that does not genuinely bleed to the edge, or drop the page's routes to get past a gate. The `layout` gate needs the page's primary CTA to have `data-primary-cta` (missing → tell build to add it). With `--routes`, Lighthouse runs on every `?state=` URL of the page (not only the config's `lighthouse.routes`): this is stricter and slower, and we accept it knowingly so each state is performance-checked; narrowing it means editing `lighthouse.routes` in `qa/gates.config.json` and using `--config` instead of `--routes`, which is a decision for the lead to record in the ledger, never a way to get past a failing gate. `gates.json` also records `meta.samples` (distinct `data-sample` ids per URL) for the hand-off; it never affects a gate.
- Shut the server down after the **last page's** shots + gates are done: `kill $(lsof -tiTCP:44NN -sTCP:LISTEN)` (Bash `dangerouslyDisableSandbox: true`; the process is renamed `next-server` so `pkill -f "next start"` may not catch it). A later round starts a new build and a new server.

## 1b. `tester` turns each `gates.json` into `fixes.md`

After the shots and gates of all pages exist, call the `tester` agent (haiku) once per page, all in ONE message. Each prompt contains only the absolute path of that page's `gates.json` and the output path `$Q/iter-NN/<page>/fixes.md`. The tester summarises; it never changes a gate's pass/fail and writes only `fixes.md` (a failing contrast gate → one line per failing element with page, viewport, element, measured ratio and threshold). The fixes are assigned (section 5) only after `fixes.md` exists; a page whose gates all pass gets `All gates pass.`. `fixes.md` is not a critic input.

## 2. Calling the critics (independent context, one per page, in parallel)

Call the Agent tool with `subagent_type: design-critic` (opus) **once per page, all calls in ONE message** (the critics run at the same time; never one by one). Each critic receives only its own page's directory, so it never sees another page's screenshots or gates. Each prompt contains **only** absolute paths to:
1. `$Q/iter-NN/<page>/` (screenshots + `manifest.json`), `$Q/iter-NN/<page>/gates.json`, `$Q/iter-NN/<page>/composition.json`
2. `brief.md`
3. `directions/<approved>/direction.md`, the screenshot directory `directions/shots/<approved>-index.html/`, and `$Q/iter-NN/<page>/approved-tokens.css`
4. the profile id (from the ledger) + `design-knowledge/rubric-profiles.yaml`
5. the previous round's directory **of the same page** (`$Q/iter-MM/<page>/`, if any); the baseline `benchmark/baseline/<brief>/shots/` only when running a benchmark
6. `design-knowledge/anti-patterns.md`
7. the loaded track pack (if the ledger records one)
8. from the ledger, **only the columns** `Location`, `How it differs`, `Does the user know?` of the "Intentional deviations from direction" table (do NOT copy the `Reason` column), and the "Conflicts with approved decisions" table
9. the output file `$Q/iter-NN/<page>/critique.md`

MUST NOT include: conversation history, your summary of the design, the builder's reasoning, `BUILD-NOTES.md`, `content.md`, source code, `fixes.md`, another page's files, remarks like "this round fixed X". Save each prompt exactly as sent to `$Q/iter-NN/<page>/critic-input.md` so it can be audited.

## 3. Filter issues → `$Q/iter-NN/<page>/triage.md` (per page)

An issue may be **rejected** only when:
- one of the required fields is missing: location (page · section · viewport), screenshot, severity, rubric criterion, concrete fix (for example "hierarchy is weak" with no location/screenshot); or
- the screenshot path does not exist under `$Q/` or `directions/shots/`. (A path under another page's directory is also not evidence for this page.)
A rejected issue is recorded in the section "Rejected: missing evidence" together with the missing field.

**Fact check:** every claim an issue makes about the palette, fonts, type scale or tokens (for example "white is not in the palette") MUST be checked against `$Q/iter-NN/<page>/approved-tokens.css`. A wrong claim (for example `#fff` is exactly `--color-surface`) → the issue is marked **"rejected — factually wrong"** with the evidence (the token line quoted verbatim) in `triage.md` and in `$Q/report.md` under "Rejected issues"; do not delete it silently, do not fix it as that issue says. The rest of the issue (if it has a point independent of the wrong claim) is kept.

MUST NOT reject or downgrade an issue that has sufficient evidence because you disagree. An issue you believe is wrong → keep it in the fix list with the label "disputed" and record it in `$Q/report.md` under "Disputed issues" (the issue, the screenshot, why you disagree) so the **user** decides; a disputed high issue still counts as "a high issue remains" in section 4.

An issue that belongs to "Conflicts with approved decisions" → do not fix; move it to the ledger's Conflicts section, tell the user with options, and wait.

## 4. Stop conditions

A page's round **passes** when all five hold (judged per page; a page that passes leaves the loop even if other pages continue):
1. `tokens:verify` matches (or the difference was agreed by the user in the Conflicts table);
2. the page's `gates.json` has `"pass": true` and `"complete": true` (all 7 gates incl. Lighthouse — the hand-off requires this);
3. no high issues remain (including disputed high issues);
4. paired comparison with the same page's previous round: no criterion is "worse". (A page's first round: consider only 1–3 and 5);
5. **sufficient evidence per the pack**: every state and capture that the loaded track pack's "Extra captures" section requires (and every state in the brief) is in `$Q/iter-NN/<page>/manifest.json` — all three viewports (except captures with an intentional `viewports`), no `state-missing` job, no shoot `issues`. Self-check against the manifest before calling the critic; missing → fix the config/build and shoot a new round, do not call the critic with an incomplete set of screenshots. If the critic still reports missing items (issue `Screenshot: manifest.json`), the round does not pass even if no other issue remains.

Do not use an absolute score to decide on stopping. Passed → section 7.

## 5. Fix and repeat

- Fix per the page's `triage.md` and `fixes.md`: all high issues, then medium; low if cheap. Do not change tokens, direction or the approved scope. Assign the fixes to the lead or to a `page-builder` **with the allowed-paths list of that page** (`site/app/<route>/`, `site/components/<route>/`, `site/lib/fixtures/<route>/` when it has fixtures; for the root route `/` the exact files `site/app/page.tsx`, `site/app/page.module.scss` and `site/components/home/`, as in `design-build` §6); a fix that needs a locked shared file (`site/styles/tokens/**`, `site/app/layout.tsx`, `site/components/shared/**`, see the ledger "Locked shared files") is made by the lead only, and never touches tokens. Before fanning out fix builders, commit a snapshot (the lead's own edits included): `git -C projects/<slug>/site add -A && git -C projects/<slug>/site commit -qm "pre-fan-out" --allow-empty`. Page-builders for different pages may run in parallel in one message; after they return, run the ownership check of `design-build` section 6 step 4 (`git -C $S status --porcelain --untracked-files=all` from the studio repo root, paths relative to `site/`, against each builder's allowed paths) before building.
- **Regression**: a criterion "worse" than the previous round → identify the change that caused it (diff in `site/`'s git repo), revert that change; if reverting breaks a necessary fix → tell the user the two options, and wait.
- After fixing: `cd $S && git add -A && git commit -qm "critique iter-NN fixes"`. Record in the ledger's "Critique per page" table, **one row per page**: that page's round count +1 (rounds are counted per page, not per iter number), first iter (if this is its first round), last iter = NN, result (gate pass/fail, number of high/medium issues remaining). The pages that did not pass go back to section 0 for their next round (new `NN`, new build, new server); passed pages stay out.

## 6. Out of rounds without passing

For every page that ran out of rounds (the other pages continue or finish normally): stop that page. MUST NOT lower the standard (do not change gate thresholds, do not downgrade issues, do not drop screenshots/states from the config). Write into `$Q/report.md` and present to the user: gates still failing (screenshot + details), remaining high issues and disputed issues (screenshot + location + proposed fix), criteria that got worse; ask for a decision: accept with a note, grant more rounds (say how many), or change an approved decision. Set the ledger Critique = `pending` on the user (`waiting for user`; "Decision at Critique" in `.claude/commands/design.md`). Do not present Gate C yourself. `/design` handles the answer ("Decision at Critique").

## 7. Report and Gate C package

- `$Q/report.md` (internal): one line per page per round — page, iter, tokens:verify, gate pass/fail, composition, issue counts by severity, paired comparison, main changes, representative screenshots; the "Disputed issues" section.
- After **page 1** passes: build scope = 1 page → Gate C is `skipped` (no `gate-c.md`; set Remaining pages `skipped`) and `/design` goes to Hand-off, whose view is the approval of that page. Scope ≥ 2 pages → Gate C is presented (`pending`) and `/design` stops: **nothing for the remaining pages starts** until the user approves. `gate-c.md` is written only in this case:
- First page (scope ≥ 2) → `gate-c.md` (sent to the client, in the client's language, no machine paths, no AP/profile/critic): the finished page; the 1440 and 375 screenshots attached; a preview link if any (Vercel — only if the user has authenticated); quality checked (accessibility, mobile display, speed — in plain words); limitations the user accepted (if any); content/images still awaiting the client; questions the client needs to answer.
- Ledger: the "Critique per page" table (result: passed), the "Pages in build scope" table (Critique done), **Benchmark metrics** (cumulative critique round count, final gate results). First page, scope ≥ 2 → `Current step` = Gate C; `/design` presents Gate C and stops. First page, scope = 1 → Gate C `skipped`, `Current step` = Hand-off. Remaining pages → when every page of the round has passed (or been decided by the user) `Current step` = Hand-off; a page that ran out of rounds keeps Critique `pending` for it.
