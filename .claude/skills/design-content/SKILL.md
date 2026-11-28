---
name: design-content
description: The Content step of /design — in two modes, `draft` (before Gate B, parallel with the direction builders, writes content.draft.md) and `voice` (after Gate B, writes projects/<slug>/content.md): the copy deck for every section of the pages in build scope (headline, description, CTA, form microcopy, empty/error states), the image plan, in the site language. Evidence that is missing is a labelled sample value (`"value" [SAMPLE S1]`, listed in the "Sample values to replace" table); policy, medical, legal, privacy, returns, warranty and compliance wording is always a placeholder.
---

Input: slug and mode (`draft` or `voice`; default `voice`). Do not read other projects.

## 0. Modes

The copy is written by the `content-writer` agent (`.claude/agents/content-writer.md`); the lead runs this skill and records results in `ledger.md` (agents never write the ledger).

| | `draft` | `voice` |
|---|---|---|
| When | Before Gate B, in the same message as the 3 `direction-builder` agents (parallel with them). Precondition: `brief.md` exists. | After Gate B is `approved`. Precondition: Gate B `approved` and `content.draft.md` exists (if it does not, write the whole deck here as in `draft`, then apply the voice pass). |
| Inputs | `brief.md`, `input/`, the track pack. **No direction**: do not read `directions/`. | The same plus the chosen direction (`directions/<approved>/direction.md` + `index.html`), Gate B answers/mixes recorded in the ledger, and `content.draft.md`. |
| Does | Section structure per page, direction-independent copy, form microcopy, empty/error states, image plan, sample table. Neutral, product-specific voice. | Rewrites tone, length and rhythm of **every** draft sentence to fit the chosen direction; keeps structure and facts; fills the Voice rules. |
| Writes | `projects/<slug>/content.draft.md` only. Never verified, never used to build. | `projects/<slug>/content.md` only. This is the final deck and the only file `verify -- content` checks. |

No draft sentence may reach `content.md` without a voice pass: after `voice`, compare against `content.draft.md` and rewrite any sentence still identical to the draft unless it is a fixed string (a label, a placeholder, a sample value, a legal-neutral microcopy line) where the direction's voice changes nothing. Sections 1–5 below apply to both modes (in `draft`, Voice rules are written neutral and are replaced in `voice`); section 6 applies after `voice`.

Read: `ledger.md` (site language, approved direction, open questions and answers), `brief.md`, `input/` (source of truth for every claim), in `voice` mode `directions/<approved>/direction.md` + `index.html` (voice, existing sections, image placeholders), the track pack in the ledger if any (Mandatory UX checklist, Clichés).

## 1. Language and voice

- Write all copy in the **site language** recorded in the ledger/brief (for example a site for the US market → English, even if communication with the user is in Vietnamese). Notes for the user in `content.md` (the "Internal notes" part) are written in English, separate from the copy.
- At the top of the file: **Voice** — 3–5 concrete rules drawn from the brief/direction (for example "short sentences, speak like someone who has done this trade for a long time, no technical jargon"; "no exclamation marks"). Keep the same voice on every page.

## 2. Copy deck per page

For each page in build scope (per the brief's page inventory), in section order:

```
## <Page> (P0) — primary action: <…>
### <section> · purpose: <…>
- Headline: …
- Subhead / description: …
- Content (bullets, steps, FAQ questions…): …
- CTA: <primary label> / <secondary label> — destination: <…>
- Image: IMG-03 (see image plan)
```

Required, when the page has that element:
- **CTA labels** specific to the action ("Start 14-day free trial", not a generic "Get started" when it can be said more precisely).
- **Form microcopy**: label, placeholder (not replacing the label), guidance, per-field validation errors (say how to fix), submitting state, success (the next step), system error.
- **Empty states**: say why it is empty and what the user does next, with an action label.
- **Error / loading / disabled / out-of-stock states** for every screen where the brief lists states.
- E-commerce: product name + description only from the input; the client's real price list / offer price, variants, shipping, returns only if the input has them — if missing, a placeholder (`[Needed from client: …]`). Illustrative catalogue/demo prices on fake-data screens may be labelled samples (section 4).
- **Sample values**: wherever the layout needs a value that `input/` does not provide (testimonials, stats, logos/names, illustrative catalogue/demo prices, catalog data, orders), write a labelled sample value under section 4. Never leave a section empty or half-filled because evidence is missing.

## 3. Specific copy, not generic

Every headline and description MUST say exactly what the product does, for exactly the audience in the brief. Check each sentence: **swap the product name for a product in another industry and the sentence still holds true → rewrite it.** Forbidden patterns such as "Unlock your full potential", "The all-in-one platform for…", "Supercharge your…", "Take X to the next level" (see AP-12 in `design-knowledge/anti-patterns.md` and the Clichés section of the track pack).

## 4. Labelled sample values (never real evidence)

Nothing is ever presented as real that is not in the input: no testimonial, customer logo, figure, award, certification, partner, press or product claim may appear as genuine. Where the layout needs evidence that `input/` lacks, fill it with a **sample value**: always allowed, **domain-matched** (a plausible quote, number, name, logo name, or an illustrative demo/catalogue price on a fake-data screen, for this product and audience), so the page looks real. Every sample value carries a label that is visible on the site, marked in code, and listed in the project's table:

1. **Inline marker in `content.md`**: give each sample value an id `S1`, `S2`, … and write it as the value **in double quotes immediately followed by** `[SAMPLE S<n>]`, for example `"Cut onboarding from 2 weeks to 3 days" [SAMPLE S1]`. Value and marker are on the **same line**; the value contains **no straight `"`** (curly “…” are accepted as the outer quotes). A marker without an id, an unquoted value, or an id missing from the table fails `verify -- content`. The same id may be reused where the same value appears twice. Write the marker **only** inline in this form: never mention the bare marker token anywhere else in `content.md` (notes, headings, table cells), because every occurrence is parsed as a marker.
2. **Table under the H2 heading `## Sample values to replace`** at the top of `content.md`, one row per id:

   | ID | Location (page · section) | Value | Kind (testimonial/stat/logo/name/price/other) | Real source needed |
   |---|---|---|---|---|

   ID is `S<n>`, unique. Value is exactly the quoted text of the inline marker (case, whitespace and quote marks are ignored when compared). "Real source needed" says what the client must supply to replace it. Every row must be used by at least one inline marker. Escape a `|` inside a table cell as `\|` (in the inline text keep a plain `|`; the check compares the unescaped cell). The check requires the `ID` and `Value` column headers. With no sample values, keep the heading **and** the table header, with a single row whose ID cell is `none`.
3. **Label on the site**: the build renders each marked value with the starter's `SampleBadge` (`<SampleBadge id="S1">`, `data-sample="S1"` plus the visible label "Sample" / "Mẫu" according to the site language), so no sample value on a page is unlabelled. Say in the "Internal notes" that the build must wrap every marked value. Values in attributes (`alt`, `placeholder`, `aria-label`, `option` text) cannot be wrapped: avoid sample values there, or put `data-sample` on the nearest element that carries a visible label.
4. **Ledger**: for each kind of real evidence a sample stands in for (for example a real testimonial), add a question to the ledger's "Open questions" table (`Ask whom: client`, `Source: Content`, why it matters, written in the site language) and copy the table into the ledger's sample-values section (ledger writes are the lead's job, not the agent's).

A value traceable to `input/` is not a sample and is not marked. A sample never replaces a fact the input should hold (client name, real address, real price list): those are `[Needed from client: <fact>]` placeholders (below). Benefits from the input stay as qualitative as the input states them ("reduces missed bookings" → "fewer missed bookings"); a number is allowed only if it comes from the input or is a labelled sample.

**Always placeholders, never samples.** Policy and safety wording MUST come from the client verbatim, never be self-written or sampled: policy, medical or near-medical/health claims ("dermatologist-approved", "cures", "safe for sensitive skin", skin patch-test guidance, warnings/contraindications), legal, privacy / use of personal data, terms, returns, warranty, compliance (HIPAA, GDPR…). When the input lacks them, write the placeholder in the site language: English `[Policy text needed from client: <topic>]` (for example `[Policy text needed from client: returns policy]`), Vietnamese `[Cần văn bản từ khách: <chủ đề>]`, and add a question to the ledger. These placeholders are not sample values and are not rows in the sample table.

**Missing client facts** (the client's real price list / offer price, shipping, variants, contact details, certifications) → English `[Needed from client: <fact>]`, Vietnamese `[Cần khách cung cấp: <thông tin>]`, plus a ledger question. Never use `{{ }}` in the copy (`verify -- content` fails on `{{`).

If a section exists only to hold evidence that does not exist, a sample may fill it, but also propose a version that needs no evidence (for example "how it works") in the internal notes.

## 5. Image plan

A table for every image position of the pages in scope (starting from the placeholders in the approved direction):

| ID | Page · section | Purpose | Ratio | Crop | Art direction (light, tone, subject, setting) | Planned source | Alt text (site language) |
|---|---|---|---|---|---|---|---|

- **Planned source** is one of: `client-provided` · `AI-gen (illustration)` · `keep placeholder`.
- AI-generated images MUST be labeled as **illustration**, MUST NOT be presented as product photos, customer photos, or photos of the real place/team; add a corresponding caption or image caption in the copy if needed.
- Real product photos, real portraits of people, real photos of places → `client-provided` (add a question to the ledger if not already there).
- MUST NOT use images from `research/shots/` or screenshots of the old site as a source.

## 6. Finish (after the `voice` pass)

- Self-check: every section of the pages in scope has copy; there are empty/error states for every list/form; search `content.md` for numbers, proper names, quotes — each must be traceable to `input/`, be a placeholder, or be an inline `"value" [SAMPLE S<n>]` that has its table row; policy/safety wording is only a placeholder or taken verbatim from the client; no generic sentences remain per section 3; copy language = site language; no draft sentence left without a voice pass.
- Run `npm --prefix studio-starter run verify -- content --project projects/<slug>` (checks `content.md`: pages covered, sections have copy, no `{{`, sample ids consistent between inline markers and the table).
- Then call the `content-auditor` agent (own context; it receives only `input/` and `content.md`) and read its `content-audit.md`: every number, proper name and quote must trace to the input, be a labelled sample in the table, or be a placeholder; forbidden topics must be placeholders.
- Fix defects from either check following the "Step contract" in `.claude/commands/design.md` (fix at most 2 times; if it still fails, stop and ask the user).
- Ledger (lead): Content done, new questions added, sample-values table recorded, `Current step` = Build. Content has no gate of its own; the content will be approved together with Gate C.
