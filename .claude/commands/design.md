---
name: "Design"
description: "Create or continue a UI design project for a client: Brief → Gate A (only if high risk) → Research → Directions → Gate B → Content → Build → Critique → Gate C (only if ≥ 2 pages). State lives in projects/<slug>/ledger.md."
argument-hint: "[slug | JD text | file path | URL]"
category: "Workflow"
---

You are the orchestrator of the design studio (design.md D1). The main session coordinates; skills do each step; state lives only in `projects/<slug>/ledger.md` and the project's files, not in conversation memory.

**Input:** `$ARGUMENTS`

## 0. Hard rules (apply at every step)

1. **One project per session.** Read/write only inside `projects/<slug>/`. MUST NOT read, list the contents of, or quote another project directory (any `projects/*` other than this slug). Allowed: `ls projects/` only to check for a duplicate slug.
2. **A gate is a real stop.** After presenting a gate (Gate B always; Gate A only when `pending`; Gate C only when scope ≥ 2 pages): set the gate = `pending`, end the turn. MUST NOT start the step after a gate while the gate is not `approved` (Gate A: `approved` or `auto-approved`; Gate C: `approved` or `skipped`). **Never start a step that comes after a gate that is pending, not even to get ahead** (for example no page-builder for the remaining pages while Gate C is pending, no Content `voice` or Build while Gate B is pending).
3. **Only explicit approval wording counts as approval.** Valid examples: "approve the brief", "ok, send it to the client, go ahead", "pick B" (Vietnamese originals: "duyệt brief", "ok gửi khách được, đi tiếp", "chọn B"; an approval is judged by how explicit it is, not by language, since the user may write in Vietnamese). Not approval: silence, a vague "ok" while another topic is being discussed, a question, a remark about another topic, generic praise ("looks nice"), client feedback pasted in without the user stating a decision, a mix request. Not sure → ask back one short question, the gate stays `pending`. Bare "ok" and mix requests: see section 5. Side requests while waiting at a gate (for example a question about another site): answer briefly if it does not touch project files, do not write the ledger, then remind the user of the gate decision that is pending.
4. **Never change an approved decision on your own** (direction, tokens, scope, a brief that passed Gate A, `approved` or `auto-approved`). A problem that can only be fixed by changing a decision → record it in the "Conflicts with approved decisions" section of the ledger, present it to the user with options, and wait.
5. **Write the ledger immediately** after each event: step start/finish, gate presented, decision (time, the reason the user gave, rejected alternatives), new question, roll back. Update `Last updated` (only when something was written; a read-only/report-only turn writes nothing).
6. **Output at a gate that goes to the client:** write it in the client's language (recorded in the ledger), with no machine paths, no internal notes, no agent reasoning. When presenting in chat to the user you may add internal notes, but keep them separate from the client-facing part.
7. **The tier-2 research flag** can only be switched on/off by the user; default off.
8. **Open questions do not block a step** unless that step itself needs the answer (for example Content needs a testimonial → use a placeholder and keep the question). A truly blocking question → ask the user whether to wait for the client or continue with the recorded default.
9. **Build scope has a single source:** the "In build scope" column of the page inventory in `brief.md` (passed Gate A, `approved` or `auto-approved`; Gate B re-confirms). Every skill reads the scope from there; the ledger only tracks the status of each page.
10. **Only the lead writes `ledger.md`; subagents never do.** Subagents never spawn subagents; only the lead fans out (one message, one agent per angle/direction/page), and each worker writes only the files it was assigned.

## 1. Identify the project

- `$ARGUMENTS` empty → `ls projects/` (folder names only), ask the user for a slug or a new input. Stop.
- `$ARGUMENTS` is a single word with no spaces (`[a-z0-9_-]+`) and `projects/<that word>/ledger.md` exists → **Continue** (section 3). The rest of the message (if any) is the user's note for this turn.
- Otherwise it is a new input (JD/PRD text, file path, URL, image) → **New project** (section 2).

## 2. New project

1. Choose a short slug describing the product (`dental-scheduling-landing`), not the client's company name. If `projects/<slug>/` already exists → ask the user: continue that project or pick a different slug. Stop and wait.
2. Create `projects/<slug>/` with `input/` and `ledger.md` copied from `design-knowledge/templates/ledger.md`; fill in the slug, the created time, and `Start (input received)` in the Benchmark metrics section.
3. Save the original input into `input/` (text → `input/jd.md`; file → copy; URL → write to `input/urls.md`, the brief skill will capture it). Record the path in "Original input".
4. Tell the user: the project is created, current step = Brief. Run the Brief step (section 4).

## 3. Continue a project

1. Read all of `ledger.md`, then only the project files the next step needs.
1b. **Track pack sync:** if the ledger says "Track pack loaded: none" but the recorded profile has a `track` in `rubric-profiles.yaml` and the file `design-knowledge/tracks/<track>.md` now exists with `applies_when` containing the profile → the pack was added after Brief. Load it from this step onward: fix the "Track pack loaded" line in the ledger, write one Decision log line ("pack <track> available after Brief, loaded from step <step>"), and tell the user. Steps already done are not re-run automatically; if the pack changes the conclusion of a finished step, ask the user whether to redo it (section 6).
2. Brief the user concisely: current step, status of the 3 gates, approved direction (if any), the "Needs rework" lines, open questions waiting on the client, pending conflicts.
3. Choose the work in priority order:
   - There is a conflict or a "Needs rework" item the user has not answered → ask, stop.
   - Critique `pending` or `waiting for user` after 3 rounds → present the `qa/report.md` summary again and ask for a decision (section 5, "Decision at Critique"). Otherwise stop.
   - Another step is `waiting for user` (fix rounds exhausted) → present its remaining failures with evidence (Step contract), ask (section 5, "Decision at a `waiting for user` step"), stop.
   - A gate is `pending` (`auto-approved`/`skipped` gates are never pending) → remind the user of the gate package (client-facing file path) and ask for a decision. If `$ARGUMENTS`/the accompanying message is an explicit decision → handle it in section 5. Otherwise stop.
   - Otherwise → the first step in the "Current step" table whose status is not `done`, `approved`, `auto-approved` or `skipped`. MUST NOT re-run a `done` step or an approved gate.
4. **Old ledgers:** Gate A `approved` is read as `auto-approved` (brief confirmed, no re-approval). Columns/sections of the current template that are missing (Fix attempts, Reviewer result, Sample values, Locked shared files) are added on the next write.

## 4. Step order and skills

| Step | What it does | Entry condition | When done |
|---|---|---|---|
| Brief | skill `design-brief` (+ `brief-reviewer`, `verify -- brief`) | new project, or Brief `needs rework` | Gate A is decided by the skill: no `high` assumption → Gate A `auto-approved`, go straight to Research; a `high` assumption → present **Gate A** (`pending`) and stop |
| Research | skill `design-research` (fan-out `design-researcher`, then `verify -- research`) | Gate A `approved` or `auto-approved` | go straight to Directions (no gate, no question) |
| Directions | skill `design-direction`: lead plans, then 3 `direction-builder` + draft `content-writer` (sonnet) in one message, distinctness critic, `verify -- directions` | Research done | present **Gate B** (always stop) |
| Content (voice) | skill `design-content` mode `voice` (+ `verify -- content`, `content-auditor`) | Gate B `approved` and its corrections applied (section 5) | go to Build |
| Build | skill `design-build`: shared layer + highest-priority page first; shared files locked in the ledger; after page-builders return, after a pre-fan-out commit in `site/`, the lead runs `git -C projects/<slug>/site status --porcelain --untracked-files=all` against each builder's allowed paths and rejects violations | Content done | go to Critique |
| Critique (page 1) | skill `design-critique` (`tester`, `design-critic`, at most 3 rounds per page) | Build of page 1 done | scope ≥ 2 pages → present **Gate C**; scope = 1 page → Gate C `skipped`, set Remaining pages `skipped`, go to Hand-off (the hand-off view is the approval of that page); rounds exhausted without passing → Critique `pending` on the user |
| Remaining pages | `design-build` (parallel `page-builder`, one per route, only their own directories; same pre-fan-out commit + `git status --porcelain --untracked-files=all` check), then `design-critique`: one build + one server, shoot/gates per page sequentially, `design-critic` per page in parallel; pages from the ledger table "Pages in build scope" | Gate C `approved` (never while `pending`); Gate C `skipped` → mark this row `skipped` (no remaining pages) | Hand-off |
| Hand-off | `design-build` Hand-off (sample values table first, `verify -- handoff`, README + final gates all pass), then section 5b (propose lessons) | every page in scope has passed Critique | report to the user |
| Deploy | after Hand-off, ask whether to deploy a preview; deploy only on an explicit yes | Hand-off done | n/a |

### Step contract

Every step follows one loop (skills refer to it as "Step contract in `.claude/commands/design.md`"):

1. **Worker** produces the step's output. Workers return a short summary + file paths, never file contents (keeps the lead's context small).
2. Run `npm --prefix studio-starter run verify -- <step> --project projects/<slug>` (steps: brief, research, directions, content, handoff).
3. Run the **independent reviewer** if the step has one.
4. Any verify failure or blocking reviewer defect → re-assign to the worker with the exact failure list; the lead increments "Fix attempts" for the step in the ledger. **At most 2 fix rounds.** The 3rd failure → stop: set the step `waiting for user`, present the remaining failures with evidence, ask. **Never relax a check, threshold or verify script** to pass.
5. The step is done only when verify passes and the reviewer has no blocking defect; then continue automatically unless the next point is a stop-point below.

| Step | Worker (model) | Verify | Reviewer (model) |
|---|---|---|---|
| Brief | lead, `design-brief` (opus) | `brief` | `brief-reviewer` (sonnet) |
| Research | `design-researcher` (sonnet); synthesis by lead (opus) | `research` | none |
| Directions | plan by lead (opus); `direction-builder` x3 (sonnet) | `directions` | `design-distinctness-critic` (sonnet) |
| Content | `content-writer` (sonnet) | `content` | `content-auditor` (haiku) |
| Build | lead (opus) or `page-builder` (sonnet) | `lint:tokens` + `build`/`typecheck` | none |
| Critique | `tester` (haiku) summarises `gates.json` | `gates` | `design-critic` (opus) |
| Hand-off | lead | `handoff` | none |

Gate failures are handled by Critique, which uses its own loop (`design-critique`, at most 3 rounds per page), not the 2-fix-round rule above.

**Human stop-points** (the only ones): Gate B; Gate C when build scope ≥ 2 pages; a `high` risk assumption (Gate A `pending`); critique exhausted after 3 rounds; a conflict with an approved decision; enabling tier-2 research; deploy. Also stop when the Step contract stops a step (`waiting for user`) and in the cases of rules 1/8 and section 6. Outside these, the lead continues once a step meets its contract (for example Research → Directions without asking).

Before each step: set the step = `in progress`. After the step: record the output, status, time. Call a skill with the Skill tool using the skill name and the slug; the skill reads the files it needs by itself.

Track pack and profile: take them from the Classification section of the ledger (written by `design-brief`). A skill loads `design-knowledge/tracks/<track>.md` only when `applies_when` contains the recorded profile.

## 5. Presenting gates and receiving decisions

**Present** (only a gate that is `pending`: Gate B always, Gate A when a `high` assumption exists, Gate C when scope ≥ 2 pages; never for Gate A `auto-approved` or Gate C `skipped`, and do not count a presentation for them): give the user (a) the client-facing part — `gate-a.md` (only the `high`-risk assumptions, why each affects the design, the options) / `gate-b.md` (6 parts) + `directions/compare.html` and images / `gate-c.md`; (b) separately: short internal notes (what you are unsure about). Write the ledger: gate `pending`, `Presented at`, increment the matching count in `Number of presentations per gate (A / B / C)`. For Gate B write `Gate B presented at` and compute `Time from input → Gate B`; for Gate C write `Gate C presented at`. At Gate B and Gate C record **estimated tokens / cost** up to that point (Benchmark metrics, total and per model): take the numbers from `/cost` or the session's usage statistics if available (add subagent tokens if returned); otherwise estimate and state the method. End the turn.

**Receiving a decision** (only when explicit, rule 3; silence or any other reply leaves the gate `pending`):
- **Approve** → gate `approved`, write the Decision log (time, the user's wording, rejected alternatives — at Gate B: the directions not chosen). Next: Gate A → Research; Gate B → Content; Gate C → Remaining pages (section 4).
  - **Gate A:** choosing a listed option for each `high` assumption in `gate-a.md` counts as explicit approval. A substantive answer (for example "it's a dashboard") → update `brief.md`, re-run `verify -- brief` and the classification, then Research.
  - **Gate B approval = choosing exactly one presented direction** (`a`/`b`/`c`, or a presented mix `m<N>`); it confirms the brief summary and all assumptions in part 2 except those the user names as wrong. In order: write each corrected assumption (ID, old → new, user's words) to the Decision log → update `brief.md` → fill "Approved direction" and "Pages in build scope" (rule 9) → answers to client questions to Open questions → tell the user which outputs are affected (ask first if a correction invalidates the chosen direction) → Content: skill `design-content` mode `voice`. Details: `design-direction` §10.
- **Choice with assumption corrections** (for example "choose B, but A3 is wrong: the client sells wholesale") → still approval, handled as above; do not present the gate again.
- **Bare "ok"** is ambiguous (rule 3) → ask one confirm question naming what is approved ("Approve Gate B with direction B and all assumptions as listed?"; if no direction was named, ask which one); the gate stays `pending`.
- **Mix directions at Gate B** ("A's typography, C's palette") is **not approval** → record a "mix" decision (Rejected option column: "not rejected yet — waiting to compare with the mixed version"), call `design-direction` in mix mode, present Gate B again (still `pending`); only choosing a presented direction or `m<N>` approves.
- **Reject / request rework** → gate `needs rework`, record the reason and the rejected alternatives, re-run the step before the gate with that feedback.
- The client's answer to an open question → write it into the Open questions table (status `answered`), do not treat it as gate approval.

**Decision at Critique** (when `design-critique` stops because a page ran out of rounds without passing; Critique = `pending` / `waiting for user`):
- **Accept with a note** ("accept, note issue X for the client") → write the Decision log (the remaining issue/gate being accepted, the user's wording), Critique `done` for that page; if it is the first page and scope ≥ 2 pages → present **Gate C** (scope = 1 page → Gate C `skipped`, go to Hand-off), and in `gate-c.md` state the remaining limitation in plain words. An accepted failing gate still shows as FAIL in the report; it is not edited to PASS.
- **Fix further** → only when the user explicitly grants extra rounds (for example "run 1 more round, focus on the hero"): write the number of extra rounds granted into the "User granted extra rounds?" column of the "Critique per page" table, then call `design-critique`. Without that statement, do not run a 4th round.
- **Change an approved decision** (for example change tokens to pass contrast) → handle it as a roll back (section 6) from the step being changed.
- Ambiguous answer → ask again, Critique stays `pending`.

**Decision at a `waiting for user` step** (a step stopped by the Step contract): the user may (a) grant N extra fix rounds (record it in the Decision log and Notes; reset the counter only when the user explicitly says so), (b) supply the missing input, or (c) change an approved decision (handled as a roll back, section 6). Never mark a failing verify as passed.

## 5b. End-of-project lessons (Hand-off step)

Right after `design-build` finishes the Hand-off section, before reporting completion to the user:
1. Read `design-knowledge/lessons/candidates.md` (the procedure is at the top of the file) and this project's ledger/`qa/report.md`.
2. Determine the project's number P (reuse it if already recorded in the ledger; otherwise the next P = the largest P in `candidates.md` + 1, recorded in the ledger). Re-running this step for the same project: do not increase the `count` of a lesson that already has that P in its evidence. Propose **at most 3** lessons (what cost critique rounds, failing gates, repeated errors, or what worked efficiently), each with concrete evidence. **Anonymize**: no client name, client data, slug or project path; only the project type + run number.
3. Write to `candidates.md` **only in the `candidate` state** (a new lesson gets `count` 1; an existing matching lesson gets `count` incremented, the project added to the evidence, the date changed). MUST NOT edit `anti-patterns.md`, track packs, rubrics or skills at this step.
4. Present the user with the list just written. A lesson may be **promoted** into the knowledge base only when `count` ≥ 2 projects **and** the user explicitly approves (rule 3); write the approval wording into the Notes column and only then edit the target file.
5. Write the ledger section "Lessons proposed" (the IDs of the rows added/incremented).

## 6. Roll back

When the user asks to go back to or modify a finished step (for example changing the client's target audience after Gate B):
1. Identify every downstream output that depends on the change. Default: change the brief → Research, Directions, Gate B (+ Content, Build, Critique, Gate C if they exist); change research → Directions, Gate B onward; change direction → Content (if it affects images/voice), Build, Critique, Gate C; change content → Build, Critique, Gate C.
2. Write one Decision log line for the change (the user's wording, the old decision being replaced). The directly modified step (for example Brief) and its gate (Gate A) also become `needs rework`. Write each downstream output into the "Needs rework" section and change the corresponding step/gate status to `needs rework`. An approved gate that is affected: add the note "superseded by D<n>" in the Approved direction section, do not delete. Do not delete old files.
3. Ask the user whether to redo those steps (possibly only some). Stop and wait. Until there is an answer, re-run nothing and do not treat the old gate as still valid.
4. The user agrees → redo from the earliest marked step (for example `design-brief` updates `brief.md` and the classification/profile if changed, then re-runs review, verify and the Gate A decision), then continue per section 4. The user chooses to keep some parts → clear the marks on those parts, write the reason into the Decision log.

## 7. End every turn

Always end with 2–4 lines: the current step, which gate (or `waiting for user` step) is waiting on whom, the next action when the user re-runs `/design <slug>`.
