<!--
TEMPLATE for projects/<slug>/gate-b.md. Filled by the lead (never a worker) after `verify -- directions` passes.
Rules:
- Everything between the 6 `##` headings is CLIENT-FACING: write it in the client's language (ledger), replace every {{placeholder}}, delete these HTML comments before presenting.
- No machine paths, except the relative link targets of images and attachments below; no other file names, no skill/agent/profile/AP-NN/card codes, no agent reasoning.
- Exactly 6 `##` headings, in this order. Do not add a 7th `##`.
- Internal notes (what the lead decided about the process, fix rounds, verify output) do NOT go in this file. Put them in the chat to the user or in the ledger Decision log only.
-->

# {{Project name}}: {{Gate B title: "Choose a design direction"}}

## 1. Brief summary

<!-- Source: brief.md (sections 1-3). At most 5 lines: who the product is for, what it must achieve, language/tone, what is in this first round. Plain words, no internal terms. -->

- {{line 1}}
- {{line 2}}
- {{line 3 (optional)}}

## 2. Assumptions we made

<!-- Source: the assumptions table of brief-review.md (IDs A1, A2, ... are the brief's own IDs). Include EVERY assumption the agent decided, not only the risky ones. Columns: ID | Assumption | Why we chose it | Risk (Low / Medium / High, from the reviewer's low / med / high). Sort high risk first. Leave out assumptions already settled at a pending Gate A (or mark them Confirmed). Rewrite the reviewer's "Why / source" cell into a client-facing reason; never paste internal source references. Reasons in plain words. If a row is later corrected by the client, its ID is how they name it. -->

| ID | Assumption | Why we chose it | Risk |
|---|---|---|---|
| A1 | {{assumption}} | {{reason}} | {{Low / Medium / High}} |
| A2 | {{assumption}} | {{reason}} | {{Low / Medium / High}} |

## 3. Pages in scope

<!-- Source: brief.md section 8 (page inventory), rows with "In build scope" = yes, ordered P0, then P1, then P2. One line each: page, priority in plain words (Must have / Should have / Nice to have), what the visitor does there (primary action). Pages not in this round may be listed in one closing line. -->

| Priority | Page | What the visitor does there |
|---|---|---|
| {{Must have}} | {{page}} | {{primary action}} |

## 4. Three directions

<!-- Source: directions/<x>/direction.md (name, idea, suits, trade-offs, complexity) and the screenshots in directions/shots/. Per direction: name, one-sentence idea, who/what it suits, trade-offs in plain words (weaknesses/risks), complexity (low / medium / high). Images: the 1440 (desktop) and 375 (mobile) captures of the first page, with links relative to the project folder (`directions/shots/<x>-index.html/{1440,375}/full.png`, `directions/<x>/index.html`, `directions/compare.html`). Mention that images inside the drafts are frames showing where real images go. Repeat the block for B and C (and for any mix m<N> when presenting again after a mix request). -->

{{Image frames in the drafts show where real images go; they are not final images (site language).}}

Comparison of all three side by side: [directions/compare.html](directions/compare.html)

### A. {{Name}}

{{One-sentence idea.}} Suits: {{what it suits}}. Trade-offs: {{plain words}}. Complexity: {{low / medium / high}}.

| Desktop (1440) | Mobile (375) |
|---|---|
| ![A desktop](directions/shots/a-index.html/1440/full.png) | ![A mobile](directions/shots/a-index.html/375/full.png) |

Open the page: [directions/a/index.html](directions/a/index.html)

### B. {{Name}}

{{One-sentence idea.}} Suits: {{...}}. Trade-offs: {{...}}. Complexity: {{...}}.

| Desktop (1440) | Mobile (375) |
|---|---|
| ![B desktop](directions/shots/b-index.html/1440/full.png) | ![B mobile](directions/shots/b-index.html/375/full.png) |

Open the page: [directions/b/index.html](directions/b/index.html)

### C. {{Name}}

{{One-sentence idea.}} Suits: {{...}}. Trade-offs: {{...}}. Complexity: {{...}}.

| Desktop (1440) | Mobile (375) |
|---|---|
| ![C desktop](directions/shots/c-index.html/1440/full.png) | ![C mobile](directions/shots/c-index.html/375/full.png) |

Open the page: [directions/c/index.html](directions/c/index.html)

## 5. Questions for you

<!-- Source: brief.md section 12 (Q# table) minus questions already answered (ledger Open questions). These are NON-BLOCKING: say for each what we assume if there is no answer (the "Options / default" cell), so the work continues. Order by how much the answer changes the design. If none are open, write one line saying so. -->

| Q | Question | If you do not answer, we will |
|---|---|---|
| Q1 | {{question}} | {{default}} |

## 6. What we need from you

<!-- The reply needed, kept short and separate from everything above. Approving confirms the brief summary (part 1) AND all assumptions (part 2) except the ones the client names. Silence or an unrelated answer is NOT approval. -->

Please reply with:

1. **Your choice**: A, B or C, or M1, M2... once a combination has been shown (or say which elements to combine, for example "A's typography with C's colors").
2. **Which assumptions are wrong**, by ID, with the correction. Assumptions you do not mention are treated as confirmed.

Example: "Choose B; A3 is wrong: {{what is actually true}}."
