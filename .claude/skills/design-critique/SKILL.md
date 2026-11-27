---
name: design-critique
description: Critique step of /design — each round takes systematic screenshots + runs all gates, calls the design-critic subagent with exactly the permitted inputs, filters out issues lacking evidence, fixes and reruns; stops when every gate passes, no high issues remain and the paired comparison is no worse; at most 3 rounds per page, then reports to the user. Screenshots are stored in projects/<slug>/qa/iter-NN/ (numbered globally).
---

Input: slug, the page (route) just built. Precondition: `site/` builds. Do not read other projects.

Read: `ledger.md` (profile, track pack — if the ledger says "none" but the profile's pack file now exists with a matching `applies_when`, load it and record it in the ledger per `/design` section 3 step 1b; approved direction, the "Critique per page" table, intentional deviations, conflicts), `site/qa/shoot.config.json`, `site/qa/gates.config.json`.

Paths: `S=<abs>/projects/<slug>/site`, `Q=<abs>/projects/<slug>/qa`, `D=<abs>/projects/<slug>/directions/<approved>/index.html`. Run commands in `$S`. Chromium needs Bash `dangerouslyDisableSandbox: true`. Ports 4400–4499; shut the server down when the round is done.

## 0. Round preparation

- **Global iter number:** `NN` = the largest number in `$Q/iter-*` + 1 (01 if none exist). An iter directory is never overwritten, never use `--force` — even when switching to a different page.
- **Per-page limit:** read the page's row in the "Critique per page" table. The page's round count ≥ 3 (plus any extra rounds the user has granted) → do not run, go to section 6.
- **Previous round** = the last iter of the **same page** (the "Last iter" column), not `iter-(NN-1)` if that iter belongs to another page.
- The shoot config MUST cover this page: full-page 1440/768/375, each section (`[data-section]`), hover + focus of the main interactions, **every application state in the brief**, and the "Extra captures" section of the loaded track pack (if any). Missing → add to the config before shooting. The pack's "Extra captures" section is **mandatory**, not a suggestion: check it line by line against the config (for example the dashboard pack requires all of `default/loading/empty/error/many`); for any missing line, add the corresponding key, do not skip it. Config rules: `captures` run in **every** state of the route (need captures for only one state → split the route by state); a capture that clicks an element hidden at some viewports → add `"viewports": [...]` to that capture (otherwise `--strict` fails).
- To make an iter contain a single page: create `$Q/shoot-<page>.json` (absolute path, directly in `$Q`, outside the `iter-*` directories, keep it for auditing) as a copy of `qa/shoot.config.json` keeping only this page's route (keep `states`, `captures`, `interactions` unchanged) and shoot with `--config`. MUST NOT use `shoot --routes` — it replaces the config and so **drops** `states`/`captures`/`interactions`. (`gates` and `check:composition` can still use `--routes`.)

## 1. Tokens, shooting and gates (all of it, no partial runs)

```
npm run tokens:verify -- $D
npm run lint:tokens && npm run build
STUDIO_QA_ROUTES=1 node node_modules/next/dist/bin/next start -p 44NN        # background
npm run shoot -- --config $Q/shoot-<page>.json --iter NN --qa-dir $Q --base-url http://localhost:44NN --strict
npm run check:composition -- --base-url http://localhost:44NN --routes <route> --out $Q/iter-NN/composition.json
cp styles/tokens/tokens.css $Q/iter-NN/approved-tokens.css   # matches approved tokens (tokens:verify) → input for the critic
npm run gates -- --base-url http://localhost:44NN --routes <route>[,…] --out $Q/iter-NN/gates.json
```
- **`tokens:verify` differs** (approved tokens were changed): if the difference is **not** in the ledger's "Conflicts with approved decisions" table with a status where the user has agreed → the round **fails** immediately: record it in `$Q/report.md`, restore the tokens with `npm run tokens:use -- $D` (or tell the user if the change was intentional), do not shoot, do not call the critic.
- A `lint:tokens` error is a build error (hardcoded value) — fix it before shooting.
- `check:composition` fails (same composition > 2 times, or a section missing `data-composition`) → a medium-level issue, criterion `composition`, put it straight into `triage.md` with `composition.json` + the section screenshot as evidence.
- `shoot --iter` refuses to overwrite an existing iter (exit 2) — intended: the previous round's screenshots MUST be kept. That is why shoot runs first, and the round's other files (`composition.json`, `approved-tokens.css`, `gates.json`) are written afterwards.
- Gates run **in full** (axe, contrast, focus-visible, overflow, reduced-motion, layout, Lighthouse). MUST NOT use `--only`, `--no-lighthouse`, `--allow-partial`; MUST NOT loosen `budget`, `failImpacts`, `layout.minGutter`, add `axe.exclude`, put `data-bleed` on content that does not genuinely bleed to the edge, or drop the page's routes to get past a gate. The `layout` gate needs the page's primary CTA to have `data-primary-cta` (missing → tell build to add it).
- Shut the server down after shooting + gates are done: `kill $(lsof -tiTCP:44NN -sTCP:LISTEN)` (Bash `dangerouslyDisableSandbox: true`; the process is renamed `next-server` so `pkill -f "next start"` may not catch it).

## 2. Calling the critic (independent context)

Call the Agent tool with `subagent_type: design-critic`. The prompt contains **only** absolute paths to:
1. `$Q/iter-NN/` (screenshots + `manifest.json`), `$Q/iter-NN/gates.json`, `$Q/iter-NN/composition.json`
2. `brief.md`
3. `directions/<approved>/direction.md`, the screenshot directory `directions/shots/<approved>-index.html/`, and `$Q/iter-NN/approved-tokens.css`
4. the profile id (from the ledger) + `design-knowledge/rubric-profiles.yaml`
5. the previous round's iter **of the same page** (if any); the baseline `benchmark/baseline/<brief>/shots/` only when running a benchmark
6. `design-knowledge/anti-patterns.md`
7. the loaded track pack (if the ledger records one)
8. from the ledger, **only the columns** `Location`, `How it differs`, `Does the user know?` of the "Intentional deviations from direction" table (do NOT copy the `Reason` column), and the "Conflicts with approved decisions" table
9. the output file `$Q/iter-NN/critique.md`

MUST NOT include: conversation history, your summary of the design, the builder's reasoning, `BUILD-NOTES.md`, `content.md`, source code, remarks like "this round fixed X". Save the prompt exactly as sent to `$Q/iter-NN/critic-input.md` so it can be audited.

## 3. Filter issues → `$Q/iter-NN/triage.md`

An issue may be **rejected** only when:
- one of the required fields is missing: location (page · section · viewport), screenshot, severity, rubric criterion, concrete fix (for example "hierarchy is weak" with no location/screenshot); or
- the screenshot path does not exist under `$Q/` or `directions/shots/`.
A rejected issue is recorded in the section "Rejected: missing evidence" together with the missing field.

**Fact check:** every claim an issue makes about the palette, fonts, type scale or tokens (for example "white is not in the palette") MUST be checked against `$Q/iter-NN/approved-tokens.css`. A wrong claim (for example `#fff` is exactly `--color-surface`) → the issue is marked **"rejected — factually wrong"** with the evidence (the token line quoted verbatim) in `triage.md` and in `$Q/report.md` under "Rejected issues"; do not delete it silently, do not fix it as that issue says. The rest of the issue (if it has a point independent of the wrong claim) is kept.

MUST NOT reject or downgrade an issue that has sufficient evidence because you disagree. An issue you believe is wrong → keep it in the fix list with the label "disputed" and record it in `$Q/report.md` under "Disputed issues" (the issue, the screenshot, why you disagree) so the **user** decides; a disputed high issue still counts as "a high issue remains" in section 4.

An issue that belongs to "Conflicts with approved decisions" → do not fix; move it to the ledger's Conflicts section, tell the user with options, and wait.

## 4. Stop conditions

A round **passes** when all five hold:
1. `tokens:verify` matches (or the difference was agreed by the user in the Conflicts table);
2. `gates.json` has `"pass": true` and `"complete": true`;
3. no high issues remain (including disputed high issues);
4. paired comparison with the same page's previous round: no criterion is "worse". (A page's first round: consider only 1–3 and 5);
5. **sufficient evidence per the pack**: every state and capture that the loaded track pack's "Extra captures" section requires (and every state in the brief) is in `$Q/iter-NN/manifest.json` — all three viewports (except captures with an intentional `viewports`), no `state-missing` job, no shoot `issues`. Self-check against the manifest before calling the critic; missing → fix the config/build and shoot a new round, do not call the critic with an incomplete set of screenshots. If the critic still reports missing items (issue `Screenshot: manifest.json`), the round does not pass even if no other issue remains.

Do not use an absolute score to decide on stopping. Passed → section 7.

## 5. Fix and repeat

- Fix per `triage.md`: all high issues, then medium; low if cheap. Do not change tokens, direction or the approved scope.
- **Regression**: a criterion "worse" than the previous round → identify the change that caused it (diff in `site/`'s git repo), revert that change; if reverting breaks a necessary fix → tell the user the two options, and wait.
- After fixing: `cd $S && git add -A && git commit -qm "critique iter-NN fixes"`. Record in the ledger's "Critique per page" table: round count +1, first iter (if this is the first round), last iter = NN, result (gate pass/fail, number of high/medium issues remaining). Go back to section 0.

## 6. Out of rounds without passing

Stop. MUST NOT lower the standard (do not change gate thresholds, do not downgrade issues, do not drop screenshots/states from the config). Write into `$Q/report.md` and present to the user: gates still failing (screenshot + details), remaining high issues and disputed issues (screenshot + location + proposed fix), criteria that got worse; ask for a decision: accept with a note, grant more rounds (say how many), or change an approved decision. Set the ledger Critique = `pending` on the user. Do not present Gate C yourself. `/design` handles the answer ("Decision at Critique").

## 7. Report and Gate C package

- `$Q/report.md` (internal): one line per round — page, iter, tokens:verify, gate pass/fail, composition, issue counts by severity, paired comparison, main changes, representative screenshots; the "Disputed issues" section.
- First page → `gate-c.md` (sent to the client, in the client's language, no machine paths, no AP/profile/critic): the finished page; the 1440 and 375 screenshots attached; a preview link if any (Vercel — only if the user has authenticated); quality checked (accessibility, mobile display, speed — in plain words); limitations the user accepted (if any); content/images still awaiting the client; questions the client needs to answer.
- Ledger: the "Critique per page" table (result: passed), the "Pages in build scope" table (Critique done), **Benchmark metrics** (cumulative critique round count, final gate results). First page → `Current step` = Gate C; `/design` presents Gate C and stops. Pages after Gate C → go back to `/design` to build the next page or Hand-off.
