# Ledger · {{slug}}

> The project's source of truth (design-workflow spec "Ledger là nguồn sự thật" (ledger is the source of truth)). A new session restores state only from this file and the files in `projects/{{slug}}/`. Only `/design` and the `design-*` skills write here; every write updates `Last updated`.
> Gate status: `not started` · `pending` · `approved` · `needs rework`. Step status: `not started` · `in progress` · `done` · `needs rework` (Critique may be `pending` on the user after 3 rounds).

- Created: {{YYYY-MM-DD HH:MM}}
- Last updated: {{YYYY-MM-DD HH:MM}}
- Original input: {{pasted JD / file path / URL}} → saved in `input/`
- Client communication language: {{vi | en | …}} · Site language: {{en | vi | …}}
- Starter kit version (`studio-starter/package.json` → `version`, recorded at scaffold): {{—}}

## Current step

`{{Brief | Gate A | Research | Directions | Gate B | Content | Build | Critique | Gate C | Hand-off}}`

| # | Step | Status | Output | Notes |
|---|---|---|---|---|
| 1 | Brief | not started | `brief.md`, `gate-a.md` | |
| 2 | Gate A | not started | | |
| 3 | Research | not started | `research/cards/`, `research/synthesis.md`, `research/source-log.md` | cards: {{n}}/12 · out-of-industry: {{k}} (≥3) |
| 4 | Directions | not started | `directions/{a,b,c}/`, `directions/compare.html`, `gate-b.md` | |
| 5 | Gate B | not started | | |
| 6 | Content | not started | `content.md` | |
| 7 | Build | not started | `site/` | first page (for Gate C) |
| 8 | Critique | not started | `qa/iter-NN/`, `qa/report.md` | see the "Critique per page" table |
| 9 | Gate C | not started | `gate-c.md` | |
| 10 | Remaining pages (Build + Critique) | not started | `site/` | see the "Pages in build scope" table |
| 11 | Hand-off | not started | `site/README.md`, `site/qa-report/gates.json` | |

## Classification

| Dimension | Value | Short reason |
|---|---|---|
| Business type (`business_types` in `rubric-profiles.yaml`) | {{saas_app \| internal_tool \| ecommerce \| marketing_landing \| saas_marketing \| service_business \| corporate \| portfolio \| editorial}} · industry: {{…}} | |
| Design style | {{…}} | |
| Experience | {{…}} | |
| Architecture | {{…}} | |
| Expression | {{low \| medium \| high}} | |
| Density | {{sparse \| medium \| dense}} | |

- Rubric profile: `{{landing | ecommerce | dashboard | creative | editorial | corporate}}` (matching `mapping` line: {{…}}; tie-break: {{none | reason}})
- Track pack loaded: `{{design-knowledge/tracks/<track>.md | none}}` — load only when `applies_when` contains the profile above.

## Gate status

| Gate | Status | Presented at | Decided at | Client-facing file |
|---|---|---|---|---|
| Gate A (brief) | not started | | | `gate-a.md` |
| Gate B (direction) | not started | | | `gate-b.md`, `directions/compare.html` |
| Gate C (first full page) | not started | | | `gate-c.md` |

Move a gate to `approved` only when the user explicitly approves (and for Gate B: explicitly says which direction to choose or what to mix). Silence or an unrelated reply → keep `pending`.

## Approved direction

- Direction: {{none yet | a | b | c | m1 (mix)}} — name: {{…}}
- Files: `directions/{{x}}/index.html`, `directions/{{x}}/direction.md`, screenshots: `directions/shots/{{x}}-index.html/{1440,375}/…`
- Token set: `<style id="tokens">` in `directions/{{x}}/index.html` (verify with `npm run tokens:verify -- <this file>`)
- Build scope: per the "In build scope" column of the page inventory in `brief.md` (passed Gate A, reconfirmed at Gate B) — not copied here.

## Pages in build scope

One row per page with "In build scope = yes" in `brief.md`. `design-build` / `design-critique` update it.

| Page (route) | Priority | Build | Critique | Notes |
|---|---|---|---|---|
| {{/}} | P0 | not started | not started | page for Gate C |

## Critique per page

The `qa/iter-NN/` folders are numbered **globally** (continuing across pages, never overwritten). The 3-round limit is counted **per page**; "previous round" = the previous iter of the **same page**.

| Page (route) | Rounds (max 3, unless the user allows more) | First iter | Last iter | Result | User granted extra rounds? |
|---|---|---|---|---|---|
| {{/}} | 0 | | | | no |

## Decision log

Every decision at a gate, or when the user settles on or rejects an option. Do not delete old rows; when a decision is superseded, add a new row pointing back to the old one.

| # | When | Step/Gate | Decision | Accepted / Rejected | Rejected option | Reason (user's words, if any) |
|---|---|---|---|---|---|---|
| D1 | | | | | | |

## Tier-2 research

- Tier-2 permission flag (logged-in browser): **off**
- Enabled at / by: {{—}} · Allowed sources: {{—}}
- Only the user may turn this flag on. Usage rules: `design-knowledge/research-sources.md` section 3.

## Open questions

Questions sent to the client (from brief, content…) and questions for the user. Close a question by recording the answer and the time, do not delete it.

| # | Question | Why it affects the design | Source (step) | Ask whom | Status | Answer |
|---|---|---|---|---|---|---|
| Q1 | | | | client | open | |

## Needs rework

Record when the user goes back to a step (design-workflow spec "Người dùng có thể ngắt và sửa" (the user can interrupt and correct)). One row per affected downstream output; remove the mark only once it has been redone or the user says to keep it as is.

| Output / step | Reason | Marked at | Has the user answered about redoing? |
|---|---|---|---|
| | | | |

## Intentional deviations from direction

Every place where the build differs from the approved direction in the hero and first sections (layout, typography, palette) — design-build spec "Bám direction" (direction fidelity). A deviation not listed here is flagged by the critic as a direction-fidelity error.

| # | Location (page · section · viewport) | How it differs | Reason | Does the user know? |
|---|---|---|---|---|
| | | | | |

## Conflicts with approved decisions

Problems that can only be fixed by changing the approved direction, tokens or scope. Do not change them yourself; wait for the user.

| # | Problem | Evidence | Proposed option | Status |
|---|---|---|---|---|
| | | | | |

## Lessons proposed

Fill in at the Hand-off step (`/design` section 5b); record this project's P number (next P = the largest P number in `candidates.md` + 1, kept unchanged on re-runs): the IDs of the rows in `design-knowledge/lessons/candidates.md` that were added/had their count increased (max 3). Record only the ID and an anonymized one-line summary; do not copy the client's name.

| ID | Summary (anonymized) | Newly added / count increased |
|---|---|---|
| | | |

## Benchmark metrics

| Metric | Value |
|---|---|
| Start (input received) | {{YYYY-MM-DD HH:MM}} |
| Gate B presented at | |
| Time from input → Gate B | |
| Number of critique rounds | 0 |
| Final gate result (`qa/iter-NN/gates.json`) | |
| Estimated tokens / cost up to Gate B | |
| Gate C presented at | |
| Estimated tokens / cost up to Gate C | |
| Number of presentations per gate (A / B / C) | 0 / 0 / 0 |
