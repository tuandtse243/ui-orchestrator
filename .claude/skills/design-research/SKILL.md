---
name: design-research
description: The Research step of /design — plans multiple angles, runs design-researcher subagents in parallel (one angle per agent), filters down to ≤12 reference cards (≥3 out-of-industry), writes research/synthesis.md pointing to cards, and the source log. Use after Gate A is approved or auto-approved.
---

Input: slug. Precondition: Gate A `approved` or `auto-approved` in `projects/<slug>/ledger.md`. Do not read other projects.

Read: `ledger.md` (classification, profile, track pack, **tier-2 flag**; if the ledger records the pack as "none" but `design-knowledge/tracks/<track>.md` for the profile now exists with a matching `applies_when` → load it and record it in the ledger per `/design` section 3 step 1b), `brief.md`. If the ledger has a track pack: read `design-knowledge/tracks/<track>.md` (the Trusted patterns, Clichés sections) — only the pack recorded in the ledger.

## 1. Research plan → `research/plan.md`

A table of angles, each angle: `id`, the specific question to answer for this brief, target industry/sources, out-of-industry (yes/no), max number of cards. MUST include at least:

| id | Angle | Example (skincare store) |
|---|---|---|
| `same-industry` | Same industry | D2C skincare brands |
| `adjacent` | Adjacent industry | perfume, dietary supplements |
| `typography` | Typography | sites using display serif for premium products (Typewolf) |
| `layout` | Layout / composition | editorial grid, section rhythm |
| `ux-pattern` | UX pattern of the main page type | **product detail page** (PDP), cart, filters |
| `outside-industry` | At least 1 out-of-industry angle | science magazines, high-end audio equipment |

Add angles when the brief needs them (for example pricing table, onboarding). Total candidate budget ~16–20 to leave room for filtering; the out-of-industry angle must yield enough to keep ≥3 out-of-industry cards after filtering.

Access tier: tier-2 flag in the ledger **off** (default) → every researcher is `tier1` only. On → `tier1+tier2` with the allowed sources. Never turn the flag on yourself.

## 2. Parallel fan-out — phase 1: shortlist

Call the Agent tool with `subagent_type: design-researcher`, **one agent per angle, all in the same message** so they run in parallel. Each agent's prompt: `mode: shortlist`, the absolute repo path, `slug`, the path of `brief.md`, the angle (id, question), the max number of candidates for the angle, the allowed tier (and the allowed tier-2 sources if the flag is on), the candidate id prefix (`R1-`, `R2-`…). Do not send conversation history. Record each agent's id to send follow-ups in phase 2.

Researchers **do not write cards yet** in this phase; each agent returns a shortlist: candidate id, URL, name, industry, one-line reason, path of the captured images, capture status, and `limits`.

## 3. Pick ≤ 12, only then make cards — phase 2

1. Collect the shortlists into `research/candidates.md` (one table, all candidates, including rejected ones).
2. **You** decide `outside_industry` for each candidate by comparing the candidate's industry with the industry in the brief (the Classification section), not using the researcher's self-assigned label.
3. Reject: duplicate site/duplicate idea (open the images to compare), less relevant to the brief's question, not capturable and without value of its own.
4. Pick at most **12**, of which **≥ 3** out-of-industry, each picked candidate with a one-sentence "why chosen". Short of out-of-industry candidates → run one more out-of-industry researcher (phase 1), do not lower the bar. Assign card ids `C01…C12`.
5. Send the picked list to the exact researcher that found them via **SendMessage** (keeping the agent's context): `mode: cards`, pairs `<candidate id> → <Cnn>`, the `outside_industry` you decided, the "why chosen" sentence. The researcher writes the full card at `research/cards/Cnn.md`. If a follow-up cannot be sent, call a new researcher with `mode: cards` plus the candidate's URL + image paths.
6. Candidates not picked live only in `candidates.md` (with the rejection reason) and `source-log.md` — no card file.

## 4. `research/source-log.md`

A table: source/URL, angle, tier + access method, result (`card Cnn` | `rejected: reason` | `blocked` | `http-error` | `timeout` | `needs tier 2`), limitation notes (banner, reveal-on-scroll, hero only…). A source requiring login while the flag is off → record the limitation and a proposal line: "Propose enabling tier 2 for <source> because <reason>" — and also add a question for the user to the ledger (`Ask whom: user`). Do not try to bypass captchas/blocks.

## 5. `research/synthesis.md`

Per `design-knowledge/templates/synthesis.md`. Every pattern, cliché, opportunity MUST point back to cards (`[C02, C05]`); a point without a card → drop it. Clichés record frequency (for example 5/8 same-industry cards) and the related anti-pattern code in `design-knowledge/anti-patterns.md` if any. The "Suggestions for Directions" section must give enough material for 3 directions that differ on ≥2 axes.

## 5b. Verify

Run `npm --prefix studio-starter run verify -- research --project projects/<slug>`. On failure apply the Step contract in `.claude/commands/design.md` (fix at most 2 rounds, then stop with the step `waiting for user`; never relax a check).

## 6. Reference images are not assets

Images in `research/shots/` are for analysis only. MUST NOT copy, embed or link to them from `directions/` or `site/`. Put this reminder at the top of `synthesis.md` (the template already has it).

## 7. Finish

- Self-check: `ls research/cards/C*.md | wc -l` ≤ 12; count of `outside_industry: true` ≥ 3; each card has `observed/inferred/borrow/do_not_copy/not_for`; each synthesis row has `[C..]`.
- Ledger (lead only): Research done (record the number of cards, number out-of-industry, main limitations, the verify result and fix attempts in the step row), `Current step` = Directions. Research has no gate — `/design` moves straight on to `design-direction`.
- Report to the user in 3–5 lines: number of cards, main clichés, main differentiation opportunity, limitations (blocked sources, tier-2 proposal if any).
