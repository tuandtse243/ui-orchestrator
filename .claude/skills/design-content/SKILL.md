---
name: design-content
description: The Content step of /design — writes projects/<slug>/content.md containing the copy deck for every section of the pages in build scope (headline, description, CTA, form microcopy, empty/error states), the image plan, in the site language, with no invented evidence. Use after Gate B is approved.
---

Input: slug. Precondition: Gate B `approved`. Do not read other projects.

Read: `ledger.md` (site language, approved direction, open questions and answers), `brief.md`, `input/` (source of truth for every claim), `directions/<approved>/direction.md` + `index.html` (voice, existing sections, image placeholders), the track pack in the ledger if any (Mandatory UX checklist, Clichés).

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
- E-commerce: product name + description only from the input; price, variants, shipping, returns only if the input has them — if missing, a placeholder.
- **Sample values for fake data**: when the brief allows sample data (catalog, tables, orders not yet real), sample values may be used **clearly labeled on the site itself** (for example "Sample price — replace", "Sample product") and `content.md` marks each value as `[SAMPLE]` in the "Sample values to replace" table at the end of the file. A sample value is never a claim about the client (no customer counts, no star ratings, no "best seller").

## 3. Specific copy, not generic

Every headline and description MUST say exactly what the product does, for exactly the audience in the brief. Check each sentence: **swap the product name for a product in another industry and the sentence still holds true → rewrite it.** Forbidden patterns such as "Unlock your full potential", "The all-in-one platform for…", "Supercharge your…", "Take X to the next level" (see AP-12 in `design-knowledge/anti-patterns.md` and the Clichés section of the track pack).

## 4. No invented evidence

MUST NOT create testimonials, names/photos of people, customer logos, figures ("10,000+ customers", "saves 38% of your time"), awards, certifications, partners, press, or product claims not present in the input. Benefits are stated qualitatively if the input states them qualitatively ("reduces missed bookings" → "fewer missed bookings", no added %).

**Policy and safety wording** MUST come from the client, not be self-written: skin patch-test guidance, warnings/contraindications, near-medical or health claims ("dermatologist-approved", "cures", "safe for sensitive skin"), use of personal data/privacy, terms, returns/warranty, compliance (HIPAA, GDPR…). Where needed → placeholder `[Policy text needed from client: <topic>]` + a question in the ledger (written in the site language).

Where the layout needs evidence that does not exist yet:
- Write a clearly visible, easily recognizable placeholder, in the site language: `[Needed from client: testimonial]`, `[Needed from client: customer logos]`, `[Needed from client: actual <metric> figure]`.
- Add a question to the ledger's "Open questions" table (`Ask whom: client`, `Source: Content`, why it affects the design).
- Record it in the "Evidence needed from client" table at the end of `content.md`.
If a section exists only to hold evidence that does not exist yet, propose a version that needs no evidence (for example "how it works") in the internal notes.

## 5. Image plan

A table for every image position of the pages in scope (starting from the placeholders in the approved direction):

| ID | Page · section | Purpose | Ratio | Crop | Art direction (light, tone, subject, setting) | Planned source | Alt text (site language) |
|---|---|---|---|---|---|---|---|

- **Planned source** is one of: `client-provided` · `AI-gen (illustration)` · `keep placeholder`.
- AI-generated images MUST be labeled as **illustration**, MUST NOT be presented as product photos, customer photos, or photos of the real place/team; add a corresponding caption or image caption in the copy if needed.
- Real product photos, real portraits of people, real photos of places → `client-provided` (add a question to the ledger if not already there).
- MUST NOT use images from `research/shots/` or screenshots of the old site as a source.

## 6. Finish

- Self-check: every section of the pages in scope has copy; there are empty/error states for every list/form; search `content.md` for numbers, proper names, quotes — each must be traceable to `input/`, be a placeholder, or be a `[SAMPLE]` value labeled visibly on the site; policy/safety wording is only a placeholder or taken verbatim from the client; no generic sentences remain per section 3; copy language = site language.
- Ledger: Content done, new questions added, `Current step` = Build. Content has no gate of its own; the content will be approved together with Gate C.
