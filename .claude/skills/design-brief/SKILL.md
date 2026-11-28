---
name: design-brief
description: Brief step of /design — turns a JD, PRD, text, old-site URL or screenshot into projects/<slug>/brief.md (internal), has it reviewed independently and machine-checked, decides Gate A (auto-approved or pending), classifies on 4 dimensions + Expression/Density, and picks the rubric profile and track pack. Use when /design is at the Brief step or the Brief needs rework.
---

Input: slug. Read `projects/<slug>/ledger.md` and every file in `projects/<slug>/input/`. Do not read other projects.

A ledger whose Gate A is already `approved` (old flow) is read as `auto-approved`: the brief counts as confirmed, do not redo this step or ask for re-approval.

Brief `needs rework` (roll back): read the existing `brief.md` and the Decision log line that caused the change; edit only the affected sections, reclassify if it changes, write "Changes since previous version" at the top of `brief.md` (and of `gate-a.md` if it is written), then redo sections 5 and 6 (review, verify, Gate A decision).

## 1. Read the input

| Form | How to handle |
|---|---|
| Free text, Upwork JD, PRD | Read all of it. Mark what is stated explicitly (source: input) vs what you must assume. |
| Screenshot | View the image, describe what is visible. |
| Existing site URL | Capture: `npm --prefix studio-starter run shoot -- --url <URL> --viewports 1440,375 --no-sections --hide "#CybotCookiebotDialog,[id*=cookie],[class*=cookie]" --out <abs>/projects/<slug>/input/current-site` (Bash, needs `dangerouslyDisableSandbox: true` for Chromium). Read `manifest.json`: `blocked`/`http-error`/`timeout` → record the limitation, do not try to get around it. View the `full.png` image. |

## 2. Write `projects/<slug>/brief.md` (internal)

Write in English; quote the input verbatim in its original language. Required sections, in order. Use headings of the form `## N. Title` (for example `## 4. Requirements`); `verify -- brief` finds sections by that number and name.


1. **Summary** — 3–5 sentences: the product, for whom, the pages to build, the desired outcome.
2. **Business goals** — measurable if the input allows (for example reduce no-shows, increase trial sign-ups).
3. **Users and what they need to do** — per user group: who they are, context, the work to be done (jobs), worries/objections.
4. **Requirements** — a table with exactly this header (the `Source` column is mandatory and never blank): `| Level (must/should/nice) | Requirement | Source |`, each row citing its source (`input` or `assumption A#`).
5. **Constraints** — technical (Next.js, host), a11y, performance, brand, content available/unavailable (for example "no testimonials, logos yet"), budget/timeline, language and market.
6. **Site language** — the site's target language (per the market in the input) and the client's language for communication. Record both in the ledger.
7. **Current state** (only when there is an old-site URL/screenshot) — two separate lists: *Observed* (only what is visible in the images, pointing to the `input/current-site/…` images) and *Inferred* (with a low/medium/high confidence level).
8. **Sitemap and page inventory** — a table whose header contains both "Priority" and "Primary action", for example `| Page | Priority (P0/P1/P2) | Page goal | Primary action | Planned sections | In build scope |` — page, priority `P0/P1/P2`, page goal, **primary action**, planned sections, and an `In build scope` column (yes/no — the single source for the build scope of every later step). A page whose primary action cannot be determined → write `? (Q#)` in the Primary action cell (Q# = the ID of the client question about it) and you MUST add that question in section 12.
9. **States to design** — required for an application or e-commerce with a transaction flow: for each main screen list which of `loading, empty, error, success, disabled` apply; list/table screens MUST additionally have a "very many rows" state. Pure marketing site: list the form states (error, success, submitting) if there is a form.
10. **Classification** — section 3 below.
11. **Assumptions** — numbered `A1, A2…`, each stating what the impact is if it is wrong.
12. **Questions for the client** — section 4 below. Write a table `| Q# | Question | Why it affects the design | Options / default |`; the Q# values match the IDs in the ledger's "Open questions" table.

## 3. Classification, Expression × Density, profile, track

- **4 dimensions** (handover §2): Business type, Design style, Experience, Architecture. Business type MUST use a value from the `business_types` vocabulary of `design-knowledge/rubric-profiles.yaml`: `saas_app, internal_tool, ecommerce, marketing_landing, saas_marketing, service_business, corporate, portfolio, editorial` — with the specific industry as text (for example "saas_marketing · dental"). One line of reasoning per dimension.
- **Expression** `low | medium | high` (the level of visual expressiveness appropriate to the audience and goals) and **Density** `sparse | medium | dense` (amount of information per screen) — for each dial 1–2 sentences of reasoning pointing back to the input.
- **Profile**: read `rubric-profiles.yaml` → `mapping`, go top to bottom, the first row matching `expression`, `density` and (if the row has it) `business_types` is the profile. Ambiguous → apply `tie_break`; still ambiguous → choose, record the reason and make it an assumption for the client/user to confirm at Gate A. Reference example: orders admin dashboard → low × dense → `dashboard`.
- **Track pack**: `profiles.<id>.track`. Only when the file `design-knowledge/tracks/<track>.md` exists and its frontmatter `applies_when` contains the profile, record the pack as loaded; otherwise record "none" (for example `dashboard` before M2, or the `reference_only` profile). Do not load any other pack.
- Record in the ledger under **Classification**: a 6-row table, the profile + the matching mapping row, the track pack.

## 4. Questions for the client

- MUST NOT ask what the input already says (for example the JD states the audience is dental clinic owners → do not ask about the audience). Before finalizing, check each question against the input; any question that already has an answer → drop it.
- Each question MUST have a concrete "why it affects the design" (for example "decides whether there is a pricing section or only a contact CTA").
- Prioritize design-blocking questions; at most ~8 questions; merge small ones. A question answerable by choosing → provide the options and the default you will use if the client does not answer.
- Questions are mandatory for: a page missing a primary action; evidence (testimonials, logos, figures) if the layout needs it and the input has none; assets (logo, product photos, brand guideline) if unclear.
- Record each question in the ledger's "Open questions" table (`Ask whom: client`, `Source: Brief`).

## 5. Review, verify, fix loop

Step contract: see "Step contract" in `.claude/commands/design.md` (the lead alone writes the ledger; a check is never relaxed to make it pass).

After `brief.md` is written, the lead (the main session, not the reviewer) does both:

1. Call the `brief-reviewer` agent (`subagent_type: brief-reviewer`). Pass ONLY the absolute paths of `projects/<slug>/input/`, `projects/<slug>/brief.md` and the output file `projects/<slug>/brief-review.md`. Never pass conversation history, your reasoning, the ledger or research. The reviewer writes `brief-review.md`: an assumptions table (risk `low | med | high`), a defects table (`blocking | non-blocking`) and a `VERDICT:` line. An uncited page or scope item shows up there as the defect "scope has no source".
2. Run `npm --prefix studio-starter run verify -- brief --project projects/<slug>`. It checks the 12 sections, a source on every requirement row, a primary action or question on every P0/P1 page, and `brief-review.md` with a risk on each assumption. A failing row is reported with the offending line.

**Fix loop.** Any blocking defect, or any verify failure → the lead fixes `brief.md` (edit only what the evidence points at), then re-runs the reviewer and verify. At most **2 fix rounds**. Still failing after round 2 → stop, do not start Research, set the Brief step to "waiting for user" and ask the user, listing each remaining failure with its evidence (the defect row or verify output line). Never relax or skip a check, edit the reviewer output, or change the verify script to get a pass. Record the fix count (0–2) and the verify and reviewer results for the step in the ledger step table.

## 6. Gate A decision

Read the assumptions table of `brief-review.md` and the final verify result:

| Condition | Gate A | Next |
|---|---|---|
| No `high` assumption, verify passes, no blocking defect | `auto-approved` in the ledger, with the path `projects/<slug>/brief-review.md` in the Gate A row | Continue to Research without asking the user. Do NOT write `gate-a.md`. |
| At least one `high` assumption (and the fix loop has not stopped on failures) | `pending` | Write `gate-a.md` (below), present it, end the turn. |

A `high` assumption while the fix loop has stopped on failures → section 5 applies first (stop and ask the user with the failures; Gate A is decided only after they are resolved).

Do not approve Gate A yourself in the `pending` case — `/design` presents the gate and waits for explicit approval.

### `projects/<slug>/gate-a.md` (only when Gate A is `pending`)

Write in the **client's language** (ledger). Contain ONLY: (1) each `high`-risk assumption, in plain words; (2) why each one changes the design (scope of pages or product type); (3) the options to choose from, each with the default used if the client does not answer. Nothing else: no summary of the whole brief, no low/med assumptions, no file paths, no skill/profile/track/AP-NN names, no internal terms (Expression, Density, rubric), no agent reasoning. Internal notes go only in the chat to the user, separate from this file.

## 7. Finishing

- Ledger (written by the lead only): Brief step done with fix count and verify/reviewer results, languages, Classification, questions in "Open questions", Gate A status per section 6 (`auto-approved` + path to `brief-review.md`, or `pending` and `Current step` = Gate A; Brief `waiting for user` if the fix loop stopped).
- Self-check before returning: `brief.md` has all 12 sections (section 7 only when there is an old site); every P0/P1 page has a primary action or a question; no question duplicates the input; when `gate-a.md` exists it contains none of `projects/`, `.md`, `AP-`, `profile`, `track`, and when Gate A is `auto-approved` no `gate-a.md` exists.
