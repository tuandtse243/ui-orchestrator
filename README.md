# AI UI Design Studio

A set of skills, subagents and a starter kit that lets Claude Code design and build Next.js sites for client projects (landing page, e-commerce, dashboard). It has visual approval gates, screenshot-based critique, and a benchmark against Claude without the skills.

**New here? Start with the interactive guide: [`docs/index.html`](docs/index.html)** (flow, architecture, repo map and a first-15-minutes walkthrough, with animated diagrams). Open it with `open docs/index.html`.

Requirements, architecture decisions and history: `openspec/specs/` (main specs, 9 capabilities) and `openspec/changes/archive/2026-11-27-ai-ui-design-studio/` (`proposal.md`, `design.md`, `tasks.md`). Original handover brief: `AI-UI-Design-System-Handover.md` (Vietnamese).

## Status

- **M0** (baseline + starter kit + research-source spike): done, approved by the user. The benchmark briefs are synthetic JDs, by the user's decision (task 2.1, real JDs, stays open on purpose).
- **M1** (`/design` workflow, 6 skills, 2 subagents, landing/ecommerce knowledge base): done, approved by the user. Benchmark 12.1 ran the full workflow for landing and ecommerce. In the blind compare 12.2 the user chose the skill version for both (`benchmark/runs/`).
- **M2** (dashboard track + lessons): done, approved by the user (2026-11-27). In the dashboard benchmark (14.1) the user chose the skill version in the blind compare, with 0 failed gates. The landing re-run (14.3) showed no regression. Lessons are in `design-knowledge/lessons/candidates.md`; L-001 ("375 first") has been promoted into `design-build`.
- **Autopilot v2** (OpenSpec change `studio-autopilot-v2`): the pipeline below is implemented (step contract with per-step verify scripts, independent reviewers, parallel agents, conditional gates, per-role models). The model-change benchmark and blind comparison (group 9) have **not** been re-run yet, so the model assignments (Haiku for checklist roles, Sonnet for builders, reviewers and researchers) are **provisional** until that comparison confirms quality did not drop.

## Pipeline (Autopilot v2)

```
Brief → [Gate A, only if high risk] → Research → Directions → Gate B → Content → Build → Critique → [Gate C, only if ≥ 2 pages] → remaining pages → Hand-off
```

- You run `/design <JD text | file | URL>` to start, and `/design <slug>` to resume.
- Agents run in parallel, each role uses the model that fits it, every step must pass a check before the next one starts, and the workflow stops for a human only where a human has to decide.
- All project state lives in `projects/<slug>/` (mainly `ledger.md`), never in chat memory. Only the lead writes the ledger.
- Details and diagrams: [`docs/index.html`](docs/index.html).

![Autopilot v2 pipeline: four lanes (Human, Lead, Workers, Verify) from JD to hand-off](docs/diagrams/autopilot-v2.svg)

**Step contract.** Every step runs the same loop: a worker produces the output; the lead runs `npm --prefix studio-starter run verify -- <step> --project projects/<slug>` (steps: `brief`, `research`, `directions`, `content`, `handoff`); an independent reviewer checks it where the step has one; any verify failure or blocking reviewer defect goes back to the worker with the exact failure list. At most 2 fix rounds; the 3rd failure stops the step as `waiting for user` with the remaining failures and their evidence. A check, threshold or verify script is never relaxed to pass. Critique has its own loop (at most 3 rounds per page).

| Step | Worker | Verify | Reviewer |
|---|---|---|---|
| Brief | lead (Opus), `design-brief` | `brief` | `brief-reviewer` (Sonnet) |
| Research | `design-researcher` x N in parallel (Sonnet), synthesis by lead (Opus) | `research` | none |
| Directions | lead plans (Opus); 3 `direction-builder` (Sonnet) plus a draft `content-writer` (Sonnet) in one message | `directions` | `design-distinctness-critic` (Sonnet) |
| Content (voice) | `content-writer` (Sonnet) | `content` | `content-auditor` (Haiku) |
| Build | lead (Opus) or one `page-builder` (Sonnet), never several, for the shared layer and page 1; `page-builder` (Sonnet), one per route, for the rest | `lint:tokens` + build/typecheck | none |
| Critique | `tester` (Haiku) turns `gates.json` into `fixes.md` | `gates` | `design-critic` (Opus), one per page in parallel |
| Hand-off | lead | `handoff` | none |

**Gates and stop points.**

- **Gate A is conditional.** `brief-reviewer` and `verify -- brief` replace the brief approval. With no `high` risk assumption, Gate A is `auto-approved` and Research starts at once. With a `high` risk assumption (for example, unclear whether the job is a landing page or a dashboard), Gate A is `pending`: the workflow presents `gate-a.md` and stops.
- **Gate B always stops.** It is one client-facing package (`gate-b.md`, 6 parts): brief summary, every assumption with its risk, pages in scope, the 3 directions with desktop and mobile screenshots, a comparison page and the decision requested. Choosing exactly one direction (or a presented mix) approves the brief summary and all assumptions except those you name as wrong.
- **Gate C runs only when the build scope has 2 or more pages.** For a single page it is `skipped` and the hand-off review is the approval.
- **Approval wording is strict.** Silence, a bare "ok", a question or a mix request never counts. A pending gate blocks every step after it.
- **Other human stop points:** critique exhausted after 3 rounds, a conflict with an approved decision, a step that is `waiting for user`, enabling tier-2 research, and deploy.

**Parallel work.** Research angles; the 3 direction builders plus the content draft (`content.draft.md`); the remaining pages after Gate C (one `page-builder` per route, each limited to its own directories; after a pre-fan-out commit in `site/`, the lead runs `git -C projects/<slug>/site status --porcelain --untracked-files=all` and rejects writes outside a builder's allowed paths); critique per page. Shared files (tokens, layout, shared components) are built once, locked in the ledger and never touched by page builders.

**Sample content.** Agents may write sample content that fits the domain, including testimonials and figures, but every sample value is labelled: written `"value" [SAMPLE S1]` in the copy, shown with the `SampleBadge` component marked `data-sample="S1"` in the site, and listed in a "Sample values to replace" table that opens the hand-off README (`verify -- handoff` checks that the ids in the DOM match the table). Policy, medical, legal, privacy, returns, warranty and compliance wording always stays a placeholder for the client.

**Roster.** Agents in `.claude/agents/`: `brief-reviewer` (Sonnet), `design-researcher` (Sonnet), `direction-builder` (Sonnet), `design-distinctness-critic` (Sonnet), `content-writer` (Sonnet), `content-auditor` (Haiku), `page-builder` (Sonnet), `tester` (Haiku), `design-critic` (Opus, it sets the quality bar). The lead runs on Opus. Gates and `verify` are scripts with no LLM. Model changes are provisional until the benchmark re-run (see Status). `npm run check:agents` validates the agent files.

## Repository layout

```
.claude/commands/design.md      The /design orchestrator command
.claude/skills/design-*/        6 skills: brief, research, direction, content, build, critique
.claude/agents/                 9 subagents: brief-reviewer, design-researcher, direction-builder, design-distinctness-critic,
                                content-writer, content-auditor, page-builder, tester, design-critic
design-knowledge/
  anti-patterns.md              AP-01..AP-18
  rubric-profiles.yaml          Rubric weights per profile + profile selection table
  tracks/                       landing.md, ecommerce.md, dashboard.md
  lessons/candidates.md         Candidate lessons from finished projects; promoted at ≥2 projects + user approval
  templates/                    ledger, gate-b, reference card, synthesis
  research-sources.md           Research sources tried, by access tier
  spike-evidence/               Screenshots backing research-sources.md
studio-starter/                 Next.js + TS + SCSS + Radix template, tokens, shoot/gates (see studio-starter/README.md)
  styles/tokens/                CSS custom-property tokens; format in styles/tokens/FORMAT.md
  qa/                           shoot.ts (screenshots), gates.ts (pass/fail gates), verify.ts + verify/ (per-step checks), tests/ (Playwright)
benchmark/
  briefs/                       3 benchmark briefs: landing.md, ecommerce.md, dashboard.md
  baseline/                     PROMPT.md + <brief>/{app/, shots/, gates.json, meta.json}
  compare/                      Blind-compare tool (index.html + make-data.mjs)
  runs/                         Results of each benchmark run and the blind-compare records
docs/                           Onboarding guide (index.html) and its diagrams
openspec/                       Main specs and the archived change
projects/                       Per-client project data — gitignored, never committed
```

Each project lives in `projects/<slug>/` and contains the ledger, brief, research, directions, content, site and qa.

## Common commands

```bash
cd studio-starter
npm ci && npx playwright install chromium
npm run dev                     # development
npm run build                   # production build
npm run shoot -- --help         # screenshots by viewport / section / state
npm run gates -- --help         # axe, contrast, focus, horizontal overflow, reduced motion, Lighthouse
npm run test:e2e                # keyboard + blind compare
npm run verify -- <step> --project ../projects/<slug>   # per-step check: brief | research | directions | content | handoff
npm run check:agents            # validate .claude/agents/*.md (frontmatter, models)
npm run test:verify             # node:test, a pass and a fail case per verify rule
```

Browser checks can use the installed Chrome: `STUDIO_QA_CHANNEL=chrome` (and `CHROME_PATH=<executable>` for Lighthouse). See `studio-starter/README.md`.

Blind compare: see `benchmark/compare/README.md`.

## Data rules

- Client data lives only in `projects/` (gitignored) and must never go into `design-knowledge/`.
- Reference screenshots are for analysis only; never use them as assets for a direction or a site.
