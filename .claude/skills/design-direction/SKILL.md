---
name: design-direction
description: The Directions step of /design — synthesizes brief + research into exactly 3 truly rendered directions (self-contained HTML, hero + main section, token set in the starter kit format), captures desktop/mobile screenshots, builds the comparison page and the Gate B package for the client. Also used when the user mixes directions at Gate B.
---

Input: slug, mode `new` (default) or `mix` with a mix request. Do not read other projects.

Read: `ledger.md`, `brief.md`, `research/synthesis.md`, the cards the synthesis points to (`research/cards/Cnn.md`), `design-knowledge/anti-patterns.md`, the track pack in the ledger (if any: the Trusted patterns and Clichés sections), `studio-starter/styles/tokens/FORMAT.md`.

## 1. Plan 3 concepts before coding → `directions/plan.md` (internal)

For each direction (`a`, `b`, `c`): name, one-sentence idea, and values on 4 axes — **typography** (concrete font pairing, type scale), **palette** (background, text, accent; light/dark), **composition** (hero and section frame, grid, rhythm), **motion** (level: static / restrained / expressive; concrete motion).

Overlap check: build a matrix of 3 pairs (a–b, a–c, b–c). Each pair MUST differ on **≥ 2 axes**, and MUST NOT share the same hero layout **and** the same font pairing. Three options that differ only in color → redo the concepts. Record the matrix in `plan.md`.

Each key decision (font, palette, hero layout, motion) MUST point back to its basis: `brief §…`, card `Cnn`, synthesis item (`P1`, `O2`, `K1`), or principle (`AP-NN` to avoid, track pack pattern). No basis → change the decision.

Self-check for slop: for each direction, go through `anti-patterns.md`; if a **Signs** entry matches without a reasoned matching **Exception** → fix the concept.

## 2. Render `directions/<x>/index.html`

One **self-contained** HTML file (inline CSS/JS; web fonts may only be loaded from Google Fonts or a font CDN), openable by double-click.

- Content: **hero + at least 1 main content section** of the highest-priority page (P0) in the brief. Example landing: hero + "how it works"; e-commerce: home page hero + a PDP block or product grid.
- **Copy from the brief**, in the site language (ledger). No lorem ipsum. No testimonials, logos, figures, or awards not present in the input — where needed use a placeholder clearly marked "Needed from client: …" (written in the site language).
- **Token set**: one `<style id="tokens">` in exactly the FORMAT.md format (a single `:root` block, all 55 required tokens, extra tokens prefixed `--x-`, optionally an `@import url(...)` for fonts at the top). All other CSS on the page uses only `var(--…)` for color, font, font size, spacing, radius, motion — so porting to the build is mechanical.
- **Real fonts, colors, motion**. Motion has `@media (prefers-reduced-motion: reduce)` turning off decorative animation, with all content still shown.
- **Images**: no random stock images; MUST NOT use any image in `research/shots/` or any screenshot of the old site in `input/current-site/` (screenshots are for analysis only). Use **art-directed placeholders**: a frame with the right `aspect-ratio`, background/tone following the palette, with a visible caption: purpose, ratio, crop, tone, description of the needed image (for example "4:5 · crop at the shoulders · warm natural light · receptionist calling a patient"). Hand-drawn vector illustrations (inline SVG) are allowed when justified.
- Interactive elements have visible hover and focus; the layout does not overflow horizontally at 375px.
- Each section has `data-section="<name>"` and `data-composition="<type>"` (as in design-build). The hero's primary CTA has `data-primary-cta` (the `layout` gate checks it sits in the first screen at 1440 and 375); intentionally full-bleed images/backgrounds have `data-bleed`. Text and other content keep a margin ≥ 12px at 375.

Check each file (Bash, `dangerouslyDisableSandbox: true` for Chromium):
```
npm --prefix studio-starter run tokens:check -- <abs>/projects/<slug>/directions/<x>/index.html
npm --prefix studio-starter run lint:tokens -- <abs>/projects/<slug>/directions/<x>/index.html
npm --prefix studio-starter run gates -- --only contrast,overflow,layout --allow-partial \
  --url file://<abs>/projects/<slug>/directions/<x>/index.html --out <abs>/projects/<slug>/directions/<x>/gates.json
```
Token errors, `lint:tokens` reporting hard-coded values outside `<style id="tokens">` (in another `<style>`, `style="…"`, or the SVG attributes `fill`/`stroke`), or a failing gate → fix before presenting. (A contrast failure here is the cheapest moment to fix the palette.) Need an extra color → add a `--x-…` token to the tokens block.

## 3. `directions/<x>/direction.md` (internal, source for Gate B)

Sections: **Name**, **Rationale** (3–5 sentences), **Target feeling**, **Strengths**, **Weaknesses**, **Risks**, **Implementation complexity** (low/medium/high + why), **Key decisions** (table: decision · value · basis `brief §… | Cnn | Pn/On/Kn | AP-NN`), **Images needed** (list of placeholders: position, ratio, crop, tone, description).

## 4. Capture and comparison page

```
P=<abs>/projects/<slug>/directions
npm --prefix studio-starter run shoot -- --url file://$P/a/index.html --url file://$P/b/index.html \
  --url file://$P/c/index.html --viewports 1440,375 --sections '[data-section]' --first-screen --out $P/shots
```
Images land at `directions/shots/<x>-index.html/{1440,375}/full.png`, `viewport.png` (first screen) and `section-<data-section>.png` for each section. Check that `manifest.json` is all `ok`, `sectionsFound` > 0 and there are no `issues` (missing sections → the direction lacks `data-section`; fix and recapture); open and view each image: fonts loaded, layout not broken.

`directions/compare.html` — a self-contained page placing the **3 directions side by side**: one column per direction (name, one-sentence idea, desktop 1440 and mobile 375 images via relative paths `shots/…`, a link opening `a/index.html`). No internal notes, no AP/card codes. Written in the client's language.

Before presenting, two layers of overlap checking:
1. **Self-check**: view the three 1440 images side by side; cross-check the axis matrix in `plan.md`.
2. **Independent critic**: call the Agent tool with `subagent_type: design-critic` in **distinctness mode**. The prompt contains only the absolute paths to the 6 images `$P/shots/<x>-index.html/{1440,375}/full.png` (x = a, b, c), the name + 4 axis values of each direction (taken from `plan.md`, without the rationale), and the output file `$P/distinctness.md`.

If either layer finds a near-duplicate pair (differing on < 2 axes, or the same hero layout + the same font pairing) → redo the indicated direction (go back to section 1 for that direction), recapture, rerun the distinctness critic. Do not present Gate B while a near-duplicate pair remains.

## 5. `gate-b.md` (sent to the client)

In the client's language; no machine paths, no internal file names, no AP/card/profile. Contains: one sentence of purpose; for each direction — name, idea, what it suits, trade-offs (weaknesses/risks in plain words), complexity; how to choose: "pick one direction, or say clearly which elements you want to combine (for example A's typography, C's colors)"; a reminder that images in the draft are frames illustrating image positions, not real images; attachments: the comparison page and the 3 HTML pages.

## 6. Mix mode (`mix`)

When the user asks for a mix (for example "A's typography, C's palette"):
1. Record the request verbatim in the Decision log (done by `/design`) and create `directions/m<N>/` (`m1`, `m2`…).
2. Build the new direction: take exactly the specified tokens/rules from the source, take the rest from the base direction (ask if it is unclear which direction is the base). Check that the combination still works (contrast, font pairing with palette); whatever must be adjusted is recorded in `direction.md` under the section "Mix adjustments".
3. Render, run tokens:check + gates as in section 2, write `direction.md` (each decision pointing back to the source direction), capture, add a column to `compare.html`, update `gate-b.md` to present again.
4. Gate B stays `pending` — do not treat a mix request as approval.

## 7. Finish

Ledger: Directions done (or mix `m<N>` done), `Current step` = Gate B. `/design` presents Gate B and stops. Do not start Content or Build.
