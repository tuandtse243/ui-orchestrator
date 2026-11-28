---
name: design-direction
description: The Directions step of /design — the lead plans exactly 3 directions, then in ONE message runs 3 direction-builder agents plus a draft content-writer in parallel (each owning only its own files), captures desktop/mobile screenshots, builds the comparison page, checks distinctness, runs verify, and fills the 6-part Gate B package for the client. Also used when the user mixes directions at Gate B and for handling the Gate B reply.
---

Input: slug, mode `new` (default) or `mix` with a mix request. Do not read other projects.

Read: `ledger.md`, `brief.md`, `brief-review.md`, `research/synthesis.md`, the cards the synthesis points to (`research/cards/Cnn.md`), `design-knowledge/anti-patterns.md`, the track pack in the ledger (if any: the Trusted patterns and Clichés sections), `studio-starter/styles/tokens/FORMAT.md`.

Step contract: see "Step contract" in `.claude/commands/design.md`. In short: worker → `verify` → reviewer → fix ≤ 2 rounds → stop and ask the user; a check or threshold is never relaxed to pass. **Only the lead writes `ledger.md`.** Workers (direction-builder, content-writer, critics) never write it and never call other agents.

## 1. Plan 3 concepts before coding → `directions/plan.md` (internal, written by the lead)

For each direction (`a`, `b`, `c`): name, one-sentence idea, and values on 4 axes — **typography** (concrete font pairing, type scale), **palette** (background, text, accent; light/dark), **composition** (hero and section frame, grid, rhythm), **motion** (level: static / restrained / expressive; concrete motion).

Overlap check: build a matrix of 3 pairs (a–b, a–c, b–c). Each pair MUST differ on **≥ 2 axes**, and MUST NOT share the same hero layout **and** the same font pairing. Three options that differ only in color → redo the concepts. Record the matrix in `plan.md`.

Each key decision (font, palette, hero layout, motion) MUST point back to its basis: `brief §…`, card `Cnn`, synthesis item (`P1`, `O2`, `K1`), or principle (`AP-NN` to avoid, track pack pattern). No basis → change the decision.

Self-check for slop: for each direction, go through `anti-patterns.md`; if a **Signs** entry matches without a reasoned matching **Exception** → fix the concept.

**Structure of `plan.md`:** one self-contained `## Direction <x>` section per direction (name, idea, the 4 axes, the basis of each decision) that a builder can receive **alone** and build from without reading the other sections. The overlap matrix and the slop self-check go in a separate `## Overlap matrix` section that builders never receive.

## 2. Build in parallel — one message, 4 agents

In **one message** make 4 Agent calls (so they run concurrently). The lead is the only fan-out point; builders and the writer do not spawn agents.

| Agent | Receives (and nothing else) | Writes only |
|---|---|---|
| `direction-builder` ×3 (one per `a`, `b`, `c`) | slug + absolute repo path + direction id; **its own** `## Direction <x>` section of `plan.md` pasted into the prompt; the starter token format `studio-starter/styles/tokens/FORMAT.md`; `projects/<slug>/brief.md` (P0 page copy). Not the other sections, not research, not other directions. | `projects/<slug>/directions/<x>/` (`index.html` only; builders do not write `direction.md`) |
| `content-writer` ×1, mode `draft` | slug + absolute repo path, `mode: draft`, `brief.md`, `input/`, the track pack path (if any), pages in scope + site language. **No direction.** | `projects/<slug>/content.draft.md` |

File ownership: no two agents share a write location. The lead does not edit any of those files while the agents run. Builders run `tokens:check` and `lint:tokens` themselves but not Chromium/`shoot`/`gates`. If an agent's return reports an item it could not realize, the lead decides (see section 6, fix loop).

Rendering rules each builder follows (include them in the prompt only by pointing to the agent definition; do not restate or loosen them): one self-contained `index.html`, hero + ≥ 1 main section of the P0 page; copy from the brief in the site language, no lorem ipsum, no invented testimonials/logos/figures/awards (use a visible "Needed from client: …" placeholder in the site language); one `<style id="tokens">` in exactly the FORMAT.md format (single `:root`, all 55 required tokens, extras prefixed `--x-`), every other style only `var(--…)`; art-directed image placeholders, never images from `research/shots/` or `input/current-site/`; `prefers-reduced-motion` handled; visible hover and focus; no horizontal overflow at 375 and margin ≥ 12px; each section has `data-section` and `data-composition`, the hero primary CTA has `data-primary-cta`, intentional full-bleed items have `data-bleed`.

## 3. `directions/<x>/direction.md` (internal, source for Gate B)

The lead writes it for each direction after the builders return (builders never do). Sections: **Name**, **Rationale** (3–5 sentences), **Target feeling**, **Strengths**, **Weaknesses**, **Risks**, **Implementation complexity** (low/medium/high + why), **Key decisions** (table: decision · value · basis `brief §… | Cnn | Pn/On/Kn | AP-NN`), **Images needed** (list of placeholders: position, ratio, crop, tone, description).

## 4. Capture, comparison page, distinctness

After **all 4 agents have returned**, the lead (Bash with `dangerouslyDisableSandbox: true`, since every browser command needs it; prefix `STUDIO_QA_CHANNEL=chrome` when Playwright's bundled Chromium is missing) captures **sequentially in one command** (never in parallel with builders, and never one shoot per builder):

```
P=<abs>/projects/<slug>/directions
npm --prefix studio-starter run shoot -- --url file://$P/a/index.html --url file://$P/b/index.html \
  --url file://$P/c/index.html --viewports 1440,375 --sections '[data-section]' --first-screen --out $P/shots
```
Images land at `directions/shots/<x>-index.html/{1440,375}/full.png`, `viewport.png` (first screen) and `section-<data-section>.png` for each section. Check that `manifest.json` is all `ok`, `sectionsFound` > 0 and there are no `issues` (missing sections → that direction lacks `data-section`; fix per section 6 and recapture); open and view each image: fonts loaded, layout not broken.

Also run per direction the gate check that the builders could not (contrast cheapest to fix now):
```
npm --prefix studio-starter run gates -- --only contrast,overflow,layout --allow-partial \
  --url file://$P/<x>/index.html --out $P/<x>/gates.json
```

`directions/compare.html` — a self-contained page placing the **3 directions side by side**: one column per direction (name, one-sentence idea, desktop 1440 and mobile 375 images via relative paths `shots/…`, a link opening `<x>/index.html`). No internal notes, no AP/card codes. Written in the client's language.

Two layers of overlap checking before presenting:
1. **Self-check**: view the three 1440 images side by side; cross-check the axis matrix in `plan.md`.
2. **Independent critic**: Agent call with `subagent_type: design-distinctness-critic`. The prompt contains only the absolute paths to the 6 images `$P/shots/<x>-index.html/{1440,375}/full.png`, the name + 4 axis values of each direction (from `plan.md`, values only: strip the rationale and the `←` / basis codes such as `brief §…`, `Cnn`, `AP-NN`), and the output file `$P/distinctness.md`.

A near-duplicate pair (differing on < 2 axes, or the same hero layout + the same font pairing) → redo the indicated direction only (give a new `direction-builder` that direction's revised plan section), recapture, rerun the critic. **A redo counts as one fix round** of this step (section 6).

## 5. Verify

```
npm --prefix studio-starter run verify -- directions --project projects/<slug>
```
Browser rules need `dangerouslyDisableSandbox: true`; add `STUDIO_QA_CHANNEL=chrome` in front when bundled Chromium is missing (same for `shoot` and `gates`).
Checks `a/b/c/index.html` exist, each `<style id="tokens">` passes `tokens:check`, the 6 screenshots exist, and in Chromium the first-screen `[data-primary-cta]` (1440 and 375) and no horizontal overflow (375/768/1440). `--no-browser` skips only the two browser rules; if no browser can run at all, stop and ask the user; never add `--no-browser` or `--allow-partial` on your own. It is not a pass of those rules. Record the result in the ledger.

## 6. Fix loop (≤ 2) and stop

Any `verify` failure, distinctness near-duplicate, or token/`lint:tokens`/gate failure → the lead gives the failing direction back to a `direction-builder` (its own plan section + the exact failure lines), recaptures, reruns the critic if the look changed, and reruns `verify`. Round counter in the ledger step table; a distinctness redo is one round. **At most 2 rounds.** Still failing → stop, set the step to "waiting for user", present each remaining failure with its evidence, and ask. Never relax a threshold, skip a rule, edit `distinctness.md`, or change a verify script to pass. Do not present Gate B while a failure or near-duplicate remains.

## 7. `gate-b.md` (sent to the client)

The lead fills `design-knowledge/templates/gate-b.md` — **exactly 6 parts, in this order**: (1) brief summary ≤ 5 lines (from `brief.md`); (2) table of assumptions we decided, with reason and risk (from `brief-review.md`, IDs kept); (3) pages in scope by priority (brief §8, "In build scope" = yes); (4) the 3 directions with 1440 and 375 images and the comparison page link; (5) questions for the client, non-blocking, with the default used if unanswered (brief §12 minus answered ones); (6) the reply needed: "choose A/B/C" plus which assumptions to correct, with an example. Client's language; no machine paths, internal file names, AP/card/profile codes. Part 4 carries the visible line that image frames in the drafts show where real images go and are not final images. Attachments: the comparison page and the 3 HTML pages. **Internal notes never go in `gate-b.md`**: they stay in the chat to the user and the ledger Decision log.

Self-check before presenting (run from the project folder; all must hold):
```
cd projects/<slug>
grep -c '^## ' gate-b.md          # = 6, headings in the template order
grep -nE '\{\{|<!--|projects/|\.md|AP-|C0|profile|track' gate-b.md   # no output
```
(`directions/…` relative links are allowed; `.md` hits mean an internal file name leaked.)

## 8. Mix mode (`mix`)

When the user asks for a mix (for example "A's typography, C's palette"):
1. Record the request verbatim in the Decision log (done by `/design`) and create `directions/m<N>/` (`m1`, `m2`…).
2. Build the new direction: take exactly the specified tokens/rules from the source, take the rest from the base direction (ask if it is unclear which direction is the base). Check that the combination still works (contrast, font pairing with palette); whatever must be adjusted is recorded in `direction.md` under the section "Mix adjustments". One `direction-builder` (id `m<N>`) may do this, owning only `directions/m<N>/`.
3. Render; run for `m<N>`: `npm --prefix studio-starter run tokens:check -- <abs>/projects/<slug>/directions/m<N>/index.html`, `npm --prefix studio-starter run lint:tokens -- <same file>` and `npm --prefix studio-starter run gates -- --only contrast,overflow,layout --allow-partial --url file://<abs>/projects/<slug>/directions/m<N>/index.html --out <abs>/projects/<slug>/directions/m<N>/gates.json`; write `direction.md` (each decision pointing back to the source direction), capture, add a column to `compare.html`, update `gate-b.md` to present again.
4. Gate B stays `pending` — do not treat a mix request as approval.

## 9. Finish: record Gate B pending and stop

The lead (alone) writes the ledger: Directions done (or mix `m<N>` done) with fix-round count and verify/critic results; Gate B = `pending` with `gate-b.md` and `directions/compare.html`; `Current step` = Gate B. `/design` presents the package and stops. **Do not start Content (`voice`) or Build.** `content.draft.md` may exist; it is a draft only. Silence or an unrelated reply leaves Gate B `pending`.

## 10. After the Gate B reply

Only an explicit choice of one presented direction (`a`/`b`/`c`, or `m<N>` after that mix has been presented) counts as approval. A mix request is not approval (section 8). Approval confirms the brief summary and **all assumptions in part 2 except those the user names as wrong**. The lead then, before any Content work:
1. Ledger: Gate B `approved`, approved direction (`directions/<x>/`), each corrected assumption (ID, old → new, verbatim user words) in the Decision log; answers to client questions in Open questions.
2. Update `brief.md` for each corrected assumption (and its dependent sections).
3. Tell the user which outputs are affected (for example sitemap/scope, `content.draft.md`, the chosen direction's copy or layout, token choices) and whether a corrected assumption invalidates the chosen direction (then ask before continuing).
4. Only then `/design` runs Content (skill `design-content`, mode `voice`: chosen direction, `content.draft.md`, the corrections) writing `content.md`; `verify -- content` checks `content.md`.
