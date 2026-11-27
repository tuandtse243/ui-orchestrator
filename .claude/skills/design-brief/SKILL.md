---
name: design-brief
description: Brief step of /design — turns a JD, PRD, text, old-site URL or screenshot into projects/<slug>/brief.md (internal) and gate-a.md (sent to the client), classifies on 4 dimensions + Expression/Density, and picks the rubric profile and track pack. Use when /design is at the Brief step or the Brief needs rework.
---

Input: slug. Read `projects/<slug>/ledger.md` and every file in `projects/<slug>/input/`. Do not read other projects.

Brief `needs rework` (roll back): read the existing `brief.md` and the Decision log line that caused the change; edit only the affected sections, reclassify if it changes, write "Changes since previous version" at the top of `brief.md` and `gate-a.md`, then present Gate A again.

## 1. Read the input

| Form | How to handle |
|---|---|
| Free text, Upwork JD, PRD | Read all of it. Mark what is stated explicitly (source: input) vs what you must assume. |
| Screenshot | View the image, describe what is visible. |
| Existing site URL | Capture: `npm --prefix studio-starter run shoot -- --url <URL> --viewports 1440,375 --no-sections --hide "#CybotCookiebotDialog,[id*=cookie],[class*=cookie]" --out <abs>/projects/<slug>/input/current-site` (Bash, needs `dangerouslyDisableSandbox: true` for Chromium). Read `manifest.json`: `blocked`/`http-error`/`timeout` → record the limitation, do not try to get around it. View the `full.png` image. |

## 2. Write `projects/<slug>/brief.md` (internal)

Write in English; quote the input verbatim in its original language. Required sections, in order:

1. **Summary** — 3–5 sentences: the product, for whom, the pages to build, the desired outcome.
2. **Business goals** — measurable if the input allows (for example reduce no-shows, increase trial sign-ups).
3. **Users and what they need to do** — per user group: who they are, context, the work to be done (jobs), worries/objections.
4. **Requirements** — a `must / should / nice` table, each row citing its source (`input` or `assumption A#`).
5. **Constraints** — technical (Next.js, host), a11y, performance, brand, content available/unavailable (for example "no testimonials, logos yet"), budget/timeline, language and market.
6. **Site language** — the site's target language (per the market in the input) and the client's language for communication. Record both in the ledger.
7. **Current state** (only when there is an old-site URL/screenshot) — two separate lists: *Observed* (only what is visible in the images, pointing to the `input/current-site/…` images) and *Inferred* (with a low/medium/high confidence level).
8. **Sitemap and page inventory** — a table: page, priority `P0/P1/P2`, page goal, **primary action**, planned sections, and an `In build scope` column (yes/no — the single source for the build scope of every later step). A page whose primary action cannot be determined → leave `?` and you MUST add a client question.
9. **States to design** — required for an application or e-commerce with a transaction flow: for each main screen list which of `loading, empty, error, success, disabled` apply; list/table screens MUST additionally have a "very many rows" state. Pure marketing site: list the form states (error, success, submitting) if there is a form.
10. **Classification** — section 3 below.
11. **Assumptions** — numbered `A1, A2…`, each stating what the impact is if it is wrong.
12. **Questions for the client** — section 4 below.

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

## 5. Write `projects/<slug>/gate-a.md` (sent to the client)

Write in the **client's language** (ledger). No file paths, no skill/profile/track/AP-NN names, no internal terms (Expression, Density, rubric), no agent reasoning. Structure:
1. Title + a one-sentence purpose ("A summary of our understanding so you can confirm it before we start designing").
2. Project goals, main users, page scope (a table of pages + primary actions).
3. What we are assuming (assumptions rewritten in plain words, for the client to confirm/correct).
4. Questions — each with a "Why it matters" line and the default if there is no answer yet.
5. Next steps (research + 3 design directions to choose from).

## 6. Finishing

- Ledger: Brief step done, `Current step` = Gate A, languages, Classification, questions. Do not approve Gate A yourself — `/design` presents the gate and waits.
- Self-check before returning: `brief.md` has all 12 sections (section 7 only when there is an old site); every P0/P1 page has a primary action or a question; no question duplicates the input; `gate-a.md` does not contain `projects/`, `.md`, `AP-`, `profile`, `track`.
